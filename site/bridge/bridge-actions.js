// The actions Shine Your Eye shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin.
//
// The three checks are pure functions over the text the partner's agent sends. They read
// no page, keep nothing and return only the check result, so they are shared with every
// site ("*").
import { ScamChecks } from "../js/checks.js";

/** Bank ids the account check accepts. */
const BANK_IDS = ScamChecks.BANKS.map(function id(bank) { return bank.id; });

/**
 * Shares the read-only checks with any agent site that runs this network.
 */
class BridgeActions {
  /** Every site on the web: these reads return only the check of the text they are given. */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register({
      name: "check_message",
      description: "Run Shine Your Eye's scam checks on a whole message. Returns the verdict label, a summary, red flags with quoted words, good-to-know notes, links, account numbers, steps (whatToDo) and limits (cannotKnow). The code decides the verdict; report it unchanged. Opens no link.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 1, maxLength: 6000, description: "The full message to check." },
        },
      },
      execute: function run(args) { return ScamChecks.forAgents(ScamChecks.checkMessage(args.text)); },
    });
    actions.register({
      name: "check_link",
      description: "Check one link by how it is written, without opening it. Returns its verdict label and red flags. Links come back defanged with [.]; show them that way.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["link"],
        properties: {
          link: { type: "string", minLength: 3, maxLength: 2000, description: "One link, as written." },
        },
      },
      execute: function run(args) { return ScamChecks.forAgents(ScamChecks.checkLink(args.link)); },
    });
    actions.register({
      name: "check_account",
      description: "Check a 10-digit Nigerian account number against the CBN NUBAN check digit: which commercial banks it could belong to, and whether it fits the bank named. It cannot say who owns the account. Fintech numbers are not covered.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["accountNumber"],
        properties: {
          accountNumber: { type: "string", minLength: 10, maxLength: 20, description: "The account number." },
          bank: { type: "string", enum: BANK_IDS, description: "The bank the account is said to be with, if named." },
        },
      },
      execute: function run(args) { return ScamChecks.forAgents(ScamChecks.checkAccount(args.accountNumber, args.bank)); },
    });
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
