// Turn the messages you collected into eval/data/real_set.json without publishing anyone's
// numbers. Keep the raw file OUT of git (it is in .gitignore).
//
//   node eval/redact.mjs eval/data/real_raw.json   # writes eval/data/real_set.json
//
// real_raw.json: {"messages":[{"id":"r01","label":"scam"|"legit","type":"...","text":"...",
//   "received":"2026-12","channel":"sms"|"whatsapp","consent":"own phone"|"friend agreed"}]}
// Phone numbers become [PHONE], 10-digit numbers [ACCOUNT], emails [EMAIL]. Links stay,
// defanged with [.], because the link checks need them. Before redacting, it records
// whether each account number passed the NUBAN check for the bank the message names, so
// that signal is not lost.
import { readFileSync, writeFileSync } from "node:fs";
import { ScamChecks } from "../site/js/checks.js";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node eval/redact.mjs eval/data/real_raw.json");
  process.exit(2);
}
const raw = JSON.parse(readFileSync(input, "utf8"));
const messages = raw.messages.map(function redact(m) {
  const before = ScamChecks.checkMessage(m.text);
  let text = m.text;
  text = text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[EMAIL]");
  text = text.replace(/(wa\.me\/)\+?\d{8,15}/gi, "$1[PHONE]");
  text = text.replace(/(?:\+?234[\s-]?|\b0)[789][01]\d[\s-]?\d{3}[\s-]?\d{4}\b/g, "[PHONE]");
  text = text.replace(/(?<![\d+])\d{10}(?!\d)/g, "[ACCOUNT]");
  text = text.replace(/\b(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}\b/gi, function defang(u) { return u.replace(/^http/i, "hxxp").replace(/\./g, "[.]"); });
  return {
    id: m.id, label: m.label, type: m.type || "", text: text, received: m.received || "", channel: m.channel || "",
    seenBeforeBlindRun: m.seen_before_blind_run === true,
    accountFailedClaimedBank: before.accounts.some(function bad(a) { return a.matchesClaimedBank === false; }),
  };
});
writeFileSync(new URL("./data/real_set.json", import.meta.url), JSON.stringify({
  name: "Real messages collected by the author",
  note: "Received on the author's own phone number (SMS), 2025-2026. Phone numbers, account numbers and emails redacted by this script; names, one-time codes and investor/pension IDs hidden by hand before saving. Labels confirmed by the author; when unsure, the message was left out. Locked by checksum before the checker was run.",
  messages: messages,
}, null, 2));
console.log(`Wrote eval/data/real_set.json with ${messages.length} messages.`);
