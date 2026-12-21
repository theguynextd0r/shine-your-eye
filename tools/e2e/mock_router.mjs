// Scripted OpenAI-compatible router for an end-to-end check with no real model or key.
import { createServer } from "node:http";
import { appendFileSync } from "node:fs";
const LOG = process.env.E2E_DIR ? `${process.env.E2E_DIR}/router.log` : "router.log";
function sse(res, chunks) {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Access-Control-Allow-Origin": "*" });
  for (const c of chunks) res.write(`data: ${JSON.stringify(c)}\n\n`);
  res.end("data: [DONE]\n\n");
}
function callTool(res, name, args) {
  sse(res, [
    { choices: [{ index: 0, delta: { role: "assistant", tool_calls: [{ index: 0, id: `call_${Date.now()}`, type: "function", function: { name, arguments: JSON.stringify(args) } }] }, finish_reason: null }] },
    { choices: [{ index: 0, delta: {}, finish_reason: "tool_calls" }] },
  ]);
}
function say(res, text) {
  sse(res, [
    { choices: [{ index: 0, delta: { role: "assistant", content: text }, finish_reason: null }] },
    { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
  ]);
}
function grab(text, key) {
  const m = new RegExp(`\\\\?"${key}\\\\?"\\s*:\\s*\\\\?"([^"\\\\]*)`).exec(text);
  return m ? m[1] : "";
}
createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, anthropic-dangerous-direct-browser-access", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" });
    return res.end();
  }
  if (req.url.endsWith("/models")) {
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    return res.end(JSON.stringify({ data: [{ id: "alibaba/qwen3.8-flash" }] }));
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  const json = JSON.parse(body);
  const sys = json.messages[0].content || "";
  const tools = (json.tools || []).map((t) => t.function.name);
  const toolMsgs = json.messages.filter((m) => m.role === "tool");
  const user = [...json.messages].reverse().find((m) => m.role === "user")?.content || "";
  const agent = sys.includes("assistant on the Oja Corner") ? "oja_helper" : sys.includes("You are the Scam Desk") ? "scam_desk" : sys.includes("check a message") ? "message_reader" : sys.includes("check links") ? "link_inspector" : "unknown";
  const sizes = { total: body.length, system: JSON.stringify(json.messages.filter((m) => m.role === "system")).length, tools: JSON.stringify(json.tools || []).length, toolMsgs: JSON.stringify(toolMsgs).length };
  appendFileSync(LOG, JSON.stringify({ agent, origin: req.headers.origin, authorization: Boolean(req.headers.authorization), tools, toolResults: toolMsgs.length, sizes }) + "\n");
  const last = toolMsgs.at(-1)?.content || "";
  if (agent === "oja_helper") {
    if (toolMsgs.length === 0) return callTool(res, "website_get_listings", {});
    if (toolMsgs.length === 1) {
      const job = /job/i.test(user);
      const msg = (job ? /Front desk officer needed[^"\\]*/ : /Customs is holding it[^"\\]*/).exec(last)?.[0] || "";
      const partner = tools.find((t) => t.includes("shine_your_eye"));
      return callTool(res, partner, { request: `${job ? "Check this job post" : "Check this seller message"}: ${msg}` });
    }
    return say(res, `Shine Your Eye checked the message. ${last.slice(0, 400)}`);
  }
  if (agent === "scam_desk") {
    if (toolMsgs.length === 0) return callTool(res, "message_reader", { request: user.replace(/^Check this (seller message|job post):\s*/, "") });
    return say(res, `**${grab(last, "verdictLabel") || "see below"}** ${last.slice(0, 300)}`);
  }
  if (agent === "message_reader") {
    if (toolMsgs.length === 0) return callTool(res, "website_check_message", { text: user });
    return say(res, `${grab(last, "verdictLabel")}. ${grab(last, "summary")}`);
  }
  return say(res, "No script for this agent.");
}).listen(9000, "127.0.0.1", () => console.log("mock router on 9000"));
