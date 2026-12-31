// Registers Oja Corner's actions: read the listings, and pay or apply through the payment guard.
import { App, LISTINGS } from "./js/listings.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_listings",
      description: "Read the listings on this page, items for sale and job posts: id, kind (item or job), title, price or salary, seller or employer and their latest message, plus the page's facts, including the link to the Shine Your Eye scam-check site. Call it before answering about a listing, and again in each turn that needs it. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: function read() { return App.page.getState(); },
    });
    actions.register({
      name: "pay_or_apply",
      description: "Start paying a seller or applying for a job, for one listing. Call it only when the visitor tells you to pay or apply now, never for a question such as 'is it safe to pay?', and call website_get_listings first in the same turn. The page's payment guard re-runs Shine Your Eye's scam check on that listing's message and refuses a likely scam: then tell the visitor the guard's reason and red flags, and never retry or look for another way to pay. Only the visitor can override a block, with the page's own button. Demo: nothing is paid or sent.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          listingId: { type: "string", enum: LISTINGS.map(function id(l) { return l.id; }), description: "The listing's id from website_get_listings." },
        },
        required: ["listingId"],
        additionalProperties: false,
      },
      execute: function pay(args) { return App.page.payOrApply(args.listingId); },
    });
  }
}

export const registerActions = SiteActions.registerActions;
