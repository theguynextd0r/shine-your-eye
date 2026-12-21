# Free router for visitors (publisher-funded inference)

The spec lets a site publish a default router that works without a visitor key
(section 4, "Default inference"). This Cloudflare Worker is that router for Shine Your Eye
and the Oja Corner demo, so judges and visitors can chat with no key. Anyone who prefers
their own key can still add it in ⚙ AI model settings; it then goes to Otari directly and
never to this Worker.

## Deploy (about 10 minutes)

1. On [otari.ai](https://otari.ai), create an API key for this Worker. **Set a spending
   limit on the key** (for example $5). That limit is the hard cap; the Worker's own
   limits are soft.
2. Edit `wrangler.toml`: put your two Pages origins in `ALLOWED_ORIGINS`.
3. Deploy:
   ```shell
   cd proxy
   npx wrangler login
   npx wrangler secret put OTARI_API_KEY     # paste the key when asked
   npx wrangler deploy
   ```
   Wrangler prints the Worker URL, such as `https://shine-your-eye-llm.<you>.workers.dev`.
4. In `site/agent-manifest.json` **and** `caller-demo/agent-manifest.json`, set:
   ```json
   "llm_router": {
     "base_url": "https://shine-your-eye-llm.<you>.workers.dev/v1",
     "publisher_funded": true,
     "mock": false,
     "byok_router": "https://api.otari.ai/api/v1"
   }
   ```
   Then rebuild both networks (the README's "Build" commands) and redeploy the sites.
5. Check: open the site in a private window. ⚙ AI model settings should say the site
   pays, and the chat should answer with no key.

## What it refuses

| Request | Answer |
| --- | --- |
| From any origin not in `ALLOWED_ORIGINS` | 403 |
| With an `Authorization` header (a visitor's key) | 400, and the key is not forwarded |
| A model not in `ALLOWED_MODELS` | 400 |
| Bigger than `MAX_BODY_BYTES` | 413 |
| More than `PER_IP_PER_MINUTE` from one IP | 429 with a plain message the chat shows |
| Otari says the key is out of budget (402/429) | 429 with the same message |

It sets `max_tokens` to at most `MAX_TOKENS`, because the runtime sends none.
