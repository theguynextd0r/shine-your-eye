// Payment Guard: a scam check before money moves, for any marketplace, job board or POS
// page. Before a visitor pays or applies, code runs Shine Your Eye's scam check on the
// other party's message and refuses a likely scam. An assistant can only propose a
// payment; this guard and the visitor decide.
//
// The check is Shine Your Eye's own code, fetched from its site and used only when its
// SHA-256 matches the digest you pinned. If it cannot load or does not match, every
// payment is refused (fail closed). No visitor data is sent: the check runs in the page.
//
// MIT licence. One file, no dependencies. Guide: tools/payment-guard/README.md
// (https://github.com/theguynextd0r/shine-your-eye/tree/main/tools/payment-guard).

/** Lowercase hex SHA-256 of some bytes. */
async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), function hex(b) { return b.toString(16).padStart(2, "0"); }).join("");
}

export class PaymentGuard {
  /**
   * :param pin: {url, sha256} of Shine Your Eye's checks.js, for example the SHINE_CHECKS
   *   object that tools/payment-guard/pin.mjs writes.
   */
  constructor(pin) {
    if (!pin || !pin.url || !/^[0-9a-f]{64}$/.test(pin.sha256 || "")) {
      throw new Error("PaymentGuard needs a pin: {url, sha256} of Shine Your Eye's checks.js.");
    }
    this.pin = pin;
    this.status = "loading";
    this.reason = "The scam check is still loading.";
    this.checks = null;
  }

  /**
   * Fetch Shine Your Eye's check code, verify it against the pin, and load it.
   *
   * :param fetchImpl: fetch, replaceable in tests.
   * :param importImpl: Loads module source text and returns the module, replaceable in tests.
   * :return: This guard, with status "ready" or "failed".
   */
  async load(fetchImpl = globalThis.fetch, importImpl = PaymentGuard.importSource) {
    try {
      const response = await fetchImpl(this.pin.url, { cache: "no-store", credentials: "omit" });
      if (!response.ok) {
        return this.fail(`Shine Your Eye's check code could not be fetched (HTTP ${response.status}).`);
      }
      const bytes = await response.arrayBuffer();
      const digest = await sha256Hex(bytes);
      if (digest !== this.pin.sha256) {
        return this.fail("Shine Your Eye's check code is not the version this site pinned, so it is not trusted yet.");
      }
      const module = await importImpl(new TextDecoder().decode(bytes));
      if (!module || typeof module.ScamChecks?.checkMessage !== "function") {
        return this.fail("Shine Your Eye's check code did not load as expected.");
      }
      this.checks = module.ScamChecks;
      this.status = "ready";
      this.reason = "";
    } catch (error) {
      this.fail(`Shine Your Eye's check code could not be loaded (${error && error.name}).`);
    }
    return this;
  }

  /** Mark the guard as failed: every payment is then refused. */
  fail(reason) {
    this.status = "failed";
    this.reason = reason;
    this.checks = null;
    return this;
  }

  /** Load verified module source text as a module, without fetching it again. */
  static async importSource(source) {
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    try {
      return await import(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Decide whether a payment or application for one listing may go ahead. Read-only.
   *
   * :param listing: A listing with kind, title, seller and sellerMessage.
   * :return: {ok: true, verdict, verdictLabel, warning?} or
   *   {ok: false, reason, field, verdict?, verdictLabel?, redFlags?}.
   */
  decide(listing) {
    if (!listing) {
      return { ok: false, reason: "There is no such listing on this page.", field: "listingId" };
    }
    return this.check(listing.sellerMessage, listing.kind === "job" ? "application" : "payment");
  }

  /**
   * Decide whether money may move after this message from the other party. Read-only.
   *
   * :param message: What the seller, employer or payee wrote.
   * :param doing: A word for the step being guarded, such as "payment", "application" or "transfer".
   * :return: {ok: true, verdict, verdictLabel, redFlags, warning?} or
   *   {ok: false, reason, field, verdict?, verdictLabel?, redFlags?}.
   */
  check(message, doing = "payment") {
    if (typeof message !== "string" || !message.trim()) {
      return { ok: false, reason: `Blocked: there is no message to check before this ${doing}.`, field: "message", verdict: "unchecked" };
    }
    if (this.status !== "ready") {
      return { ok: false, reason: `Blocked: the ${doing} guard could not run Shine Your Eye's check. ${this.reason} Nothing was paid or sent.`, field: "listingId", verdict: "unchecked" };
    }
    const result = this.checks.checkMessage(message);
    const redFlags = (result.findings || [])
      .filter(function red(f) { return f.severity !== "info"; })
      .map(function flag(f) { return { title: f.title, quote: f.quote }; });
    if (result.verdict === "likely_scam") {
      const titles = redFlags.slice(0, 3).map(function title(f) { return f.title.toLowerCase(); }).join("; ");
      return {
        ok: false,
        reason: `Blocked by the ${doing} guard: Shine Your Eye's check says LIKELY SCAM (${titles}). Nothing was paid or sent.`,
        field: "listingId",
        verdict: result.verdict,
        verdictLabel: result.verdictLabel,
        redFlags: redFlags,
      };
    }
    const decision = { ok: true, verdict: result.verdict, verdictLabel: result.verdictLabel, redFlags: redFlags };
    if (result.verdict === "suspicious") {
      decision.warning = "Shine Your Eye says BE CAREFUL. Check with the seller or employer in person before you go on.";
    }
    return decision;
  }
}
