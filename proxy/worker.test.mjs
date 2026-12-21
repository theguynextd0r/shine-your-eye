// Run: node proxy/worker.test.mjs
import assert from "node:assert/strict";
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
console.log("proxy tests: all passed");
