// Registers Oja Corner's one action: read the listings and the page's facts.
import { App } from "./js/listings.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_listings",
      description: "Read the listings on this page, items for sale and job posts: id, kind (item or job), title, price or salary, seller or employer and their latest message, plus the page's facts, including the link to the Shine Your Eye scam-check site. Call it before answering about a listing, and again in each turn that needs it. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: function read() { return App.page.getState(); },
    });
  }
}

export const registerActions = SiteActions.registerActions;
