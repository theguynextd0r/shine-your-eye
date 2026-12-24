// Pin Shine Your Eye's check code for the Payment Guard.
// Fetches checks.js (or reads a local copy), prints its SHA-256, and writes guard-pin.js.
//
//   node pin.mjs                                   # the live Shine Your Eye checks.js
//   node pin.mjs https://example.org/js/checks.js  # another copy you host
//   node pin.mjs --file ./checks.js --url https://example.org/js/checks.js
//   ... --out ./js/guard-pin.js                    # where to write (default: ./guard-pin.js)
//
// Re-run it when you choose to trust a new version of the check code. Until then the
// guard refuses any other version (fail closed).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const LIVE = "https://shine-your-eye.theguynextdoor0210.workers.dev/js/checks.js";

/** Read --name value pairs and one bare URL from the command line. */
function parse(argv) {
  const options = { url: LIVE, file: null, out: "guard-pin.js" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--file") options.file = argv[++i];
    else if (argv[i] === "--url") options.url = argv[++i];
    else if (argv[i] === "--out") options.out = argv[++i];
    else options.url = argv[i];
  }
  return options;
}

const options = parse(process.argv.slice(2));
if (!/^https:\/\//.test(options.url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(options.url)) {
  throw new Error(`The check code must be served over HTTPS: ${options.url}`);
}
let bytes;
if (options.file) {
  bytes = readFileSync(options.file);
} else {
  const response = await fetch(options.url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Could not fetch ${options.url}: HTTP ${response.status}`);
  }
  bytes = Buffer.from(await response.arrayBuffer());
}
const sha256 = createHash("sha256").update(bytes).digest("hex");
writeFileSync(options.out, `// Written by pin.mjs on ${new Date().toISOString().slice(0, 10)}. The check code, and the digest it must match.
export const SHINE_CHECKS = {
  url: ${JSON.stringify(options.url)},
  sha256: ${JSON.stringify(sha256)},
};
`);
console.log(`Pinned ${options.url}\nsha256 ${sha256}\nwrote ${options.out}`);
