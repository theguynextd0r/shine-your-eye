// Evidence script: runs the same checks the site runs on labelled messages and prints
// accuracy, scams caught, false alarms and time per message.
//
//   node eval/run_eval.mjs                         # every set found in eval/data
//   node eval/run_eval.mjs --set dev --show-misses # one set, with each wrong answer
//   node eval/run_eval.mjs --json results.json     # also write the numbers to a file
//   node eval/run_eval.mjs --checks eval/versions/checks_v1.0.0.js --set nsb
//                                                  # re-run the frozen v1.0.0 blind run
//
// Counting: a scam counts as caught when the verdict is LIKELY SCAM or BE CAREFUL.
// A legit message counts as a false alarm when it gets either of those. "Strict" counts
// only LIKELY SCAM as caught.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const CHECKS = ARGS.includes("--checks") ? ARGS[ARGS.indexOf("--checks") + 1] : join(HERE, "..", "site", "js", "checks.js");
const { ScamChecks } = await import(pathToFileURL(CHECKS).href);
const DATA = join(HERE, "data");

/**
 * Load the labelled sets: our dev set, the held-out NaijaScamBench CSV if present, and
 * the real messages collected by the author if present.
 */
function loadSets() {
  const sets = [];
  const dev = JSON.parse(readFileSync(join(DATA, "dev_set.json"), "utf8"));
  sets.push({ key: "dev", name: "Development set (constructed, used to write the rules)", messages: dev.messages });
  const real = join(DATA, "real_set.json");
  if (existsSync(real)) {
    const parsed = JSON.parse(readFileSync(real, "utf8"));
    const blind = parsed.messages.filter(function notSeen(m) { return !m.seenBeforeBlindRun; });
    const seen = parsed.messages.filter(function wasSeen(m) { return m.seenBeforeBlindRun; });
    sets.push({ key: "real", name: "Real messages on the author's phone (blind: not seen before the run)", messages: blind });
    if (seen.length) sets.push({ key: "real_seen", name: "Real messages checked by hand before the blind run (reported apart)", messages: seen });
  }
  const nsb = join(DATA, "naijascambench_v0.csv");
  if (existsSync(nsb)) {
    sets.push({ key: "nsb", name: "NaijaScamBench v0 (independent, CC BY 4.0; blind for v1.0.0 only, rules tuned on it from v1.1.0)", messages: parseCsv(readFileSync(nsb, "utf8")) });
  }
  return sets;
}

/** Minimal CSV reader for NaijaScamBench: quoted fields, commas and newlines inside quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === "\"" && text[i + 1] === "\"") { field += "\""; i += 1; }
      else if (c === "\"") { quoted = false; }
      else { field += c; }
    } else if (c === "\"") { quoted = true; }
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") { i += 1; }
      row.push(field); field = "";
      if (row.some(function filled(v) { return v !== ""; })) { rows.push(row); }
      row = [];
    } else { field += c; }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift();
  return rows.map(function record(values) {
    const item = {};
    header.forEach(function set(name, index) { item[name.trim()] = values[index]; });
    return { id: item.id, label: item.label, type: item.scam_type, language: item.language, text: item.text };
  });
}

/** Run the checks on one set and count. */
function evaluate(set) {
  const counts = { scam: 0, legit: 0, caught: 0, caughtStrict: 0, falseAlarm: 0, falseAlarmStrict: 0 };
  const misses = [];
  const times = [];
  for (const message of set.messages) {
    const started = performance.now();
    const result = ScamChecks.checkMessage(message.text);
    times.push(performance.now() - started);
    const flagged = result.verdict !== "no_red_flags_found";
    const strict = result.verdict === "likely_scam";
    if (message.label === "scam") {
      counts.scam += 1;
      counts.caught += flagged ? 1 : 0;
      counts.caughtStrict += strict ? 1 : 0;
      if (!flagged) { misses.push({ kind: "missed scam", message, result }); }
    } else {
      counts.legit += 1;
      counts.falseAlarm += flagged ? 1 : 0;
      counts.falseAlarmStrict += strict ? 1 : 0;
      if (flagged) { misses.push({ kind: "false alarm", message, result }); }
    }
  }
  times.sort(function asc(a, b) { return a - b; });
  const total = counts.scam + counts.legit;
  const correct = counts.caught + (counts.legit - counts.falseAlarm);
  return {
    set: set.key,
    name: set.name,
    messages: total,
    scams: counts.scam,
    legit: counts.legit,
    accuracy: pct(correct, total),
    scamsCaught: `${counts.caught}/${counts.scam} (${pct(counts.caught, counts.scam)})`,
    scamsCaughtAsLikelyScam: `${counts.caughtStrict}/${counts.scam} (${pct(counts.caughtStrict, counts.scam)})`,
    falseAlarms: `${counts.falseAlarm}/${counts.legit} (${pct(counts.falseAlarm, counts.legit)})`,
    falseAlarmsAsLikelyScam: `${counts.falseAlarmStrict}/${counts.legit} (${pct(counts.falseAlarmStrict, counts.legit)})`,
    medianMs: round(times[Math.floor(times.length / 2)]),
    p95Ms: round(times[Math.floor(times.length * 0.95)] ?? times[times.length - 1]),
    misses: misses,
  };
}

function pct(a, b) { return b ? `${(100 * a / b).toFixed(1)}%` : "n/a"; }
function round(v) { return Math.round((v ?? 0) * 100) / 100; }

const args = ARGS;
const only = args.includes("--set") ? args[args.indexOf("--set") + 1] : null;
const showMisses = args.includes("--show-misses");
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const reports = loadSets().filter(function chosen(s) { return !only || s.key === only; }).map(evaluate);
console.log(`Shine Your Eye checks ${ScamChecks.VERSION}, Node ${process.version}\n`);
for (const report of reports) {
  console.log(`== ${report.name}`);
  console.log(`   messages ${report.messages} (${report.scams} scam, ${report.legit} legit)`);
  console.log(`   accuracy ${report.accuracy}`);
  console.log(`   scams caught (LIKELY SCAM or BE CAREFUL) ${report.scamsCaught}; as LIKELY SCAM ${report.scamsCaughtAsLikelyScam}`);
  console.log(`   false alarms on legit messages ${report.falseAlarms}; as LIKELY SCAM ${report.falseAlarmsAsLikelyScam}`);
  console.log(`   time per message: median ${report.medianMs} ms, p95 ${report.p95Ms} ms`);
  if (showMisses) {
    for (const miss of report.misses) {
      console.log(`   - ${miss.kind} ${miss.message.id} [${miss.message.type || ""}] ${miss.result.verdict} score ${miss.result.score}: ${miss.message.text.slice(0, 140)}`);
      for (const f of miss.result.findings) { console.log(`       · ${f.severity} ${f.id}: ${f.quote}`); }
    }
  }
  console.log("");
}
if (jsonOut) {
  const slim = reports.map(function strip(r) { return { ...r, misses: r.misses.map(function m(x) { return { kind: x.kind, id: x.message.id, verdict: x.result.verdict }; }) }; });
  writeFileSync(jsonOut, JSON.stringify({ checker: ScamChecks.VERSION, node: process.version, date: new Date().toISOString(), reports: slim }, null, 2));
  console.log(`Wrote ${jsonOut}`);
}
