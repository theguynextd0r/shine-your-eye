// Registers Shine Your Eye's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// The checks themselves live in js/checks.js; this file only wraps them.
import { App } from "./js/app.js";

/** Bank ids the account check accepts, from the checks' own list. */
const BANK_IDS = App.checks.BANKS.map(function id(bank) { return bank.id; });

/**
 * Describes the site's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.checkMessageAction());
    actions.register(SiteActions.checkLinkAction());
    actions.register(SiteActions.checkAccountAction());
    actions.register(SiteActions.showCheckAction());
  }

  /** The message check: the site's verdict, findings with quotes, links, accounts. */
  static checkMessageAction() {
    return {
      name: "check_message",
      description: "Run Shine Your Eye's scam checks on a whole SMS or WhatsApp message and return the verdict (likely_scam, suspicious or no_red_flags_found), its label, a summary, each red flag with the quoted words and reason, each link and account number found, what to do now and what the check cannot know. The verdict is decided by this code; report it unchanged. Changes nothing and opens no link.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 1, maxLength: 6000, description: "The full message exactly as the visitor received it." },
        },
      },
      execute: function run(args) { return App.checks.checkMessage(args.text); },
    };
  }

  /** The link check, by how the link is written. */
  static checkLinkAction() {
    return {
      name: "check_link",
      description: "Check one link by how it is written, without opening it: borrowed bank or agency names, misspellings, shorteners, free hosts, cheap endings, raw IP addresses. Returns the owner domain, each finding and a verdict. Links come back defanged with [.]; show them that way.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["link"],
        properties: {
          link: { type: "string", minLength: 3, maxLength: 2000, description: "One link from the message, as written." },
        },
      },
      execute: function run(args) { return App.checks.checkLink(args.link); },
    };
  }

  /** The NUBAN check digit, against a named bank. */
  static checkAccountAction() {
    return {
      name: "check_account",
      description: "Check a 10-digit Nigerian account number against the CBN NUBAN check digit: which commercial banks it could belong to and, if a bank is given, whether it can belong to that bank. It cannot say who owns the account. Fintech numbers (OPay, PalmPay, Moniepoint, Kuda) are not covered.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["accountNumber"],
        properties: {
          accountNumber: { type: "string", minLength: 10, maxLength: 20, description: "The account number from the message." },
          bank: { type: "string", enum: BANK_IDS, description: "The bank the message says the account is with, if it names one." },
        },
      },
      execute: function run(args) { return App.checks.checkAccount(args.accountNumber, args.bank); },
    };
  }

  /** Show the evidence panel on the page for the visitor. */
  static showCheckAction() {
    return {
      name: "show_check_on_page",
      description: "Put the visitor's message in the page's check box and show the full evidence panel under it. Call it only when the visitor asks to check a message, in the same reply as your first delegation, with the same full text. It replaces only the page's check box and result panel, which the visitor can change again. Returns the verdict shown, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 1, maxLength: 6000, description: "The full message the visitor asked to check." },
        },
      },
      execute: function run(args) { return App.page.showCheck(args.text); },
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
