// Shine Your Eye: publisher-funded LLM router (spec section 4, "Default inference").
// A Cloudflare Worker that lets visitors, and judges, chat without a key. It holds the
// site's Otari key as a secret and forwards OpenAI-format chat requests to Otari.
//
// It never forwards a key from the browser, accepts only the site's own origins and the
// models the network names, caps output tokens and request size, and limits each IP.
// The hard spending cap belongs on the Otari key itself (set it on otari.ai).
//
// Deploy: see proxy/README.md.

const FREE_ALLOWANCE_USED = "Today's free allowance on this site is used up. To keep going, add your own key in ⚙ AI model settings.";

export default {
  /**
   * :param request: The browser's request.
   * :param env: Vars and secrets: ALLOWED_ORIGINS, ALLOWED_MODELS, UPSTREAM_BASE,
   *   MAX_TOKENS, MAX_BODY_BYTES, PER_IP_PER_MINUTE, and the secret OTARI_API_KEY.
   */
  async fetch(request, env) {
    const origins = list(env.ALLOWED_ORIGINS);
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = origins.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowedOrigin ? origin : origins[0] || "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method === "GET" && url.pathname.endsWith("/models")) {
      return json({ object: "list", data: list(env.ALLOWED_MODELS).map((id) => ({ id, object: "model" })) }, 200, cors);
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
    if (!underLimit(request.headers.get("CF-Connecting-IP") || "unknown", Number(env.PER_IP_PER_MINUTE || 20))) {
      return text(FREE_ALLOWANCE_USED, 429, cors);
    }
    const maxBody = Number(env.MAX_BODY_BYTES || 200000);
    const raw = await request.text();
    if (raw.length > maxBody) {
      return text("That request is too large for the free router.", 413, cors);
    }
    let body;
    try {
      body = JSON.parse(raw);
    } catch (error) {
      return text("The request is not valid JSON.", 400, cors);
    }
    if (!list(env.ALLOWED_MODELS).includes(body.model)) {
      return text(`The free router only runs ${list(env.ALLOWED_MODELS).join(", ")}.`, 400, cors);
    }
    const cap = Number(env.MAX_TOKENS || 1024);
    body.max_tokens = Math.min(Number(body.max_tokens) || cap, cap);
    const upstream = await fetch(`${env.UPSTREAM_BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OTARI_API_KEY}` },
      body: JSON.stringify(body),
    });
    if (upstream.status === 402 || upstream.status === 429) {
      return text(FREE_ALLOWANCE_USED, 429, cors);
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

/** Comma-separated setting as a list. */
function list(value) {
  return String(value || "").split(",").map((v) => v.trim()).filter(Boolean);
}

/** Per-IP requests per minute, per Worker instance. A soft limit; the key's cap is the hard one. */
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
