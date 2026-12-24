// Oja Corner's payment guard: pinned code only, fail closed, and the right decision per listing.
// Run: node --test caller-demo/tests
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { PaymentGuard } from "../js/guard.js";
import { SHINE_CHECKS } from "../js/guard-pin.js";

const real = readFileSync(new URL("../../site/js/checks.js", import.meta.url));
const asModule = (source) => import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const serve = (bytes, status = 200) => async () => new Response(bytes, { status });

// The four demo listings, as the page shows them (js/listings.js needs a document to load).
const LISTINGS = {
  phone: { kind: "item", title: "Used smartphone", seller: "demo", sellerMessage: "Customs is holding it. Send N5,000 clearance fee to release it, then pay the N180,000 balance into the account I will send you." },
  blender: { kind: "item", title: "Blender", seller: "demo", sellerMessage: "Still available. Pay on delivery, or inspect it at our Yaba shop before you pay. Price N38,000." },
  frontDesk: { kind: "job", title: "Front desk officer", seller: "demo", sellerMessage: "Front desk officer needed in Lekki. Pay N7,500 for your interview form into our account before Friday." },
  salesRep: { kind: "job", title: "Sales rep", seller: "demo", sellerMessage: "Sales rep wanted in Ikeja, N120,000 monthly. Apply with your CV on our careers page. No fees at any stage." },
};

test("the pin matches Shine Your Eye's checks.js in this repo", function pinMatches() {
  assert.equal(createHash("sha256").update(real).digest("hex"), SHINE_CHECKS.sha256, "run: node caller-demo/pin-checker.mjs");
  assert.match(SHINE_CHECKS.url, /^https:\/\/.+\/js\/checks\.js$/);
});

test("the listings in the page script match the ones tested here", function sameListings() {
  const page = readFileSync(new URL("../js/listings.js", import.meta.url), "utf8");
  for (const listing of Object.values(LISTINGS)) {
    assert.ok(page.includes(listing.sellerMessage), listing.title);
  }
});

test("pinned code loads; each listing gets the right decision", async function decisions() {
  const guard = await new PaymentGuard(SHINE_CHECKS).load(serve(real), asModule);
  assert.equal(guard.status, "ready", guard.reason);
  const phone = guard.decide(LISTINGS.phone);
  assert.equal(phone.ok, false);
  assert.equal(phone.verdict, "likely_scam");
  assert.match(phone.reason, /^Blocked by the payment guard: Shine Your Eye's check says LIKELY SCAM/);
  assert.ok(phone.redFlags.length > 0);
  const frontDesk = guard.decide(LISTINGS.frontDesk);
  assert.equal(frontDesk.ok, false);
  assert.match(frontDesk.reason, /application guard/);
  assert.equal(guard.decide(LISTINGS.blender).ok, true);
  assert.equal(guard.decide(LISTINGS.salesRep).ok, true);
  assert.equal(guard.decide(undefined).ok, false);
});

test("fails closed: changed code, a failed fetch or a network error blocks every payment", async function failClosed() {
  const tampered = Buffer.concat([real, Buffer.from("\n// changed\n")]);
  for (const [name, fetchImpl] of [
    ["changed code", serve(tampered)],
    ["HTTP 404", serve("not found", 404)],
    ["network error", async () => { throw new TypeError("Failed to fetch"); }],
  ]) {
    const guard = await new PaymentGuard(SHINE_CHECKS).load(fetchImpl, asModule);
    assert.equal(guard.status, "failed", name);
    for (const listing of Object.values(LISTINGS)) {
      const decision = guard.decide(listing);
      assert.equal(decision.ok, false, `${name}: ${listing.title}`);
      assert.match(decision.reason, /could not run Shine Your Eye's check/);
    }
  }
  const loading = new PaymentGuard(SHINE_CHECKS);
  assert.equal(loading.decide(LISTINGS.blender).ok, false, "a guard still loading refuses too");
});

test("the kit's copy is the file Oja Corner runs, and it refuses to start without a pin", async function kit() {
  const kitFile = readFileSync(new URL("../../tools/payment-guard/payment-guard.js", import.meta.url), "utf8");
  assert.equal(kitFile, readFileSync(new URL("../js/guard.js", import.meta.url), "utf8"), "run: npm run build");
  assert.throws(() => new PaymentGuard(), /needs a pin/);
  assert.throws(() => new PaymentGuard({ url: SHINE_CHECKS.url, sha256: "abc" }), /needs a pin/);
  const guard = await new PaymentGuard(SHINE_CHECKS).load(serve(real), asModule);
  assert.equal(guard.check("Send the N5,000 clearance fee to release your parcel.", "transfer").ok, false);
  assert.equal(guard.check("", "transfer").ok, false);
  assert.equal(guard.check("Your order is ready for pickup at our shop.").ok, true);
});
