// Unit tests for the scam checks. Run: node --test "site/tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { ScamChecks } from "../js/checks.js";

test("NUBAN check digit matches the CBN worked example", function nuban() {
  assert.equal(ScamChecks.nubanValid("011", "0000014579"), true);
  for (let digit = 0; digit <= 9; digit += 1) {
    if (digit !== 9) {
      assert.equal(ScamChecks.nubanValid("011", `000001457${digit}`), false);
    }
  }
  const account = ScamChecks.checkAccount("0000014579", "firstbank");
  assert.equal(account.matchesClaimedBank, true);
  assert.ok(account.couldBeCommercialBanks.includes("First Bank"));
  assert.equal(ScamChecks.checkAccount("0000014579", "opay").matchesClaimedBank, null);
  assert.equal(ScamChecks.checkAccount("12345", "gtbank").wellFormed, false);
});

test("a message naming a bank with an account that fails its check digit is flagged", function wrongBank() {
  const result = ScamChecks.checkMessage("Send the money to First Bank 0000014578 now.");
  assert.ok(result.findings.some(function f(x) { return x.id === "account_fails_bank_check"; }));
});

test("the verdict is never 'safe', and a clean message says it is not a guarantee", function neverSafe() {
  const result = ScamChecks.checkMessage("Bros I don reach house. See you on Sunday.");
  assert.equal(result.verdict, "no_red_flags_found");
  assert.match(result.verdictLabel, /not a guarantee/);
  assert.ok(!/\bsafe\b/i.test(JSON.stringify(Object.values(ScamChecks.VERDICTS))));
});

test("an OTP warning that says 'do not share' is not flagged as asking for a secret", function negation() {
  const result = ScamChecks.checkMessage("Your OTP is 482913. Do not share this code with anyone. Bank staff will never ask for it.");
  assert.ok(!result.findings.some(function f(x) { return x.id === "asks_for_secret" || x.id === "asks_for_code_sent"; }));
  assert.equal(result.verdict, "no_red_flags_found");
});

test("links: brand borrowing, misspelling, shorteners, official and government domains", function links() {
  const ids = function ids(url) { return ScamChecks.checkLink(url).findings.map(function f(x) { return x.id; }); };
  assert.ok(ids("http://gtbank-bvn-update[.]xyz/login").includes("uses_brand_name"));
  assert.ok(ids("zenithbnak.com/secure").includes("uses_brand_name"));
  assert.ok(ids("accesbankplc.com").includes("misspelled_name"));
  assert.ok(ids("bit.ly/abc").includes("shortened_link"));
  assert.ok(ids("http://192.168.10.5/login").includes("ip_address"));
  assert.ok(ids("xn--gtbnk-pta.com").includes("lookalike_letters"));
  assert.ok(ids("https://www.gtbank.com@evil.example/login").includes("at_sign_trick"));
  assert.deepEqual(ids("https://www.gtbank.com"), ["official_domain"]);
  assert.equal(ScamChecks.checkLink("https://jamb.gov.ng").verdict, "no_red_flags_found");
  assert.equal(ScamChecks.checkLink("https://www.gtbank.com").opened, false);
});

test("links come back defanged so nobody taps them by accident", function defanged() {
  const result = ScamChecks.checkMessage("Verify here: http://gtbank-bvn-update.xyz/login");
  assert.equal(result.links[0].link, "hxxp://gtbank-bvn-update[.]xyz/login");
  assert.ok(!JSON.stringify(result.summary).includes("gtbank-bvn-update.xyz"));
});

test("money multiplier works across languages and ignores price lists", function multiplier() {
  assert.ok(ScamChecks.multiplierQuote("Put N20k today, collect N60k next week."));
  assert.ok(ScamChecks.multiplierQuote("Saka ₦10,000 yau, za ka samu ₦50,000 cikin kwana bakwai."));
  assert.equal(ScamChecks.multiplierQuote("Price is N18,000, delivery to Yaba is N2,000."), null);
  assert.equal(ScamChecks.multiplierQuote("Refer a friend and get N500 when they fund it with N1,000."), null);
});

test("call-forwarding codes are high severity", function forwarding() {
  const result = ScamChecks.checkMessage("To restore your line dial **21*08100000004# now.");
  assert.equal(result.verdict, "likely_scam");
  assert.ok(result.whatToDo.some(function s(x) { return x.includes("##002#"); }));
});

test("results stay small enough for a tool result (64 KB)", function size() {
  const long = "Click http://gtbank-verify.xyz/a ".repeat(200);
  assert.ok(JSON.stringify(ScamChecks.checkMessage(long)).length < 64000);
});

test("fake job offers: fees to apply, free email, odd venue; a real invite is not flagged", function jobs() {
  const ids = function ids(text) { return ScamChecks.checkMessage(text).findings.map(function f(x) { return x.id; }); };
  assert.ok(ids("You have been shortlisted. Pay N7,500 for your interview form.").includes("job_pay_to_apply"));
  assert.ok(ids("Interview at Royal Guest House, opposite the filling station. Come with N5,000 for your ID card.").includes("job_pay_to_apply"));
  assert.ok(ids("We are hiring. Send your CV to hr.bigcompany@gmail.com").includes("job_free_email"));
  assert.equal(ScamChecks.checkMessage("Your interview is on Tuesday at 11am at our office. There is no fee at any stage.").verdict, "no_red_flags_found");
});

test("every check has Pidgin text, and dynamic titles keep their names", async function pidgin() {
  const { PIDGIN_IDS, pidginFinding } = await import("../js/pidgin.js");
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../js/checks.js", import.meta.url), "utf8");
  const linkIds = [...source.matchAll(/add\("([a-z_]+)"/g)].map(function id(m) { return m[1]; });
  for (const id of ScamChecks.TEXT_RULES.map(function r(x) { return x.id; }).concat(linkIds, ["unreadable_link", "account_fails_bank_check"])) {
    assert.ok(PIDGIN_IDS.includes(id), `No Pidgin text for ${id}.`);
  }
  const brand = ScamChecks.checkLink("gtbank-verify.xyz").findings.find(function f(x) { return x.id === "uses_brand_name"; });
  const [title, why] = pidginFinding(brand);
  assert.match(title, /GTBank/);
  assert.match(why, /gtbank\.com/);
});

test("1.3.0 rules leave look-alike genuine messages alone", function lookAlikes() {
  const fine = [
    "Dear Tunde, you are eligible for a loan of up to N200,000 on QuickCredit. Dial *901*11# to apply.",
    "We are hiring 2 cleaners for our office in Yaba. N5,000 per day. Call 08031234567.",
    "Your cashback of N300 has been credited to your wallet. Thank you for using our app.",
    "Dear Amaka, you have been shortlisted for the Graduate Trainee role. Your interview is on Monday at our Ikeja office.",
  ];
  for (const text of fine) {
    const r = ScamChecks.checkMessage(text);
    const ids = r.findings.map(function id(f) { return f.id; });
    for (const id of ["job_unasked_offer", "money_waiting_claim"]) assert.ok(!ids.includes(id), id + " fired on: " + text);
    assert.notEqual(r.verdict, "likely_scam", text);
  }
});

test("1.4.0 rules leave look-alike genuine messages alone", function lookAlikes() {
  const fine = [
    "Your PayPal payment of $20.00 to John was sent. If this wasn't you, visit paypal.com",
    "We couldn't deliver your parcel today. Reschedule at dhl.com or call our office.",
    "Congratulations! You won the office raffle. Collect your prize from HR on Friday.",
    "I'm working from home today, call me at 2pm.",
    "Debit Alert! Amt: NGN12,500.00 Desc: POS. If you did not authorize this transaction, call 0700 482 2658.",
    "Your Amazon order has shipped. Track it at https://www.amazon.com/gp/your-orders",
    "Your Apple ID was used to sign in on a new iPhone. If this was you, ignore this message.",
    "MTN: You have won 1GB in the Y'ello Bonanza! Check https://www.mtn.ng/promo to see the winners list.",
  ];
  for (const text of fine) {
    const r = ScamChecks.checkMessage(text);
    assert.equal(r.verdict, "no_red_flags_found", text + " -> " + r.findings.map(function id(f) { return f.id; }).join(","));
  }
});

test("well-known brands abroad: fake addresses flagged, real ones recognised", function brands() {
  assert.equal(ScamChecks.checkLink("https://appleid-support-verify.com").verdict, "likely_scam");
  assert.equal(ScamChecks.checkLink("usps-redelivery-help.com/track").verdict, "likely_scam");
  assert.equal(ScamChecks.checkLink("https://www.amazon.com/orders").verdict, "no_red_flags_found");
  assert.equal(ScamChecks.checkLink("https://www.mtn.ng/5g").verdict, "no_red_flags_found");
});

test("'No red flags found' never comes with a red flag", function consistent() {
  const texts = [
    "Your Uber is arriving in 3 minutes. Look for a white Toyota Corolla.",
    "Meeting in 10 minutes, see you soon.",
    "http://example.com/menu",
    "Your order will arrive in 2 hours.",
  ];
  for (const text of texts) {
    const r = ScamChecks.checkMessage(text);
    if (r.verdict === "no_red_flags_found") {
      assert.deepEqual(r.findings.filter(function red(f) { return f.severity !== "info"; }), [], text);
      for (const link of r.links) {
        if (link.verdict === "no_red_flags_found") {
          assert.deepEqual(link.findings.filter(function red(f) { return f.severity !== "info"; }), [], text);
        }
      }
    }
  }
  assert.equal(ScamChecks.checkMessage("Your Uber is arriving in 3 minutes.").findings.length, 0);
  assert.ok(ScamChecks.checkMessage("Your account will be blocked in 24 hours.").findings.some(function u(f) { return f.id === "urgency"; }));
});
