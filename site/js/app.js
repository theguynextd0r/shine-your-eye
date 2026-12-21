// Shine Your Eye page script. One page object, App.page, used by the page's own buttons and
// by the assistant's actions (site-actions.js), so both follow the same rules.
import { ScamChecks } from "./checks.js";
import { PIDGIN_UI, pidginFinding, pidginLine, pidginSummary } from "./pidgin.js";

/** Examples for the "Try an example" list. Constructed, defanged, with made-up numbers. */
const EXAMPLES = [
  { label: "Fake 'BVN blocked' alert with a link", text: "Your account will be blocked within 24 hours. Click here to verify your BVN: http://gtbank-bvn-update[.]xyz/login" },
  { label: "'I sent money by mistake'", text: "Good evening, I mistakenly transferred N50,000 to your account instead of my brother's. Please kindly send it back to 0000000000 First Bank, I beg you in God's name." },
  { label: "Fake credit alert from a 'buyer'", text: "Acct:0000014579 Amt:NGN250,000.00 CR Desc:TRF FROM CHINEDU Avail Bal:NGN251,300.50. Customer, kindly release the goods and send back the excess N50,000." },
  { label: "Pidgin giveaway", text: "Congrats you don win 1 million naira for the Christmas giveaway! Click wa[.]me/2348100000003 to claim your reward before e expire today." },
  { label: "'Put 20k, collect 60k'", text: "Abeg no dull yourself o! Put N20k today, collect N60k next week. Plenty people don cash out. Slot don almost finish, DM admin sharp sharp." },
  { label: "Fake job offer", text: "Congratulations, you have been shortlisted for the position of Customer Service Officer. Pay N7,500 for your interview form to 0000000000 Access Bank before Friday." },
  { label: "A real OTP message", text: "Your OTP is 482913. It expires in 5 minutes. Do not share this code with anyone. Bank staff will never ask for it." },
];

/**
 * The page: the check form, its result panel, and the read-only checks.
 */
export class ShineYourEyePage {
  constructor(doc) {
    this.doc = doc;
    this.lastCheck = null;
    this.version = 0;
    this.lang = "en";
  }

  /** Wire the page's own form and example list. */
  start() {
    const form = this.doc.getElementById("check-form");
    const examples = this.doc.getElementById("check-examples");
    if (!form) {
      return this;
    }
    const networkUrl = this.doc.getElementById("network-url");
    if (networkUrl) {
      networkUrl.textContent = new URL("shine_your_eye", this.doc.baseURI).href;
    }
    for (const [index, example] of EXAMPLES.entries()) {
      const option = this.doc.createElement("option");
      option.value = String(index);
      option.textContent = example.label;
      examples.append(option);
    }
    examples.addEventListener("change", this.onExample.bind(this));
    for (const button of [this.doc.getElementById("lang-en"), this.doc.getElementById("lang-pcm")]) {
      button?.addEventListener("click", this.onLanguage.bind(this));
    }
    form.addEventListener("submit", this.onSubmit.bind(this));
    return this;
  }

  /** The page's own "Check it" button. */
  onSubmit(event) {
    event.preventDefault();
    const input = this.doc.getElementById("check-text");
    const result = this.showCheck(input.value);
    if (!result.ok) {
      input.setCustomValidity(result.reason);
      input.reportValidity();
      // Do not leave an earlier verdict on screen next to an empty box.
      const panel = this.doc.getElementById("check-result");
      if (panel) {
        panel.replaceChildren();
        const note = this.doc.createElement("p");
        note.className = "check-note";
        note.textContent = this.lang === "pcm" ? "Abeg paste the message, link or account number first, make we check am." : result.reason;
        panel.append(note);
        panel.hidden = false;
        panel.removeAttribute("data-verdict");
      }
      this.lastCheck = null;
      return;
    }
    input.setCustomValidity("");
    this.doc.getElementById("check-result").focus();
  }

  /** The English / Pidgin switch: show the last result again in that language. */
  onLanguage(event) {
    this.setLanguage(event.currentTarget.dataset.lang);
  }

  /**
   * Show results in English ("en") or Nigerian Pidgin ("pcm"). The checks are the same.
   *
   * :param lang: "en" or "pcm".
   */
  setLanguage(lang) {
    this.lang = lang === "pcm" ? "pcm" : "en";
    for (const id of ["lang-en", "lang-pcm"]) {
      const button = this.doc.getElementById(id);
      if (button) {
        button.setAttribute("aria-pressed", String(button.dataset.lang === this.lang));
      }
    }
    if (this.lastCheck) {
      this.render(this.lastCheck.result);
    }
  }

  /** Put the chosen example in the box and check it. */
  onExample(event) {
    const example = EXAMPLES[Number(event.target.value)];
    if (!example) {
      return;
    }
    this.doc.getElementById("check-text").value = example.text;
    this.showCheck(example.text);
    event.target.value = "";
  }

  /**
   * Check a message and show the evidence on the page. Used by the page's button and by
   * the assistant's website_show_check_on_page action.
   *
   * :param text: The message.
   * :return: {ok, verdict, verdictLabel, summary, version} or {ok: false, reason, field}.
   */
  showCheck(text) {
    const value = String(text ?? "");
    if (!value.trim()) {
      return { ok: false, reason: "Paste the message, link or account number to check.", field: "text" };
    }
    if (value.length > 6000) {
      return { ok: false, reason: "That is longer than 6,000 characters. Paste just the message.", field: "text" };
    }
    const result = ScamChecks.checkMessage(value);
    this.version += 1;
    this.lastCheck = { text: value, result: result };
    const input = this.doc.getElementById("check-text");
    if (input && input.value !== value) {
      input.value = value;
    }
    this.render(result);
    return { ok: true, shownOnPage: true, verdict: result.verdict, verdictLabel: result.verdictLabel, summary: result.summary, version: this.version };
  }

  /** The current state: what the page's result panel shows, and the page's facts. */
  getState() {
    return {
      version: this.version,
      resultPanel: this.lastCheck ? { verdictLabel: this.lastCheck.result.verdictLabel, summary: this.lastCheck.result.summary } : null,
      pageFacts: {
        page: this.doc.URL || "",
        privacy: this.doc.getElementById("privacy-note")?.textContent.trim() || "",
      },
    };
  }

  /** Draw the result panel with DOM nodes only (no HTML strings). */
  render(result) {
    const panel = this.doc.getElementById("check-result");
    if (!panel) {
      return;
    }
    panel.replaceChildren();
    panel.dataset.verdict = result.verdict;
    panel.hidden = false;
    const el = this.element.bind(this);
    const pcm = this.lang === "pcm";
    const line = function line(text) { return pcm ? pidginLine(text) : text; };
    panel.lang = pcm ? "pcm" : "en";
    const badge = el("p", "verdict-badge", pcm ? PIDGIN_UI.verdicts[result.verdict] : result.verdictLabel);
    const summary = el("p", "verdict-summary", pcm ? pidginSummary(result) : result.summary);
    panel.append(badge, summary);
    const flags = result.findings.filter(function real(f) { return f.severity !== "info"; });
    const notes = result.findings.filter(function info(f) { return f.severity === "info"; });
    if (flags.length) {
      panel.append(el("h3", null, pcm ? PIDGIN_UI.redFlags : "Red flags in the message"));
      const list = el("ul", "findings");
      for (const finding of flags) {
        list.append(this.findingItem(finding));
      }
      panel.append(list);
    }
    if (result.links.length) {
      panel.append(el("h3", null, pcm ? PIDGIN_UI.links : "Links (never opened)"));
      const list = el("ul", "findings");
      for (const link of result.links) {
        const item = el("li", `sev-${link.verdict}`);
        item.append(el("strong", null, `${link.link}: ${pcm ? PIDGIN_UI.verdicts[link.verdict] : link.verdictLabel}`));
        const inner = el("ul", null);
        for (const finding of link.findings) {
          inner.append(this.findingItem(finding));
        }
        item.append(inner);
        list.append(item);
      }
      panel.append(list);
    }
    if (result.accounts.length) {
      panel.append(el("h3", null, pcm ? PIDGIN_UI.accounts : "Account numbers"));
      const list = el("ul", "findings");
      for (const account of result.accounts) {
        const fit = account.matchesClaimedBank === true ? `passes ${account.claimedBank}'s check digit` : account.matchesClaimedBank === false ? `cannot be a ${account.claimedBank} account` : `could be: ${account.couldBeCommercialBanks?.join(", ") || "no commercial bank"}`;
        list.append(el("li", null, `${account.number}: ${fit}. ${account.notes ? account.notes[0] : account.note || ""}`));
      }
      panel.append(list);
    }
    if (notes.length) {
      panel.append(el("h3", null, pcm ? PIDGIN_UI.goodToKnow : "Good to know"));
      const list = el("ul", "findings");
      for (const note of notes) {
        list.append(this.findingItem(note));
      }
      panel.append(list);
    }
    panel.append(el("h3", null, pcm ? PIDGIN_UI.whatToDo : "What to do now"));
    const todo = el("ol", "todo");
    for (const step of result.whatToDo) {
      todo.append(el("li", null, line(step)));
    }
    panel.append(todo);
    panel.append(el("h3", null, pcm ? PIDGIN_UI.cannotKnow : "What this check cannot know"));
    const unknown = el("ul", "unknowns");
    for (const text of result.cannotKnow) {
      unknown.append(el("li", null, line(text)));
    }
    panel.append(unknown);
    panel.append(el("p", "meta", pcm ? `${result.checker}. ${PIDGIN_UI.meta(result.ms)}` : `${result.checker}, ${result.ms} ms in your browser. Nothing was sent anywhere.`));
  }

  /** One finding as a list item: title, quote, reason. */
  findingItem(finding) {
    const [title, why] = this.lang === "pcm" ? pidginFinding(finding) : [finding.title, finding.why];
    const item = this.element("li", `sev-${finding.severity}`);
    item.append(this.element("strong", null, title));
    if (finding.quote) {
      item.append(this.element("q", null, finding.quote));
    }
    item.append(this.element("span", "why", why));
    return item;
  }

  /** Make an element with an optional class and text. */
  element(tag, className, text) {
    const node = this.doc.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }
}

/**
 * Holds the one page object for the page and the actions module.
 */
export class App {
  static page = new ShineYourEyePage(globalThis.document).start();

  /** The read-only checks, shared with the actions and the bridge. */
  static checks = ScamChecks;
}
