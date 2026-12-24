# Shine Your Eye

**Shine your eye before you click, pay or reply.**

Shine Your Eye is a scam check for the messages Nigerians get every day: fake "BVN blocked" alerts, "I sent money to you by mistake", fake credit alerts, POS "reversals", 'put 20k, collect 60k' schemes, fake giveaways and fake job offers. You paste an SMS, a WhatsApp message, a job offer, a link or an account number. It shows the red flags, quotes the words that raised each one, and tells you what to do now, in English or Nigerian Pidgin.

It is built for Nigeria first and also catches common scams from abroad: fake parcel fees, "account locked" links to look-alike sites, prize and refund bait, "payment approved, call this number" and work-from-home job offers (see Results).

It is also an **open agentic website**. A small team of agents explains the result in plain English or Pidgin. Any other agentic website, such as a marketplace, a job board or a POS app, can call Shine Your Eye before its visitor pays. The call happens after the visitor agrees on a consent card, and the agents run in the visitor's browser.

- **Live site:** `https://shine-your-eye.theguynextdoor0210.workers.dev`
- **Network URL (for other sites):** `https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye`
- **Second-origin demo caller:** `https://oja-corner-demo.theguynextdoor0210.workers.dev` *(Oja Corner, a fictional classifieds site)*
- **Video (under 2 min):** *(YouTube link)*

![The check on a fake credit alert](docs/screenshots/check-fake-alert.png)

## For the judges

| Criterion | Evidence |
| --- | --- |
| **Technological implementation** | Conforms to the [Open Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md): HOCON network → resolved `shine_your_eye.network.json`, `agent-manifest.json`, `links.json`, the nsdeploy browser runtime, four registered site actions and an action bridge (table below). 22 Node tests, a keyless two-origin browser test (seller message and job post), and a proxy test. The verdict is decided by code (`site/js/checks.js`), so it is the same on the page, in the agents' tools and for other sites. |
| **Design** | The check works with no key and no network call, in under a millisecond. Every red flag quotes its evidence. The tool never says "safe", links come back defanged (`hxxp://…[.]xyz`), and every result has "What to do now" and "What this check cannot know" sections. It works on phones, and the results switch between English and Pidgin. |
| **Potential impact** | Bank-impersonation texts are a live problem in Nigeria: the [CBN warned the public about fake messages in its name in April 2026](https://economypost.ng/business/banking-and-finance/cbn-warns-nigerians-over-fake-messages-cybersecurity-threats/2026/04/22/), and [bank communicators warned about cloned bank websites in October 2026](https://pmnewsnigeria.com/2026/10/28/acamb-warns-bank-customers-as-fraudsters-deploy-fake-alerts-cloned-websites/). Because Shine Your Eye shares its checks through the spec, any Nigerian site can add a scam check before money moves with three lines in its network. [Oja Corner](caller-demo/) shows a classifieds site doing it for both a seller and a job post. |
| **Quality of the idea** | It improves a proven idea (scam checkers exist) in three ways. It can be called as a service by other agent sites. Code gives the verdict and the model only explains it. It runs local checks that general tools lack: the CBN NUBAN account check digit, look-alike domains for Nigerian banks, call-forwarding USSD codes, fake job offers (fees to apply, free-email recruiters, hotel interviews), and "pay small, collect big" amounts in English, Pidgin, Yoruba, Hausa and Igbo. |
| **Honesty** | Results include the first blind run and what it missed. The Limits section below says what is not done. |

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

Speed: median 0.06 ms and p95 0.2–1 ms per message on Node 22. In the browser the page shows the time it took.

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
npm test          # 22 site tests + proxy test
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
- **Oja Corner is a fictional demo**: two made-up items and two made-up job posts, no payments or applications.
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
| `caller-demo/` | Oja Corner, the second-origin caller |
| `proxy/` | Publisher-funded router (Cloudflare Worker) |
| `eval/` | Test sets, evidence script, frozen v1.0.0 rules, results |
| `tools/agentify/` | Build, serve and partner-check scripts from cognizant-ai-labs/agentic-web (Apache 2.0) |
| `tools/e2e/` | Keyless two-origin browser test |
| `docs/` | Plan, video script, X thread, Devpost text, screenshots |

## Credits and licenses

- Code: MIT (see `LICENSE`).
- Browser runtime (`site/runtime/`, `caller-demo/runtime/`) and `tools/agentify/`: from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) at commit `287d599` (23 Dec 2026, with its consent and link-policy security fixes), Apache 2.0, unchanged.
- NaijaScamBench v0 by the Xvimo team, [CC BY 4.0](https://huggingface.co/datasets/Eterniti/NaijaScamBench), used unchanged in `eval/data/`.
- The development-set messages are constructed from patterns described in the public sources listed in each row.
