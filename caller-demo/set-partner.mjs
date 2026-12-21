// Point Oja Corner at a hosted Shine Your Eye, then rebuild its network.
//   node caller-demo/set-partner.mjs https://shine-your-eye.pages.dev/shine_your_eye
// Rewrites the partner URL in the .hocon (tools and link_labels), its origin in
// allowed_peers, and the page link, then runs the build with its checks.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const next = process.argv[2];
if (!next || !/^https?:\/\/[^/]+(\/.*)?\/shine_your_eye$/.test(next)) {
  console.error("Usage: node caller-demo/set-partner.mjs https://<host>[/path]/shine_your_eye");
  process.exit(2);
}
const hoconPath = join(HERE, "oja_corner.hocon");
const manifestPath = join(HERE, "agent-manifest.json");
const pagePath = join(HERE, "index.html");
const hocon = readFileSync(hoconPath, "utf8");
const current = /"(https?:\/\/[^"]+\/shine_your_eye)"/.exec(hocon)[1];
writeFileSync(hoconPath, hocon.split(current).join(next));
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.allowed_peers = [new URL(next).origin];
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
const page = readFileSync(pagePath, "utf8");
writeFileSync(pagePath, page.replace(/id="shine-link" href="[^"]*"/, `id="shine-link" href="${new URL("./", next).href}"`));
console.log(`Partner: ${current} -> ${next}`);
execFileSync("node", [join(HERE, "..", "tools", "agentify", "scripts", "build_network.mjs"), hoconPath, "--manifest", manifestPath], { stdio: "inherit" });
console.log("If the tool name the build printed is not shine_your_eye, change 'ask shine_your_eye' in the How to work line to match, and rebuild.");
