// Run: node proxy/worker.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./worker.js";

const SITE = "https://shine-your-eye.theguynextdoor0210.workers.dev";
const env = { ALLOWED_ORIGINS: SITE, CF_ACCOUNT_ID: "acct123", UPSTREAM_MODEL: "@cf/openai/gpt-oss-120b", MAX_TOKENS: "2048", UPSTREAM_API_KEY: "cf_secret", PER_IP_PER_MINUTE: "3" };
let seen = null;
let reply = () => new Response("data: [DONE]\n\n", { status: 200, headers: { "Content-Type": "text/event-stream" } });
globalThis.fetch = async (url, init) => { seen = { url, auth: init.headers.Authorization, body: JSON.parse(init.body) }; return reply(); };
const mk = (o = {}) => new Request("https://w.example/v1/chat/completions", { method: "POST", headers: { Origin: o.origin ?? SITE, "Content-Type": "application/json", "CF-Connecting-IP": o.ip ?? "1.1.1.1", ...(o.auth ? { Authorization: o.auth } : {}) }, body: JSON.stringify({ model: "alibaba/qwen3.8-flash", messages: [], stream: true, max_tokens: o.max }) });
const status = async (req) => (await worker.fetch(req, env)).status;

assert.equal(await status(mk({ ip: "a", max: 99999 })), 200);
assert.equal(seen.url, "https://api.cloudflare.com/client/v4/accounts/acct123/ai/v1/chat/completions");
assert.equal(seen.body.model, "@cf/openai/gpt-oss-120b", "runs only its own model");
assert.equal(seen.body.max_tokens, 2048, "caps output tokens");
assert.equal(seen.auth, "Bearer cf_secret", "uses the site's secret");
assert.equal(await status(mk({ origin: "https://evil.example", ip: "b" })), 403);
assert.equal(await status(mk({ auth: "Bearer sk-visitor", ip: "c" })), 400);
for (let i = 0; i < 3; i += 1) { await status(mk({ ip: "e" })); }
assert.equal(await status(mk({ ip: "e" })), 429);
reply = () => new Response(JSON.stringify({ errors: [{ code: 4006, message: "you have used up your daily free allocation of 10,000 neurons" }] }), { status: 429 });
const used = await worker.fetch(mk({ ip: "f" }), env);
assert.equal(used.status, 429);
assert.match(await used.text(), /free AI allowance on this site is used up/);
const pre = await worker.fetch(new Request("https://w.example/v1/chat/completions", { method: "OPTIONS", headers: { Origin: SITE } }), env);
assert.equal(pre.headers.get("Access-Control-Allow-Origin"), SITE);
// The AI binding gets every message's content as a string.
let ran = null;
const withAi = { ...env, AI: { run: async (model, input) => { ran = { model, input }; return { choices: [] }; } } };
const toolTurn = new Request("https://w.example/v1/chat/completions", { method: "POST", headers: { Origin: SITE, "Content-Type": "application/json", "CF-Connecting-IP": "g" }, body: JSON.stringify({ model: "x", messages: [{ role: "user", content: [{ type: "text", text: "hi" }] }, { role: "assistant", content: null, tool_calls: [{ id: "1", type: "function", function: { name: "t", arguments: "{}" } }] }, { role: "tool", tool_call_id: "1", content: "{}" }] }) });
assert.equal((await worker.fetch(toolTurn, withAi)).status, 200);
assert.equal(ran.model, "@cf/openai/gpt-oss-120b");
assert.deepEqual(ran.input.messages.map((m) => m.content), ["hi", "", "{}"]);
assert.equal(ran.input.messages[1].tool_calls.length, 1);
console.log("proxy tests: all passed");

test("backups: Groq, then Gemini, when Cloudflare's allowance is used up", async function backupsInOrder() {
  const calls = [];
  const statusFor = { groq: 429, gemini: 200 };
  globalThis.fetch = async (url, init) => {
    const name = String(url).includes("groq") ? "groq" : "gemini";
    calls.push({ name, auth: init.headers.Authorization, model: JSON.parse(init.body).model });
    return new Response(statusFor[name] === 200 ? "data: [DONE]\n\n" : "rate limited", { status: statusFor[name] });
  };
  const AI = { run: async () => { throw new Error("4006: you have used up your daily free allocation of 10,000 neurons"); } };
  const benv = { ...env, AI, UPSTREAM_BASE: undefined, GROQ_API_KEY: " gk ", GEMINI_API_KEY: "gm", GEMINI_MODEL: "gemini-test" };
  const res = await worker.fetch(mk({ ip: "9.9.9.1" }), benv);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Free-Chat-Provider"), "gemini");
  assert.deepEqual(calls.map((c) => c.name), ["groq", "gemini"]);
  assert.equal(calls[0].auth, "Bearer gk");
  assert.equal(calls[0].model, "openai/gpt-oss-120b");
  statusFor.gemini = 500;
  calls.length = 0;
  const none = await worker.fetch(mk({ ip: "9.9.9.2" }), benv);
  assert.equal(none.status, 429);
  assert.match(await none.text(), /allowance/);
  const noBackups = await worker.fetch(mk({ ip: "9.9.9.3" }), { ...env, AI, UPSTREAM_BASE: undefined });
  assert.equal(noBackups.status, 429);
});

test("backups: waits and retries when Groq says to try again in a few seconds", async function retryAfter() {
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return calls === 1
      ? new Response("Rate limit reached ... on tokens per minute (TPM): Limit 8000. Please try again in 0.2s.", { status: 429 })
      : new Response("data: [DONE]\n\n", { status: 200 });
  };
  const AI = { run: async () => { throw new Error("4006: daily free allocation of 10,000 neurons used"); } };
  const res = await worker.fetch(mk({ ip: "9.9.9.9" }), { ...env, AI, UPSTREAM_BASE: undefined, GROQ_API_KEY: "gk" });
  assert.equal(res.status, 200);
  assert.equal(calls, 2);
  calls = 0;
  globalThis.fetch = async () => { calls += 1; return new Response("Please try again in 45s.", { status: 429 }); };
  const tooLong = await worker.fetch(mk({ ip: "9.9.9.10" }), { ...env, AI, UPSTREAM_BASE: undefined, GROQ_API_KEY: "gk" });
  assert.equal(tooLong.status, 429);
  assert.equal(calls, 1, "does not wait 45 s");
});
