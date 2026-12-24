// The validator passes both sites and catches each kind of break in a copy of one.
// Run: node --test tools/validate
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateSite } from "./validate-site.mjs";

const root = new URL("../../", import.meta.url).pathname;
const fails = (report) => report.checks.filter((c) => c.status === "FAIL").map((c) => c.id);

test("both sites pass", function bothPass() {
  for (const folder of ["site", "caller-demo"]) {
    assert.deepEqual(fails(validateSite(join(root, folder))), [], folder);
  }
});

test("each break is caught", function breaks() {
  const cases = [
    ["front agent missing", "site", (dir) => edit(dir, "agent-manifest.json", (m) => { m.networks[0].front_man = "nobody"; }), "shine_your_eye.front_agent"],
    ["unresolved reference", "site", (dir) => edit(dir, "shine_your_eye.network.json", (n) => { n.tools[0].tools.push("ghost_agent"); }), "shine_your_eye.references"],
    ["action not declared", "site", (dir) => edit(dir, "agent-manifest.json", (m) => { m.actions.agentTools = ["check_link"]; }), "shine_your_eye.site_actions"],
    ["partner outside its own policy", "caller-demo", (dir) => edit(dir, "agent-manifest.json", (m) => { m.allowed_peers = []; }), "oja_corner.partners"],
    ["public file not readable cross-origin", "site", (dir) => writeFileSync(join(dir, "_headers"), readFileSync(join(dir, "_headers"), "utf8").replace("/links.json\n  Access-Control-Allow-Origin: *\n", "")), "cors"],
    ["key in a published file", "site", (dir) => writeFileSync(join(dir, "leak.js"), `const k = "sk-${"a".repeat(30)}";`), "no_secrets"],
  ];
  for (const [name, folder, breakIt, id] of cases) {
    const dir = mkdtempSync(join(tmpdir(), "validate-"));
    try {
      cpSync(join(root, folder), dir, { recursive: true });
      breakIt(dir);
      assert.ok(fails(validateSite(dir)).includes(id), `${name}: expected ${id} to fail`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

function edit(dir, file, change) {
  const path = join(dir, file);
  const json = JSON.parse(readFileSync(path, "utf8"));
  change(json);
  writeFileSync(path, JSON.stringify(json));
}
