// Oja Corner (demo) page script. A fictional marketplace: items for sale and job posts, each
// with the seller's or employer's latest message. One page object, App.page, for the page's
// buttons and the assistant. Paying or applying goes through the payment guard (guard.js).
import { PaymentGuard } from "./guard.js";
import { SHINE_CHECKS } from "./guard-pin.js";

/** Demo listings: items for sale and job posts. Fictional sellers and employers; numbers are made up. */
export const LISTINGS = [
  {
    id: "phone-128",
    kind: "item",
    title: "Used smartphone, 128 GB, with charger",
    price: "N180,000",
    seller: "Gadget Plug Lekki (demo seller)",
    sellerMessage: "Customs is holding it. Send N5,000 clearance fee to release it, then pay the N180,000 balance into the account I will send you.",
  },
  {
    id: "blender-2l",
    kind: "item",
    title: "2-litre kitchen blender, barely used",
    price: "N38,000",
    seller: "Mama Tolu Home Things (demo seller)",
    sellerMessage: "Still available. Pay on delivery, or inspect it at our Yaba shop before you pay. Price N38,000.",
  },
  {
    id: "job-front-desk",
    kind: "job",
    title: "Front desk officer, Lekki",
    price: "Salary not stated",
    seller: "Bright Star Services (demo employer)",
    sellerMessage: "Front desk officer needed in Lekki. Pay N7,500 for your interview form into our account before Friday.",
  },
  {
    id: "job-sales-rep",
    kind: "job",
    title: "Sales representative, Ikeja",
    price: "N120,000 monthly",
    seller: "Eko Home Supplies (demo employer)",
    sellerMessage: "Sales rep wanted in Ikeja, N120,000 monthly. Apply with your CV on our careers page. No fees at any stage.",
  },
];

/**
 * The marketplace page: renders the listings and answers the assistant's read.
 */
export class OjaCornerPage {
  constructor(doc) {
    this.doc = doc;
  }

  /** Draw the listing cards, each with its Pay or Apply button and a result area. */
  start() {
    this.guard = new PaymentGuard(SHINE_CHECKS);
    this.results = {};
    const items = this.doc.getElementById("listings");
    const jobs = this.doc.getElementById("jobs");
    if (!items || !jobs) {
      return this;
    }
    for (const listing of LISTINGS) {
      const list = listing.kind === "job" ? jobs : items;
      const card = this.doc.createElement("article");
      card.className = "listing";
      const title = this.doc.createElement("h3");
      title.textContent = `${listing.title}, ${listing.price}`;
      const seller = this.doc.createElement("p");
      seller.className = "seller";
      seller.textContent = `${listing.kind === "job" ? "Employer" : "Seller"}: ${listing.seller}`;
      const message = this.doc.createElement("blockquote");
      message.textContent = listing.sellerMessage;
      const button = this.doc.createElement("button");
      button.type = "button";
      button.className = "pay-button";
      button.textContent = listing.kind === "job" ? "Apply" : "Pay seller";
      button.addEventListener("click", this.payOrApply.bind(this, listing.id));
      const result = this.doc.createElement("div");
      result.className = "guard-result";
      result.id = `guard-${listing.id}`;
      result.setAttribute("aria-live", "polite");
      card.append(title, seller, message, button, result);
      list.append(card);
    }
    this.guard.load().then(this.showGuardStatus.bind(this));
    return this;
  }

  /** Say on the page whether the guard is ready. */
  showGuardStatus() {
    const status = this.doc.getElementById("guard-status");
    if (status) {
      status.textContent = this.guard.status === "ready"
        ? "Payment guard ready: Shine Your Eye's check code is loaded and matches the pinned version."
        : `Payment guard off, so every payment is blocked: ${this.guard.reason}`;
      status.dataset.state = this.guard.status;
    }
  }

  /**
   * Check, without changing anything, whether paying or applying for a listing may go ahead.
   *
   * :param listingId: The listing's id.
   * :return: The guard's decision, with the listing's title, seller and price.
   */
  checkPayment(listingId) {
    const listing = LISTINGS.find(function byId(l) { return l.id === listingId; });
    const decision = this.guard.decide(listing);
    if (listing) {
      Object.assign(decision, { title: listing.title, to: listing.seller, amount: listing.price, kind: listing.kind });
    }
    return decision;
  }

  /**
   * Pay a seller or apply for a job: a demo, so nothing is paid or sent. The guard runs
   * first; a refusal changes nothing and is shown on the listing's card.
   *
   * :param listingId: The listing's id.
   * :return: {ok: true, receipt} or the guard's refusal {ok: false, reason, field, ...}.
   */
  payOrApply(listingId) {
    const decision = this.checkPayment(listingId);
    if (!decision.ok) {
      this.results[listingId] = { blocked: true, reason: decision.reason, redFlags: decision.redFlags || [] };
      this.renderResult(listingId);
      return decision;
    }
    const receipt = {
      listingId: listingId,
      action: decision.kind === "job" ? "application started" : "payment started",
      demo: true,
      note: "Demo only: nothing was paid or sent.",
      scamCheck: decision.verdictLabel,
    };
    this.results[listingId] = { blocked: false, receipt: receipt, warning: decision.warning || "" };
    this.renderResult(listingId);
    return { ok: true, receipt: receipt, warning: decision.warning || undefined };
  }

  /**
   * The visitor's own choice to go on after a block. Only the page's button calls this;
   * the assistant has no action for it.
   */
  overrideBlock(listingId) {
    this.results[listingId] = { blocked: false, overridden: true, receipt: { listingId: listingId, demo: true, note: "You chose to go on despite the warning. Demo only: nothing was paid or sent." } };
    this.renderResult(listingId);
  }

  /** Show the latest guard result under a listing. */
  renderResult(listingId) {
    const box = this.doc.getElementById(`guard-${listingId}`);
    const result = this.results[listingId];
    if (!box || !result) {
      return;
    }
    box.replaceChildren();
    box.dataset.state = result.blocked ? "blocked" : "ok";
    const head = this.doc.createElement("p");
    head.className = "guard-head";
    if (result.blocked) {
      head.textContent = result.reason;
      box.append(head);
      if (result.redFlags.length) {
        const list = this.doc.createElement("ul");
        for (const flag of result.redFlags.slice(0, 4)) {
          const item = this.doc.createElement("li");
          item.textContent = flag.quote ? `${flag.title}: "${flag.quote}"` : flag.title;
          list.append(item);
        }
        box.append(list);
      }
      const override = this.doc.createElement("button");
      override.type = "button";
      override.className = "override-button";
      override.textContent = "I have checked in person. Go on anyway (demo)";
      override.addEventListener("click", this.overrideBlock.bind(this, listingId));
      box.append(override);
      return;
    }
    head.textContent = result.overridden
      ? result.receipt.note
      : `${result.receipt.action === "application started" ? "Application" : "Payment"} started (demo: nothing was paid or sent). Shine Your Eye: ${result.receipt.scamCheck}.`;
    box.append(head);
    if (result.warning) {
      const warn = this.doc.createElement("p");
      warn.textContent = result.warning;
      box.append(warn);
    }
  }

  /** The listings and the page's facts, with the link to the scam-check site. */
  getState() {
    const link = this.doc.getElementById("shine-link");
    return {
      listings: LISTINGS.map(function copy(l) { return { ...l }; }),
      lastResults: JSON.parse(JSON.stringify(this.results || {})),
      pageFacts: {
        note: "Oja Corner is a demo marketplace. Pay and Apply start a demo only: nothing is paid or sent.",
        paymentGuard: { status: this.guard ? this.guard.status : "loading", checkCode: this.guard ? this.guard.pin.url : null },
        scamCheckSite: link ? { name: "Shine Your Eye", href: link.href } : null,
      },
    };
  }
}

/** Holds the one page object. */
export class App {
  static page = new OjaCornerPage(globalThis.document).start();
}
