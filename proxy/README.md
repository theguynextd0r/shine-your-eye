# Free chat for visitors and judges (publisher-funded inference)

The spec lets a site publish a default router that works without a visitor key
(section 4, "Default inference"). This Cloudflare Worker is that router for Shine Your Eye
and the Oja Corner demo. It runs on **Cloudflare Workers AI's free daily allowance**
(10,000 Neurons a day, no card), so nobody pays: not the visitor, not the site owner.
Visitors who prefer their own key can still add it in ⚙ AI model settings; it then goes to
their provider directly and never to this Worker.

## Deploy (about 15 minutes)

1. **Create a token.** Cloudflare dashboard → profile icon (top right) → **Profile** →
   **API Tokens** → **Create Token** → template **Workers AI** → **Use template** →
   **Continue to summary** → **Create Token**. Copy it. It is shown once.
2. **Create the Worker from Git.** **Compute → Workers & Pages → Create application →
   From Git repository** → `shine-your-eye`:
   - Project name: `shine-your-eye-llm`
   - Build command: empty. Deploy command: `npx wrangler deploy`
   - Advanced settings → Path: `/proxy`
   - **Deploy**.
3. **Add the token as a secret.** Open the new Worker → **Settings → Variables and
   Secrets → Add** → Type **Secret**, Name `UPSTREAM_API_KEY`, Value: the token → **Deploy**.
4. Open `https://shine-your-eye-llm.<your-subdomain>.workers.dev/` in a browser. It should
   say "Shine Your Eye free-chat router".
5. Then `site/agent-manifest.json` and `caller-demo/agent-manifest.json` get:
   ```json
   "llm_router": {
     "base_url": "https://shine-your-eye-llm.<your-subdomain>.workers.dev/v1",
     "publisher_funded": true,
     "mock": false,
     "byok_router": "https://api.otari.ai/api/v1"
   }
   ```
   and both networks are rebuilt (`npm run build`) and pushed.

## Limits

- **Daily allowance.** 10,000 Neurons a day. With `@cf/openai/gpt-oss-120b`, a question
  through three agents uses very roughly 400–600 Neurons, so about 15–25 questions a day.
  `@cf/openai/gpt-oss-20b` costs a bit over half as much per token. When the day's
  allowance is used up, the chat says so and the **Check it** button keeps working.
- **What it refuses:**

| Request | Answer |
| --- | --- |
| From any origin not in `ALLOWED_ORIGINS` | 403 |
| With an `Authorization` header (a visitor's key) | 400, and the key is not forwarded |
| Bigger than `MAX_BODY_BYTES` | 413 |
| More than `PER_IP_PER_MINUTE` from one IP | 429 |
| Daily allowance used up | 429 with a plain message the chat shows |

It runs only `UPSTREAM_MODEL`, whatever model the page asks for, and caps `max_tokens`.

## Using Otari or another provider instead

Set `UPSTREAM_BASE` (for example `https://api.otari.ai/api/v1`) and `UPSTREAM_MODEL`
(for example `alibaba/qwen3.8-flash`) in `wrangler.toml`, put that provider's key in the
`UPSTREAM_API_KEY` secret, and redeploy. Set a spending limit on that key.


## Backups when the day's allowance is used up (optional, free)

Add either or both as **secrets** on the `shine-your-eye-llm` Worker (Settings → Variables and Secrets → Add → type **Secret**). Never put them in a file or a chat.

| Secret | Where to get it | Model used (override with a variable) |
| --- | --- | --- |
| `GROQ_API_KEY` | console.groq.com → API Keys | `openai/gpt-oss-120b` (`GROQ_MODEL`) |
| `GEMINI_API_KEY` | aistudio.google.com → Get API key | only used when the variable `GEMINI_MODEL` is also set (off by default: slow in testing) |

The router tries Cloudflare first, then Groq, then Gemini. To test one backup on its own from the site's own page, send the header `X-Free-Chat-Provider: groq` (or `gemini`).
