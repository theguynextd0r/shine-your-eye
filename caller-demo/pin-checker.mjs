// Pin Shine Your Eye's check code for Oja Corner's payment guard.
// Writes caller-demo/js/guard-pin.js with the URL of Shine Your Eye's live checks.js and the
// SHA-256 of the repo's copy, which the live site serves. Run after changing site/js/checks.js
// (npm run build does it). Run: node caller-demo/pin-checker.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const checks = readFileSync(join(here, "..", "site", "js", "checks.js"));
const sha256 = createHash("sha256").update(checks).digest("hex");
const hocon = readFileSync(join(here, "oja_corner.hocon"), "utf8");
const partner = hocon.match(/"(https?:\/\/[^"]+)\/shine_your_eye"/);
if (!partner) {
  throw new Error("No Shine Your Eye partner URL in oja_corner.hocon");
}
const url = `${new URL(partner[1]).origin}/js/checks.js`;
writeFileSync(join(here, "js", "guard-pin.js"), `// Written by pin-checker.mjs. Shine Your Eye's check code, and the digest it must match.
export const SHINE_CHECKS = {
  url: ${JSON.stringify(url)},
  sha256: ${JSON.stringify(sha256)},
};
`);
console.log(`Pinned ${url} at sha256 ${sha256}`);
