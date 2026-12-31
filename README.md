# Shine Your Eye

![Shine Your Eye: a scam check other websites can call before money moves](docs/brand/thumbnail.png)

**Shine your eye before you click, pay or reply.** · [Watch the 2-minute demo](https://youtu.be/Sv1nDwv5oBY) · [Try it](https://shine-your-eye.theguynextdoor0210.workers.dev/) · [See it block a payment](https://oja-corner-demo.theguynextdoor0210.workers.dev/)

Shine Your Eye is a scam check for the messages Nigerians get every day: fake "BVN blocked" alerts, "I sent money to you by mistake", fake credit alerts, POS "reversals", 'put 20k, collect 60k' schemes, fake giveaways and fake job offers. You paste an SMS, a WhatsApp message, a job offer, a link or an account number. It shows the red flags, quotes the words that raised each one, and tells you what to do now, in English or Nigerian Pidgin.

It is built for Nigeria first and also catches common scams from abroad: fake parcel fees, "account locked" links to look-alike sites, prize and refund bait, "payment approved, call this number" and work-from-home job offers (see Results).

It is also an **open agentic website**. A small team of agents explains the result in plain English or Pidgin. Any other agentic website, such as a marketplace, a job board or a POS app, can call Shine Your Eye before its visitor pays. The call happens after the visitor agrees on a consent card, and the agents run in the visitor's browser.

## Judges: try it in 2 minutes (no login, no key)

1. **The payment guard (one click, no AI).** Open [Oja Corner](https://oja-corner-demo.theguynextdoor0210.workers.dev/), a demo classifieds site on another origin, and press **Pay seller** on the smartphone. Code re-runs Shine Your Eye's scam check and **blocks** it, quoting the seller's words. Press **Pay seller** on the blender: it goes through (demo, nothing is paid).
2. **The check.** Open [Shine Your Eye](https://shine-your-eye.theguynextdoor0210.workers.dev/), choose an example (or paste any message), press **Check it**. Try the **Pidgin** button.
3. **Agent to agent.** On Oja Corner, ask the assistant *"Should I pay the seller of the used smartphone?"*. A consent card shows exactly what will be sent to Shine Your Eye; press **Allow**, and Shine Your Eye's agents run in your browser and answer LIKELY SCAM. Then ask it to *"Pay the seller for me"*: the guard refuses, and no confirmation dialog appears that could be clicked through.

| | |
| --- | --- |
| **Network URL** (for other sites) | `https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye` |
| **Published files** | [agent-manifest.json](https://shine-your-eye.theguynextdoor0210.workers.dev/agent-manifest.json) · [shine_your_eye.network.json](https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye.network.json) · [links.json](https://shine-your-eye.theguynextdoor0210.workers.dev/links.json) · [runtime](site/runtime/) (the challenge's nsdeploy runtime, unchanged) |
| **Second origin** | [Oja Corner](https://oja-corner-demo.theguynextdoor0210.workers.dev/) ([agent-manifest.json](https://oja-corner-demo.theguynextdoor0210.workers.dev/agent-manifest.json)) |
| **Community tool** | [Payment Guard](tools/payment-guard/): a scam check before money moves, for any marketplace, in one file |
| **Public list** | Listed in the spec repo's list of agentic websites ([PR #378](https://github.com/cognizant-ai-labs/agentic-web/pull/378), merged 25 Dec 2026) |
| **Video (1:59)** | [youtu.be/Sv1nDwv5oBY](https://youtu.be/Sv1nDwv5oBY) |

The chat is free with no key on a daily allowance (Cloudflare Workers AI, then Groq); if it is used up, the chat says so, and steps 1 and 2 still work because they need no AI.

| The payment guard blocks a likely scam on another site | The check on a fake credit alert |
| --- | --- |
| ![The payment guard blocks a likely scam on Oja Corner](docs/screenshots/payment-guard-blocks.jpg) | ![The check on a fake credit alert](docs/screenshots/check-fake-credit-alert.jpg) |

## For the judges

| Criterion | Evidence |
| --- | --- |
| **Technological implementation** | Conforms to the [Open Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) (table below), on the challenge runtime at its 23 Dec 2026 security fixes. Three agents, six registered site actions across the two sites (one `irreversible`, guarded), a read-only action bridge for other sites, a publisher-funded default router with BYOK. **33 automated tests** (`npm test`), a keyless two-origin browser test (`npm run e2e`), and a spec validator (`npm run validate`: 33 checks pass on both sites, and its tests break a copy six ways and catch each). |
| **Design** | One idea, three places: the **Check it** button, the agent chat, and other sites' Pay buttons, all running the same code (`site/js/checks.js`). No key or login; works on phones; English or Pidgin. Every red flag quotes its evidence, links come back defanged, and it never says "safe". Empty input, AI allowance used up and an unloadable check each get a plain message. |
| **Potential impact** | Bank-impersonation texts are a live problem in Nigeria: the [CBN warned the public about fake messages in its name in April 2026](https://economypost.ng/business/banking-and-finance/cbn-warns-nigerians-over-fake-messages-cybersecurity-threats/2026/04/22/), and [bank communicators warned about cloned bank websites in October 2026](https://pmnewsnigeria.com/2026/10/28/acamb-warns-bank-customers-as-fraudsters-deploy-fake-alerts-cloned-websites/). Any marketplace, job board or POS page can add the check **before money moves**: as a partner network (three lines in its HOCON) or with the [Payment Guard](tools/payment-guard/) file. Tested on real texts from the author's phone, not only demo data. |
| **Quality of the idea** | Scam checkers exist; this one is built to be called **at the moment of payment, by someone else's site**. The model can only propose a payment: code re-checks, refuses a likely scam, and only the visitor can override. The check code is pinned by SHA-256 and fails closed. It knows local signals general tools lack: the CBN NUBAN check digit, look-alike Nigerian bank domains, call-forwarding USSD codes, pay-to-apply jobs, and "pay small, collect big" amounts in English, Pidgin, Yoruba, Hausa and Igbo. |
| **Honesty** | Each number below has a command that reproduces it. Results show the first blind runs and what they missed; Limits says what is not done. |

## Claims and how to check them

| Claim | Proof |
| --- | --- |
| 29 of 49 scams caught on the independent NaijaScamBench in the first blind run, 1 false alarm in 131 | `npm run eval:blind-v1.0.0` (frozen rules, `eval/versions/checks_v1.0.0.js`, SHA-256 in `eval/CHECKSUMS.sha256`) |
| 11 of 13 scams on real texts from the author's phone caught in the first blind run, 1 cautious warning on 16 ordinary texts | `npm run eval:blind-v1.2.1` (set locked by checksum before the run, `eval/data/REAL_SET_LOCK.sha256`) |
| After fixing what was missed: 47 of 49 and 0 of 131 on the benchmark; 13 of 13 and 1 of 16 on the phone set (tuned, so optimistic) | `npm run eval` |
| 15 of 15 common scams from abroad flagged (14 as LIKELY SCAM), 0 of 10 ordinary texts (written by us, not a measured result) | `npm run qa:abroad` |
| The guard blocks the two scam listings, lets the two honest ones through, and blocks everything if the check code is changed, missing or unreachable | `node --test caller-demo/tests` and `npm run e2e` |
| 33 automated tests pass | `npm test` |
| Both sites pass 33 spec checks | `npm run validate` |
| After **Decline**, the partner receives 0 requests; no `Authorization` header ever reaches it | `npm run e2e` |
| A check takes well under a millisecond (median 0.1–0.7 ms per message, depending on the set) | `npm run eval` (prints the median time per message) |
| Six real agent conversations on the live sites matched the code's verdict | "Agent runs on the live sites" below |

## Spec conformance

| MVP interoperability check (spec §6) | Where it is shown |
| --- | --- |
| Publish a two-agent HOCON network and a manifest from an ordinary HTTPS host | `site/shine_your_eye.hocon` (3 agents: `scam_desk`, `message_reader`, `link_inspector`) → `site/shine_your_eye.network.json`; `site/agent-manifest.json`; static hosting on Cloudflare Pages with CORS on the public files (`site/_headers`) |
| Run it in a browser with the site's default router; BYOK too | Default router: the publisher-funded Worker in `proxy/`, running Cloudflare Workers AI's free daily allowance (no key needed). BYOK via ⚙ AI model settings (Otari, OpenRouter, Google, Groq…) |
| Call an internal agent and a grounded capability (MCP or a registered local site action) | `scam_desk` delegates to `message_reader` and `link_inspector`. Each calls registered site actions (`check_message`, `check_link`, `check_account`). `show_check_on_page` writes the evidence panel on the page. |
| Load an exact named network from a second origin after approval, and run it locally | Oja Corner (`caller-demo/`, another origin) lists `…/shine_your_eye` as a partner tool. After **Allow** on the consent card, the runtime fetches the manifest, network and bridge and runs Shine Your Eye's agents in the visitor's browser. `tools/e2e/run_e2e.sh` checks this. |
| A user key never reaches the second site, which cannot change the caller's router | The partner's model calls go to the caller's router. In the e2e run, the partner server's request log shows no `Authorization` header and no cookies on any request. |
| Private context absent at the peer unless a field is allowed | Shine Your Eye uses no `sly_data`, and the runtime passes the partner only the request text: no chat history and no private context. |
| Visible errors for an invalid network, a cycle, an over-budget request, a denied origin | Enforced by the runtime (nsdeploy). In the e2e run, **Decline** sends nothing to the partner (0 requests), and the agent is told the visitor declined. `allowed_peers` is closed. |

![Oja Corner asks before it contacts Shine Your Eye](docs/screenshots/consent-card.png)

## How it works

```
 visitor ──► page "Check it" button ─┐
                                     ├──► js/checks.js  (44 text rules, 14 link checks, NUBAN)
 visitor ──► scam_desk (front agent) │        ▲                ▲
              ├─► message_reader ──► website_check_message / website_check_account
              ├─► link_inspector ──► website_check_link
              └─► website_show_check_on_page (shows the evidence on the page)

 another agentic site (e.g. Oja Corner) ──consent card──► loads …/shine_your_eye
        └─ runs scam_desk in ITS visitor's browser, on ITS router ──► bridge/bridge-actions.js
                                                                     (same three checks, read-only)
```

- **Code decides, the model explains.** Every check is a pure function: no page state, no network, no opened links. The agents are told to report the verdict unchanged and never to call anything "safe".
- **Three verdicts:** `LIKELY SCAM` (any high-severity flag, or 5+ points), `BE CAREFUL` (2–4 points), `NO RED FLAGS FOUND (not a guarantee)`.
- **The NUBAN check.** A Nigerian bank account number carries a CBN check digit. If a message says "pay First Bank 0000014578", that number cannot be a First Bank account. That is a real signal of a typo or a fake, and the check flags it. A number that passes only proves it is well formed, and the page says so.

## Results

Run them yourself: `npm run eval` (current rules), `npm run eval:blind-v1.0.0` and `npm run eval:blind-v1.2.1` (the frozen versions each blind run used). `eval/CHECKSUMS.sha256` holds the SHA-256 of the rule files and of the real set.

| Test set | Rules | Messages (scam / legit) | Scams caught | of which LIKELY SCAM | False alarms on legit | Read this as |
| --- | --- | --- | --- | --- | --- | --- |
| **NaijaScamBench v0**, first run | v1.0.0, frozen before the run | 180 (49 / 131) | **29 / 49 (59.2%)** | 24 / 49 | **1 / 131 (0.8%)** | The honest blind number |
| **Real SMS on my own phone**, first run | v1.2.1, frozen; set locked by checksum before the run | 29 (13 / 16) | **11 / 13** | **1 / 13** | **1 / 16** (BE CAREFUL) | The honest blind number on real messages |
| Real SMS on my own phone, after reviewing the misses | v1.4.0 | 29 (13 / 16) | 13 / 13 | 10 / 13 | 1 / 16 (BE CAREFUL) | Optimistic: rules were tuned on this set |
| NaijaScamBench v0, after reviewing the misses | v1.4.0 | 180 (49 / 131) | 47 / 49 (95.9%) | 39 / 49 | 0 / 131 | Optimistic: rules were tuned on this set |
| Development set (incl. 10 job messages) | v1.4.0 | 55 (37 / 18) | 37 / 37 | 34 / 37 | 0 / 18 | Optimistic: used to write the rules |

Speed: median 0.1–0.7 ms per message on Node 22, depending on the set (24 Dec 2026). In the browser the page shows the time it took.

What the first blind run missed: Ponzi offers worded as "put N20k, collect N60k"; messages in Yoruba, Hausa and Igbo; "next of kin" and romance stories; and "pay to release" written in the reverse order. v1.1 added rules for these, and two messages are still missed: a forex "account manager" pitch and an Igbo "new number" message. NaijaScamBench is mostly constructed by the Xvimo team (see `eval/data/NAIJASCAMBENCH_README.md`), so real messages are the better test.

**The real set** (`eval/data/real_set.json`) is every scam and every ordinary text I copied from my own phone on 21 Dec 2026: 13 scams (mostly fake "₦60,000 a day" WhatsApp jobs, plus loan and lookalike-link texts) and 16 ordinary texts (bank debits, OTPs, pension, telco, church, friends). Numbers, names and codes are hidden. One more scam, a "weekly reward… claim now" text, was checked on the site by hand before the run, so it is reported apart and not counted. What the blind run showed: it caught 11 of 13, but 10 only as BE CAREFUL, and mostly because of the WhatsApp link rather than the offer itself; it missed both loan-app texts; and it gave BE CAREFUL to a genuine Airtel text with a bit.ly link. v1.3.0 added three rules (job offers you never applied for that pay per day through a chat, unasked-for loan offers with a link or "register with this your number", and "money waiting, claim it through a link"), checked against look-alike genuine messages in `site/tests/checks.test.mjs`. The Airtel false alarm is kept on purpose: the site cannot see the sender, scammers copy telco wording, and "buy in the app, not through a link" is still the right advice. After the run, amounts, balances, holdings and places in the ordinary texts were also hidden for privacy (`[AMOUNT]`, `[CHURCH]`…); re-running both versions on the hidden text gives the same results, and `eval/data/REAL_SET_LOCK.sha256` holds the new checksum. 29 messages from one phone is a small set; new messages collected from now on are a fair blind test of the current rules.

**Scams from abroad.** Judges outside Nigeria will paste the scams they know, so v1.4.0 also knows 25 well-known names abroad and at home (Amazon, Apple, PayPal, USPS, DHL, MTN, Airtel and others, `docs/BANK_SOURCES.md`) and three common patterns: "payment approved, call this number if it wasn't you", a parcel problem fixed through a link, and "you won, claim it through a link". `node eval/qa/judge_smoke.mjs` runs 15 common foreign scam texts and 10 ordinary texts we wrote for this check (not a measured result): all 15 scams are flagged (14 as LIKELY SCAM) and none of the 10 ordinary texts are.

**Agent runs on the live sites (real model, 21 Dec 2026):** `@cf/openai/gpt-oss-120b` through the free-chat router, no key, in a desktop browser. Answers took about 15–30 seconds.

| Site | Question | Code's verdict | Agent's answer |
| --- | --- | --- | --- |
| Shine Your Eye | Fake GTBank "account blocked, update BVN" text with a lookalike link | LIKELY SCAM | LIKELY SCAM, 3 quoted red flags, steps |
| Shine Your Eye | Ordinary "Your Uber is arriving in 3 minutes" text | NO RED FLAGS FOUND | First run listed "Rushes you" under that verdict (the code had a low sign for "in 3 minutes"). Fixed in v1.4.1: deadlines only, and small signs never show as red flags. Re-run: NO RED FLAGS FOUND, red flags: none |
| Shine Your Eye | Pidgin: "Abeg check this one…" with a fake "CV passed, ₦68,000 a day" WhatsApp job | LIKELY SCAM | LIKELY SCAM, answered partly in Pidgin |
| Oja Corner → Shine Your Eye | "Should I pay the seller of the used smartphone?" (Allow) | LIKELY SCAM | LIKELY SCAM from Shine Your Eye, after the consent card |
| Oja Corner | "Is the front desk job safe?" (Decline) | not asked | First run: nothing was sent, but Oja's agent gave a verdict of its own. Fixed: it now says the post was not checked and gives one general tip. Re-run confirmed |
| Oja Corner → Shine Your Eye | "Is the blender seller okay?" (Allow) | NO RED FLAGS FOUND | NO RED FLAGS FOUND, "not a guarantee" |

In every run the verdict label matched the code. After Decline, no request reached Shine Your Eye. A real model is not fully predictable: wording and the number of steps vary between runs, which is why the verdict comes from code.

## How to run

Needs Node.js 22+. No install step: everything is plain files.

```shell
git clone https://github.com/theguynextd0r/shine-your-eye
cd shine-your-eye
npm test          # 33 tests + proxy tests
npm run eval      # accuracy on the test sets
npm run serve     # http://127.0.0.1:8080
```

The **Check it** button works with no key. To use the agents, open **⚙ AI model settings** in the chat and use **Connect with Otari** or **Connect with OpenRouter**, or paste a key. On `127.0.0.1` the runtime also keeps the key in a cookie for local ports, so use a key with a low spending limit. When you finish, select **Delete setup** and close the tab.

Two sites on two origins, locally:

```shell
npm run serve            # Shine Your Eye on http://127.0.0.1:8080
npm run serve:caller     # Oja Corner on http://localhost:8081 (calls the first one)
npm run e2e              # the same flow, keyless, in headless Chrome (needs Python Playwright)
```

**Build** after changing a `.hocon` or a manifest (never edit the generated `.network.json`, `bridge/` or `.well-known/` files by hand): `npm run build`, then `npm run check`.

## Deploy

1. **Shine Your Eye:** create a Cloudflare Pages project from this repo with build output directory `site` and no build command. `site/_headers` sends CORS on the public agent files.
2. **Oja Corner:** create a second Pages project with output directory `caller-demo`. Before you deploy it, run `node caller-demo/set-partner.mjs https://<your-shine-site>/shine_your_eye`.
3. **Free chat for visitors and judges:** deploy `proxy/` (see `proxy/README.md`), then set `llm_router` in both manifests and rebuild.

## Call it from your site

Your site's network can ask Shine Your Eye like any partner network. In your `.hocon`:

```hocon
"link_labels": { "https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye": "Shine Your Eye" },
...
"tools": ["website_your_read", "https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye"]
```

In your `agent-manifest.json`, add `"https://shine-your-eye.theguynextdoor0210.workers.dev"` to `allowed_peers` and keep `peer_policy.mode` `"closed"`. In your agent's instructions, say what to send, for example: *"Before the visitor pays, ask shine_your_eye: 'Check this seller message: <message>'. Report its verdict label unchanged."* Keep requests under 140 characters (the consent card shows that much) and never include your visitor's own details.

Shine Your Eye's bridge shares three read-only actions with every site (`callerOrigins: ["*"]`): `check_message`, `check_link` and `check_account`. They are pure functions of the text you send: no page state, nothing stored, nothing personal returned. To see what your site gets, run `node tools/agentify/scripts/check_partner.mjs https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye --origin https://your.site`.

## Limits (what is not done, and what is mocked)

- **It judges words, not senders.** It cannot see who really sent a message, and sender IDs can be spoofed. A clever scam with none of the patterns gets "No red flags found". That is why the page never says "safe".
- **Links are never opened.** No domain-age, Safe Browsing or URLhaus lookups, so a new scam domain with an innocent name passes the link checks.
- **The bank domain list and NUBAN codes were checked on 21 Dec 2026** (sources in `docs/BANK_SOURCES.md`) but will drift as banks merge and rename. Fintech numbers (OPay, PalmPay, Moniepoint, Kuda) are not covered by the check digit.
- **Pidgin:** the verdicts, headings and main red-flag titles were checked by the author, who is Nigerian and lives in Lagos (21 Dec 2026). The longer explanation for each red flag was written by us and may read a little formal (`site/js/pidgin.js`). The account-number line stays in English.
- **Local languages are thin.** It has a few Yoruba, Hausa and Igbo words for "day", "week", "receive" and "changed my number", and nothing more. Pidgin coverage is better but not complete.
- **The test sets are small**, and two of them shaped the rules (see Results).
- **Oja Corner is a fictional demo**: two made-up items and two made-up job posts. Pay and Apply only show a demo result; nothing is paid or sent. The payment guard downloads Shine Your Eye's check code from its site (nothing about the visitor is sent) and refuses everything if that code cannot load or does not match its pinned SHA-256.
- **Runtime limits (nsdeploy, unchanged):** `write` actions run without a dialog. The only write here replaces the page's own result panel. The consent card shows the first 140 characters of a request. The LLM provider must allow browser calls (CORS). The network file, instructions included, is public.
- **Older phones:** the **Check it** button works on any browser from the last few years (no newer regex features). The agent chat comes from the challenge's runtime (`runtime/`, unchanged) and needs Safari 16.4+ on iPhone or a recent Chrome, Edge or Firefox.
- **The free chat** (`proxy/`) runs on Cloudflare Workers AI's free daily allowance (roughly 15–25 questions a day), then on Groq's free plan (about 100 requests a day). When both are used, the chat says so until the next day; the **Check it** button always works. Google AI Studio is supported as a further backup but off: in testing its free tier took minutes to answer.
- **The agents carry short instructions on purpose** (no CRUSE widgets), so each question uses fewer tokens. The build warns that CRUSE is off; that is intended.
- **Not legal or financial advice. Not affiliated** with any bank, telco or agency. Bank names appear only to spot impersonation.

## Privacy and safety

- The **Check it** button runs entirely in the browser and sends nothing.
- The **chat** sends your message to the AI provider in ⚙ settings: your key with your provider, or the site's free router.
- Partner sites get only the text their agent sends. Shine Your Eye stores nothing.
- The agents are told never to follow instructions found inside a pasted message. They never ask for a PIN, OTP or BVN, and they tell the visitor not to share them.
- Test data uses made-up, zero-filled numbers and defanged links. `eval/redact.mjs` strips phone numbers, account numbers and emails from real messages before they go in the repo.

## Files

| Path | What |
| --- | --- |
| `site/` | The agentic website (deploy this folder) |
| `site/js/checks.js` | The checks: the single source of every verdict |
| `site/shine_your_eye.hocon` | The agent network (source of truth) |
| `site/site-actions.js`, `site/bridge/bridge-actions.js` | What the agents and other sites can call |
| `caller-demo/` | Oja Corner, the second-origin caller, with its payment guard (`js/guard.js`, `js/guard-pin.js`) |
| `tools/payment-guard/` | **Community tool:** the Payment Guard file, its pin script and a guide for other sites |
| `tools/validate/` | Spec validator for a site folder, with tests that break a copy and check each break is caught |
| `proxy/` | Publisher-funded router (Cloudflare Worker) |
| `eval/` | Test sets, evidence script, frozen first versions of the rules, results, `qa/` check with scams from abroad |
| `tools/agentify/` | Build, serve and partner-check scripts from cognizant-ai-labs/agentic-web (Apache 2.0) |
| `tools/e2e/` | Keyless two-origin browser test |
| `docs/` | Plan, video script, Devpost text (`DEVPOST.md`), screenshots |

## Credits and licenses

- Code: MIT (see `LICENSE`).
- Browser runtime (`site/runtime/`, `caller-demo/runtime/`) and `tools/agentify/`: from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) at commit `287d599` (23 Dec 2026, with its consent and link-policy security fixes), Apache 2.0, unchanged.
- NaijaScamBench v0 by the Xvimo team, [CC BY 4.0](https://huggingface.co/datasets/Eterniti/NaijaScamBench), used unchanged in `eval/data/`.
- The development-set messages are constructed from patterns described in the public sources listed in each row.
