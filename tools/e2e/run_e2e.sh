#!/usr/bin/env bash
# Keyless end-to-end check of the two-site flow, from the repository root:
#   bash tools/e2e/run_e2e.sh
# Copies both sites to a temp folder, points their default router at a scripted local
# model (tools/e2e/mock_router.mjs), serves Shine Your Eye on 127.0.0.1:8080 and Oja Corner
# on localhost:8081 (two origins), then drives a real Chrome with Playwright (Python):
# ask, see the consent card, Allow, get the verdict; then Decline and check that nothing
# reached the partner. Logs: $E2E_DIR/site.log (partner server), router.log (model calls).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
export E2E_DIR="${E2E_DIR:-$(mktemp -d)}"
cp -R "$ROOT/site" "$E2E_DIR/site"
cp -R "$ROOT/caller-demo" "$E2E_DIR/caller"
# Point the copy of Oja Corner at the local Shine Your Eye, whatever the repo's live URL is.
LIVE="$(grep -o '"https\?://[^"]*/shine_your_eye"' "$ROOT/caller-demo/oja_corner.hocon" | head -1 | tr -d '"')"
LIVE_ORIGIN="$(node -e 'console.log(new URL(process.argv[1]).origin)' "$LIVE")"
for f in oja_corner.hocon oja_corner.network.json agent-manifest.json index.html js/guard-pin.js; do
  sed -i "s#$LIVE_ORIGIN#http://127.0.0.1:8080#g" "$E2E_DIR/caller/$f"
done
# The payment guard loads Shine Your Eye's checks.js across origins on the live sites (the
# site's _headers allow it). The local server gives CORS only to the spec's public files, so
# here the guard loads the same bytes from Oja Corner's own address; the pin is unchanged.
cp "$ROOT/site/js/checks.js" "$E2E_DIR/caller/shine-checks.js"
sed -i "s#http://127.0.0.1:8080/js/checks.js#http://localhost:8081/shine-checks.js#" "$E2E_DIR/caller/js/guard-pin.js"
for m in "$E2E_DIR/site/agent-manifest.json" "$E2E_DIR/caller/agent-manifest.json"; do
  node -e 'const fs=require("fs");const p=process.argv[1];const m=JSON.parse(fs.readFileSync(p));m.llm_router={base_url:"http://127.0.0.1:9000/v1",publisher_funded:true,mock:false,byok_router:"https://api.otari.ai/api/v1"};fs.writeFileSync(p,JSON.stringify(m,null,2));' "$m"
done
node "$ROOT/tools/e2e/mock_router.mjs" & R=$!
node "$ROOT/tools/agentify/scripts/serve_site.mjs" "$E2E_DIR/site" --port 8080 --open-as 127.0.0.1 --log "$E2E_DIR/site.log" >/dev/null & S=$!
node "$ROOT/tools/agentify/scripts/serve_site.mjs" "$E2E_DIR/caller" --port 8081 --open-as localhost --log "$E2E_DIR/caller.log" >/dev/null & C=$!
trap 'kill $R $S $C 2>/dev/null || true' EXIT
sleep 1.5
python3 "$ROOT/tools/e2e/e2e.py"
echo "Logs in $E2E_DIR"
