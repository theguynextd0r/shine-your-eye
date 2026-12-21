// Run: node proxy/worker.test.mjs
import worker from "./worker.js";
const env = { ALLOWED_ORIGINS: "https://shine-your-eye.pages.dev", ALLOWED_MODELS: "alibaba/qwen3.8-flash", UPSTREAM_BASE: "https://up.example/api/v1", MAX_TOKENS: "1024", OTARI_API_KEY: "otk_secret", PER_IP_PER_MINUTE: "3" };
let seen = null;
globalThis.fetch = async (url, init) => { seen = { url, auth: init.headers.Authorization, body: JSON.parse(init.body) }; return new Response("data: [DONE]\n\n", { status: 200, headers: { "Content-Type": "text/event-stream" } }); };
const mk = (o = {}) => new Request("https://w.example/v1/chat/completions", { method: "POST", headers: { Origin: o.origin ?? "https://shine-your-eye.pages.dev", "Content-Type": "application/json", "CF-Connecting-IP": o.ip ?? "1.1.1.1", ...(o.auth ? { Authorization: o.auth } : {}) }, body: JSON.stringify({ model: o.model ?? "alibaba/qwen3.8-flash", messages: [], stream: true, max_tokens: o.max }) });
const r = async (req) => (await worker.fetch(req, env)).status;
console.log("ok", await r(mk({ ip: "a", max: 99999 })), "forwarded max_tokens", seen.body.max_tokens, "auth is site key:", seen.auth === "Bearer otk_secret");
console.log("bad origin", await r(mk({ origin: "https://evil.example", ip: "b" })));
console.log("visitor key", await r(mk({ auth: "Bearer sk-visitor", ip: "c" })));
console.log("bad model", await r(mk({ model: "gpt-5", ip: "d" })));
for (let i = 0; i < 3; i++) await r(mk({ ip: "e" }));
console.log("4th in a minute", await r(mk({ ip: "e" })));
console.log("preflight", (await worker.fetch(new Request("https://w.example/v1/chat/completions", { method: "OPTIONS", headers: { Origin: "https://shine-your-eye.pages.dev" } }), env)).headers.get("Access-Control-Allow-Origin"));
