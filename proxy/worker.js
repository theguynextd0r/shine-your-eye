// Shine Your Eye: free-chat router (spec section 4, "Default inference", publisher-funded).
// A Cloudflare Worker that lets visitors and judges chat with no key of their own.
// It forwards OpenAI-format chat requests to one upstream with the site's own secret:
// by default Cloudflare Workers AI's OpenAI-compatible endpoint, whose free plan includes
// a daily allowance. Any OpenAI-compatible upstream (for example Otari) works the same way.
//
// It never forwards a key from the browser, accepts only the site's own origins, runs only
// the one upstream model it is set to, caps output tokens and request size, and limits
// each IP. Deploy: see proxy/README.md.

const ALLOWANCE_USED = "Today's free AI allowance on this site is used up. It resets every day. The Check it button on the page still works, or add your own key in ⚙ AI model settings.";

export default {
  /**
   * :param request: The browser's request.
   * :param env: Vars: ALLOWED_ORIGINS, CF_ACCOUNT_ID or UPSTREAM_BASE, UPSTREAM_MODEL,
   *   MAX_TOKENS, MAX_BODY_BYTES, PER_IP_PER_MINUTE. Secret: UPSTREAM_API_KEY.
   */
  async fetch(request, env) {
    const origins = list(env.ALLOWED_ORIGINS);
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = origins.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowedOrigin ? origin : origins[0] || "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Free-Chat-Provider",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    const url = new URL(request.url);
    const model = env.UPSTREAM_MODEL;
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method === "GET" && url.pathname.endsWith("/models")) {
      return json({ object: "list", data: [{ id: model, object: "model" }] }, 200, cors);
    }
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/v1")) {
      return text(`Shine Your Eye free-chat router. Model: ${model}. Serves only: ${origins.join(", ")}.`, 200, cors);
    }
    if (request.method !== "POST" || !url.pathname.endsWith("/chat/completions")) {
      return text("Not found.", 404, cors);
    }
    if (!allowedOrigin) {
      return text("This router serves only Shine Your Eye's own pages.", 403, cors);
    }
    if (request.headers.get("Authorization")) {
      // A visitor's key belongs to their own router. Never forward it, never replace it.
      return text("Send no key to this router. To use your own key, pick your provider in ⚙ AI model settings.", 400, cors);
    }
    if (!underLimit(request.headers.get("CF-Connecting-IP") || "unknown", Number(env.PER_IP_PER_MINUTE || 30))) {
      return text("Too many requests from your connection this minute. Wait a moment and try again.", 429, cors);
    }
    const raw = await request.text();
    if (raw.length > Number(env.MAX_BODY_BYTES || 200000)) {
      return text("That request is too large for the free router.", 413, cors);
    }
    let body;
    try {
      body = JSON.parse(raw);
    } catch (error) {
      return text("The request is not valid JSON.", 400, cors);
    }
    // Whatever model the page asked for, the free router runs its one model.
    body.model = model;
    const cap = Number(env.MAX_TOKENS || 2048);
    body.max_tokens = Math.min(Number(body.max_tokens) || cap, cap);
    const forced = (request.headers.get("X-Free-Chat-Provider") || "").toLowerCase();
    if (forced && forced !== "cloudflare") {
      // A test of one backup on its own, from the site's own pages only.
      return runBackups(env, body, cors, forced);
    }
    if (env.AI && !env.UPSTREAM_BASE) {
      const first = await runWithBinding(env, body, cors);
      if (first.ok || !backups(env).length) {
        return first;
      }
      // Today's Cloudflare allowance is used up, or Cloudflare failed: try the backups.
      return runBackups(env, body, cors, "");
    }
    if (!env.UPSTREAM_API_KEY) {
      return text("The free chat is not set up yet: the UPSTREAM_API_KEY secret is missing.", 503, cors);
    }
    const base = env.UPSTREAM_BASE || `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/ai/v1`;
    let upstream;
    try {
      upstream = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${String(env.UPSTREAM_API_KEY || "").trim()}` },
        body: JSON.stringify(body),
      });
    } catch (error) {
      const key = String(env.UPSTREAM_API_KEY || "").trim();
      const detail = String(error && error.message).split(key).join("[key]").slice(0, 200);
      console.log(`upstream fetch failed: ${detail}`);
      return text(`The free AI service could not be reached. Try again in a moment. (${error && error.name}: ${detail})`, 502, cors);
    }
    if (!upstream.ok) {
      const detail = await upstream.text();
      console.log(`upstream ${upstream.status}: ${detail.slice(0, 500)}`);
      if (upstream.status === 402 || upstream.status === 429 || /neuron|allocation|quota|insufficient/i.test(detail)) {
        return text(ALLOWANCE_USED, 429, cors);
      }
      // Pass the upstream's own error through, so the chat shows what went wrong.
      return new Response(detail, { status: upstream.status, headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "text/plain" } });
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...cors,
        "Content-Type": upstream.headers.get("Content-Type") || "text/event-stream",
        "Cache-Control": "no-store",
      },
    });
  },
};

/**
 * Run the request on Workers AI through the Worker's "AI" binding: no token needed.
 * Streams back OpenAI-format server-sent events, or returns the JSON answer.
 */
async function runWithBinding(env, body, cors) {
  const { model, ...input } = body;
  // The binding's schema wants every message's content as a string: the OpenAI format
  // also allows null (an assistant turn that only calls tools) or a list of text parts.
  input.messages = (input.messages || []).map(normalizeMessage);
  let result;
  try {
    result = await env.AI.run(model, input);
  } catch (error) {
    const message = String(error && error.message).slice(0, 300);
    console.log(`workers ai failed: ${message}`);
    if (/neuron|allocation|quota|4006/i.test(message)) {
      return text(ALLOWANCE_USED, 429, cors);
    }
    return text(`The free AI service failed: ${message}`, 502, cors);
  }
  if (result instanceof ReadableStream) {
    return new Response(result, { status: 200, headers: { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
  }
  return json(result, 200, cors);
}

/**
 * Free backup providers, in order, from the Worker's secrets. Each is OpenAI-compatible.
 * GROQ_API_KEY: Groq's free plan. GEMINI_API_KEY with GEMINI_MODEL: Google AI Studio.
 */
function backups(env) {
  const list = [];
  if (env.GROQ_API_KEY) {
    list.push({ name: "groq", base: "https://api.groq.com/openai/v1", key: env.GROQ_API_KEY, model: env.GROQ_MODEL || "openai/gpt-oss-120b" });
  }
  // Google AI Studio works the same way, but in testing (22 Dec 2026) its free tier took
  // minutes to answer tool calls, so it is used only when GEMINI_MODEL is set on purpose.
  if (env.GEMINI_API_KEY && env.GEMINI_MODEL) {
    list.push({ name: "gemini", base: "https://generativelanguage.googleapis.com/v1beta/openai", key: env.GEMINI_API_KEY, model: env.GEMINI_MODEL });
  }
  return list;
}

/**
 * Try each backup in turn; answer with the first that works.
 *
 * :param only: A backup's name to try on its own, or "" for all in order.
 */
async function runBackups(env, body, cors, only) {
  const chosen = backups(env).filter((b) => !only || b.name === only);
  if (!chosen.length) {
    return text(only ? `No backup called "${only}" is set up.` : ALLOWANCE_USED, only ? 400 : 429, cors);
  }
  const messages = (body.messages || []).map(normalizeMessage);
  let last = "";
  for (const backup of chosen) {
    const key = String(backup.key).trim();
    for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // Never let a slow backup leave the chat hanging: give up after 40 seconds.
      const upstream = await fetch(`${backup.base}/chat/completions`, {
        signal: AbortSignal.timeout(Number(env.BACKUP_TIMEOUT_MS || 40000)),
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ ...body, messages, model: backup.model }),
      });
      if (upstream.ok) {
        return new Response(upstream.body, {
          status: 200,
          headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "text/event-stream", "Cache-Control": "no-store", "X-Free-Chat-Provider": backup.name },
        });
      }
      const detail = await upstream.text();
      last = `${backup.name} ${upstream.status}: ${detail.split(key).join("[key]").slice(0, 300)}`;
      // A per-minute limit says how long to wait: wait (up to 20 s) and try again.
      const wait = upstream.status === 429 ? retryAfterSeconds(upstream, detail) : null;
      if (wait !== null && wait <= 20 && attempt < 2) {
        await new Promise((done) => setTimeout(done, Math.ceil((wait + 0.5) * 1000)));
        continue;
      }
    } catch (error) {
      last = `${backup.name}: ${String(error && error.message).split(key).join("[key]").slice(0, 200)}`;
    }
    break;
    }
    console.log(`backup failed: ${last}`);
  }
  return only ? text(`Backup failed: ${last}`, 502, cors) : text(ALLOWANCE_USED, 429, cors);
}

/**
 * Seconds a provider asks us to wait before retrying, from Retry-After or the error text
 * ("Please try again in 7.25s" or "in 1m2.5s"), or null.
 */
function retryAfterSeconds(response, detail) {
  const raw = response.headers.get("Retry-After");
  if (raw !== null && raw.trim() !== "" && Number.isFinite(Number(raw)) && Number(raw) >= 0) {
    return Number(raw);
  }
  const match = /try again in (?:(\d+)m)?([\d.]+)s/i.exec(detail || "");
  return match ? Number(match[1] || 0) * 60 + Number(match[2]) : null;
}

/** One chat message with its content as a plain string. */
function normalizeMessage(message) {
  const content = message.content;
  if (typeof content === "string") {
    return message;
  }
  if (Array.isArray(content)) {
    return { ...message, content: content.map((part) => (typeof part === "string" ? part : part && part.text) || "").join("") };
  }
  return { ...message, content: content == null ? "" : JSON.stringify(content) };
}

/** Comma-separated setting as a list. */
function list(value) {
  return String(value || "").split(",").map((v) => v.trim()).filter(Boolean);
}

/** Per-IP requests per minute, per Worker instance. A soft limit. */
const recent = new Map();
function underLimit(ip, perMinute) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < 60000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) {
    recent.clear();
  }
  return hits.length <= perMinute;
}

function text(message, status, cors) {
  return new Response(message, { status, headers: { ...cors, "Content-Type": "text/plain; charset=utf-8" } });
}

function json(value, status, cors) {
  return new Response(JSON.stringify(value), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
