// Validate an Open Agentic Web site folder against the MVP spec's published files
// (docs/worldwide_agentic_web_mvp_spec.md, Profile 0.3: sections 2.1, 3.1, 3.3, 3.4, 4, 5),
// plus a few security checks. Reads files only; contacts nothing.
//
//   node tools/validate/validate-site.mjs site            # one folder
//   node tools/validate/validate-site.mjs site caller-demo --json
//
// Exit code 1 when any check fails. WARN items are advice, not failures.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const NAME = /^[A-Za-z0-9_][A-Za-z0-9_-]*$/;
const SECRET = /\b(sk-[A-Za-z0-9_-]{16,}|sk-or-v1-[A-Za-z0-9]{16,}|gsk_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{30,}|xox[abp]-[A-Za-z0-9-]{10,}|ghp_[A-Za-z0-9]{30,})\b|Bearer\s+[A-Za-z0-9._-]{20,}/;
const LOOPBACK = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/;

/** One site folder's report: a list of {id, status, detail, spec}. */
export function validateSite(folder) {
  const checks = [];
  const add = (id, status, detail, spec) => checks.push({ id, status, detail, spec });
  const read = (path) => JSON.parse(readFileSync(join(folder, path), "utf8"));

  // 3.3: agent-manifest.json
  if (!existsSync(join(folder, "agent-manifest.json"))) {
    add("manifest", "FAIL", "agent-manifest.json is missing", "3.3");
    return { folder, checks };
  }
  let manifest;
  try {
    manifest = read("agent-manifest.json");
    add("manifest", "PASS", "agent-manifest.json is valid JSON", "3.3");
  } catch (error) {
    add("manifest", "FAIL", `agent-manifest.json is not valid JSON: ${error.message}`, "3.3");
    return { folder, checks };
  }
  const networks = Array.isArray(manifest.networks) ? manifest.networks : [];
  add("manifest.networks", networks.length ? "PASS" : "FAIL", `${networks.length} network(s) listed`, "3.3");
  const names = networks.map((n) => n.name);
  add("manifest.names_unique", new Set(names).size === names.length ? "PASS" : "FAIL", "network names are unique, so a peer URL selects exactly one", "3.2");

  // 4: router metadata, and no key in public files
  const router = manifest.llm_router;
  if (!router || !router.base_url) {
    add("manifest.llm_router", "FAIL", "no top-site LLM router metadata (llm_router.base_url)", "3.3, 4");
  } else {
    const secure = /^https:\/\//.test(router.base_url) || LOOPBACK.test(router.base_url);
    add("manifest.llm_router", secure ? "PASS" : "FAIL", `router ${router.base_url}${router.publisher_funded ? " (publisher-funded default)" : ""}${router.byok_router ? ", BYOK offered" : ""}`, "4");
  }

  // 3.3: peer policy
  const policy = manifest.peer_policy;
  const allowed = Array.isArray(manifest.allowed_peers) ? manifest.allowed_peers : [];
  if (!policy || !policy.mode) {
    add("manifest.peer_policy", "FAIL", "no peer_policy with a mode", "3.3");
  } else {
    add("manifest.peer_policy", allowed.includes("*") ? "WARN" : "PASS", `mode "${policy.mode}", allowed peers: ${allowed.length ? allowed.join(", ") : "none"}`, "3.2, 5");
  }

  // Each network definition
  const declaredActions = new Set((manifest.actions && manifest.actions.agentTools) || []);
  for (const entry of networks) {
    const label = entry.name || "(unnamed)";
    if (!entry.name || !NAME.test(entry.name) || !entry.front_man || !entry.hocon) {
      add(`${label}.entry`, "FAIL", "manifest entry needs name, front_man and hocon", "3.3");
      continue;
    }
    if (/^https?:\/\//.test(entry.hocon)) {
      add(`${label}.definition`, "WARN", `definition is hosted elsewhere (${entry.hocon}); not checked offline`, "3.2");
      continue;
    }
    const path = entry.hocon.replace(/^\.\//, "");
    let network;
    try {
      network = read(path);
      add(`${label}.definition`, "PASS", `${path} is valid JSON (${statSync(join(folder, path)).size} bytes)`, "2.2, 3.3");
    } catch (error) {
      add(`${label}.definition`, "FAIL", `${path} is missing or not valid JSON`, "2.2, 3.3");
      continue;
    }
    const tools = Array.isArray(network.tools) ? network.tools : [];
    const byName = new Map(tools.map((t) => [t.name, t]));
    add(`${label}.unique_names`, byName.size === tools.length ? "PASS" : "FAIL", `${tools.length} entries, ${byName.size} unique names`, "2.1, 3.1");
    add(`${label}.front_agent`, byName.has(entry.front_man) ? "PASS" : "FAIL", `front agent "${entry.front_man}" ${byName.has(entry.front_man) ? "is defined" : "is not defined"}`, "2.1, 3.1");
    const agents = tools.filter((t) => typeof t.instructions === "string");
    const noDescription = agents.filter((a) => !(a.function && a.function.description)).map((a) => a.name);
    add(`${label}.agents_described`, noDescription.length ? "FAIL" : "PASS", noDescription.length ? `no function description: ${noDescription.join(", ")}` : `${agents.length} agent(s), each with a description and instructions`, "2.1");
    const noSchema = agents.filter((a) => a.name !== entry.front_man && !(a.function && a.function.parameters && a.function.parameters.type === "object")).map((a) => a.name);
    add(`${label}.input_schemas`, noSchema.length ? "WARN" : "PASS", noSchema.length ? `no JSON Schema input: ${noSchema.join(", ")}` : "every callable agent declares a JSON Schema input", "2.1");
    // 3.1: every reference resolves
    const missing = [];
    const external = [];
    const undeclared = [];
    for (const agent of agents) {
      for (const ref of agent.tools || []) {
        if (typeof ref === "object" && ref && ref.url) external.push(ref.url);
        else if (typeof ref !== "string") missing.push(`${agent.name} -> (bad reference)`);
        else if (/^https?:\/\//.test(ref)) external.push(ref);
        else if (!byName.has(ref)) missing.push(`${agent.name} -> ${ref}`);
        else if (ref.startsWith("website_") && !declaredActions.has(ref.slice(8))) undeclared.push(ref);
      }
    }
    add(`${label}.references`, missing.length ? "FAIL" : "PASS", missing.length ? `unresolved: ${missing.join("; ")}` : "every agent and tool reference resolves", "3.1");
    add(`${label}.site_actions`, undeclared.length ? "FAIL" : "PASS", undeclared.length ? `not in actions.agentTools: ${undeclared.join(", ")}` : `site actions declared in the manifest: ${[...declaredActions].join(", ") || "none"}`, "2.1, 3.1");
    // 3.2 / 5: every partner this network calls is HTTPS and allowed by its own policy
    const badPeers = external.filter((url) => {
      let origin = null;
      try { origin = new URL(url).origin; } catch { return true; }
      const secure = origin.startsWith("https://") || LOOPBACK.test(`${origin}/`);
      return !secure || (policy && policy.mode === "closed" && !allowed.includes(origin));
    });
    add(`${label}.partners`, badPeers.length ? "FAIL" : "PASS", external.length ? `calls ${external.length} partner(s)${badPeers.length ? `; not HTTPS or not in allowed_peers: ${badPeers.join(", ")}` : ", each HTTPS and in allowed_peers"}` : "calls no other site", "3.2, 5");
  }

  // 3.3: links.json
  if (!existsSync(join(folder, "links.json"))) {
    add("links.json", "WARN", "links.json is missing (needed for named peer references)", "3.3");
  } else {
    try {
      const links = read("links.json");
      const ok = links.version === 1 && links.networks && typeof links.networks === "object";
      add("links.json", ok ? "PASS" : "FAIL", ok ? `version 1, ${Object.keys(links.networks).length} network map(s)` : "needs version 1 and a networks map", "3.3");
    } catch (error) {
      add("links.json", "FAIL", "links.json is not valid JSON", "3.3");
    }
  }

  // 3.4: public artifacts readable cross-origin (static hosts with a _headers file)
  if (existsSync(join(folder, "_headers"))) {
    const headers = readFileSync(join(folder, "_headers"), "utf8");
    const corsFor = (p) => new RegExp(`^${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\n\\s+Access-Control-Allow-Origin:`, "m").test(headers);
    const publicFiles = ["/agent-manifest.json", "/links.json", ...networks.filter((n) => n.hocon && !/^https?:/.test(n.hocon)).map((n) => `/${n.hocon.replace(/^\.\//, "")}`)];
    const missingCors = publicFiles.filter((p) => !corsFor(p));
    add("cors", missingCors.length ? "FAIL" : "PASS", missingCors.length ? `no Access-Control-Allow-Origin in _headers for: ${missingCors.join(", ")}` : "public agent files are readable by other sites", "3.3, 3.4");
  } else {
    add("cors", "WARN", "no _headers file: check your host sends Access-Control-Allow-Origin on the public agent files", "3.3, 3.4");
  }

  // Trust: a bridge shared with other sites should share reads only
  const bridgePath = join(folder, "bridge", "bridge-actions.js");
  if (existsSync(bridgePath)) {
    const source = readFileSync(bridgePath, "utf8");
    const effects = [...source.matchAll(/effect:\s*"(\w+)"/g)].map((m) => m[1]);
    const writes = effects.filter((e) => e !== "read");
    add("bridge.read_only", writes.length ? "WARN" : "PASS", writes.length ? `the bridge shares ${writes.length} write or irreversible action(s) with other sites` : `the bridge shares ${effects.length} action(s) with other sites, all read-only`, "2.1, 5");
  }

  // 4, 5: no credentials in published files
  const leaks = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (["node_modules", "tests", ".git"].includes(name)) continue;
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(json|js|mjs|html|hocon|txt)$/.test(name) && SECRET.test(readFileSync(path, "utf8"))) leaks.push(path.slice(folder.length + 1));
    }
  };
  walk(folder);
  add("no_secrets", leaks.length ? "FAIL" : "PASS", leaks.length ? `key-like strings in: ${leaks.join(", ")}` : "no API keys or bearer tokens in published files", "4");
  return { folder, checks };
}

/** Print one report as a table. */
function print(report) {
  console.log(`\n${report.folder}`);
  for (const c of report.checks) {
    console.log(`  ${c.status.padEnd(4)}  ${c.id.padEnd(34)} ${c.detail}  [spec ${c.spec}]`);
  }
  const count = (s) => report.checks.filter((c) => c.status === s).length;
  console.log(`  ${count("PASS")} pass, ${count("WARN")} warn, ${count("FAIL")} fail`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const folders = args.filter((a) => a !== "--json");
  if (!folders.length) {
    console.error("Usage: node tools/validate/validate-site.mjs <site-folder> [more folders] [--json]");
    process.exit(2);
  }
  const reports = folders.map((f) => validateSite(resolve(f)));
  if (json) console.log(JSON.stringify(reports, null, 2));
  else reports.forEach(print);
  process.exitCode = reports.some((r) => r.checks.some((c) => c.status === "FAIL")) ? 1 : 0;
}
