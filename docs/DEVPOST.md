# Devpost submission text (final)

Paste each part into the matching Devpost field. The long text goes in **About the project**.

---

**Project name:** Shine Your Eye

**Tagline (Elevator pitch):** A scam check that other websites can call before money moves. Shine your eye before you click, pay or reply.

**Video:** https://youtu.be/Sv1nDwv5oBY

**Try it out links:**
- https://shine-your-eye.theguynextdoor0210.workers.dev/
- https://oja-corner-demo.theguynextdoor0210.workers.dev/
- https://github.com/theguynextd0r/shine-your-eye

**Built with:** javascript, html, css, hocon, neuro-san, nsdeploy, open-agentic-web, cloudflare-workers, cloudflare-workers-ai, groq, node.js, playwright

---

## About the project

### Inspiration

I live in Lagos. Almost everyone here gets messages like these: a fake credit alert from a "buyer", "I sent money to your account by mistake", "your BVN will be blocked", or a WhatsApp job that pays ₦60,000 a day if you first pay a small fee. In April 2026 the Central Bank of Nigeria warned the public about fake messages in its name, and in October bank communicators warned about cloned bank websites.

Scam checkers exist, but each one is an island. The place where the money actually moves, a marketplace, a job board or a POS page, can't ask them anything at that moment. The Open Agentic Web spec changes that: a site can publish its agents so that other sites can run them, with the visitor's consent. So I built a scam check that other sites can call **before** their visitor pays.

### What it does

- **The check.** Paste an SMS, a WhatsApp message, a job offer, a link or an account number. You get a verdict (LIKELY SCAM, BE CAREFUL, or NO RED FLAGS FOUND; it never says "safe"), every red flag with the exact words that raised it, and what to do now, in English or Nigerian Pidgin. It runs in the browser, needs no key or login, and never opens a link.
- **The agents.** Three agents (Scam Desk, Message Reader, Link Inspector) explain the result in plain English or Pidgin. **Code decides, the model explains:** the verdict always comes from the same code the button uses.
- **Other sites can call it.** Oja Corner, a demo classifieds site on a second origin, asks Shine Your Eye before a buyer pays or a job seeker applies. A consent card shows exactly what will be sent. After **Allow**, Shine Your Eye's agents run in the buyer's browser, on the caller's model router.
- **The payment guard.** Oja Corner's Pay and Apply buttons re-run the check in code. A likely scam is blocked with the seller's own words quoted. If the assistant is told "pay the seller for me", it is refused and no dialog opens that could be clicked through. Only the visitor can override, on the page.
- **Local knowledge.** The CBN NUBAN check digit against the bank a message names, look-alike Nigerian bank domains, call-forwarding USSD codes, pay-to-apply jobs, and "pay small, collect big" in English, Pidgin, Yoruba, Hausa and Igbo. It also catches common scams from abroad: parcel fees, "account locked" links, prize bait and "payment approved, call this number".

### How it uses the spec

- **Published files:** a HOCON network (`shine_your_eye.hocon`) built to `shine_your_eye.network.json`, plus `agent-manifest.json` and `links.json`, all served with CORS from an ordinary HTTPS host. It runs on the challenge's nsdeploy browser runtime, unchanged, at the 23 Dec 2026 security fixes.
- **Grounded capabilities:** six registered site actions across the two sites. On Shine Your Eye, three are read-only checks and one writes the result panel on the page. On Oja Corner, one lists the posts and one (`pay_or_apply`) is `irreversible`, so it is guarded with a confirm dialog that the code withholds when the check says LIKELY SCAM.
- **Cross-origin calls:** a read-only bridge shares the three checks with any site (`callerOrigins: ["*"]`). Oja Corner lists Shine Your Eye's exact network URL as a partner tool, with `peer_policy` closed and Shine Your Eye in `allowed_peers`.
- **Consent and privacy:** the consent card comes before any partner call. After **Decline**, the partner receives 0 requests. The visitor's key never reaches the partner, and no private context is passed.
- **Default router plus BYOK:** a publisher-funded router means visitors and judges need no key; anyone can bring their own key in ⚙ settings.

### How we built it

- One pure-JavaScript module (`checks.js`: 44 text rules, 14 link checks and the NUBAN check) is used by the page, the agents' tools, the bridge and the payment guard. One source of truth, so the AI can't disagree with the button.
- The agents get a trimmed version of the result, which keeps each question small and cheap.
- The payment guard downloads Shine Your Eye's `checks.js` and runs it only if its SHA-256 matches a pinned value. If the file is changed, missing or unreachable, every payment stays blocked (it fails closed).
- The free chat is a Cloudflare Worker that uses Workers AI's free allowance, with Groq as a backup, and waits and retries when it is told to slow down.
- Hosted on Cloudflare Workers, deployed from GitHub.

### How we measured it

Every number has a command in the repo that reproduces it.

- **Independent benchmark (NaijaScamBench), first blind run** with the rules frozen before the run: 29 of 49 scams caught (59%), 1 false alarm in 131 ordinary messages (0.8%).
- **Real texts from my own phone, first blind run** with the set locked by checksum before the run: 11 of 13 scams caught, 1 cautious warning on 16 ordinary texts.
- After fixing what was missed: 47 of 49 and 0 of 131 on the benchmark, and 13 of 13 and 1 of 16 on my phone set. These are tuned numbers, so they are optimistic, and the README says so.
- **Scams from abroad:** 15 of 15 flagged and 0 of 10 ordinary texts, on texts we wrote for this check (not a measured result).
- **Speed:** a check takes well under a millisecond (median 0.1–0.7 ms).
- **Tests:** 33 automated tests, a spec validator (33 checks pass on both sites, and it catches six deliberate breaks), and a keyless two-origin browser test that checks the consent card, Decline, the payment guard and that no key reaches the partner.

### Challenges

- **Being honest about accuracy.** It is easy to tune rules until a test set scores 100%. I froze the rules and locked the real set by checksum before each first run, and I report those blind numbers next to the tuned ones.
- **Stopping the model from deciding.** Early on the agent added its own red flags (it called "Your Uber is arriving in 3 minutes" rushed) and gave its own verdict after the visitor declined. The fix was to give the model only the code's red flags and to tell it to report the verdict unchanged.
- **Making a payment safe when an AI can press the button.** The assistant can only propose a payment. The code re-checks it, and when the check says LIKELY SCAM, no confirm dialog appears at all.
- **Keeping it free for judges.** The free model allowance runs out, so the router falls back to a second provider and waits when it is rate-limited, and the Check it button works with no AI at all.

### What we learned

- "Code decides, the model explains" makes agents testable: the verdict is the same every run, even when the wording isn't.
- The spec's consent card and router inheritance make a cross-site call safe by default: the partner never sees the visitor's key or chat.
- Real messages beat made-up ones. My own phone showed fake "₦60,000 a day" jobs and loan bait that the benchmark barely had.

### Limitations

- It judges words, not senders. It can't see who really sent a message, so a clever scam with none of the patterns gets "No red flags found", which is why it never says "safe".
- Links are never opened, so a brand-new scam domain with an innocent name can pass.
- The test sets are small, and two of them shaped the rules.
- Yoruba, Hausa and Igbo coverage is thin; Pidgin is better but not complete.
- The free chat has a daily allowance. When it runs out the chat says so, and the Check it button and the payment guard keep working.
- Oja Corner is a fictional demo: nothing is paid or sent.

### What's next

- Collect more real messages from volunteers and re-test blind.
- Native-speaker review of the Yoruba, Hausa and Igbo checks.
- An optional link-reputation lookup.
- Offer the Payment Guard to Nigerian marketplaces, job boards and POS apps.

### Community tool

**Payment Guard** (`tools/payment-guard/`, MIT) lets any marketplace, job board or POS page run Shine Your Eye's scam check before money moves, with one file. It downloads the check code, verifies it against a pinned SHA-256, and fails closed. It comes with a pin script and a short guide. The repo also includes an offline spec validator (`npm run validate`) that any agentic website can run on its own folder. Both sites are now in the spec repo's public list of agentic websites (cognizant-ai-labs/agentic-web PR #378, merged by the maintainers on 25 Dec 2026).

---

**Built during the submission period:** new project, started 20 Dec 2026. No code from earlier projects.
