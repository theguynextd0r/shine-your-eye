# Submission kit

Replace everything in *(brackets)* with your own facts. Don't claim anything you haven't done or seen.

---

## 0. Video rules from the Official Rules (check each before uploading)

- Under **two minutes** (judges need not watch past 2:00). Aim for 1:50.
- Shows the project **running in a web browser**.
- **You explain it yourself**: the rules say the video "should include the Entrant explaining the Project". Your own recorded voice over the screen does that; your face is not required. No AI or text-to-speech voice.
- Uploaded to **YouTube, public**, link in the submission form.
- **No third-party trademarks or copyrighted material** without permission: no bank, telco or brand names or logos on screen (the Oja listings and the credit-alert example are free of them; don't show the BVN, 'mistake transfer' or job examples, account-number results, the AI settings screen or other sites), no music, no news clips or logos.
- Spoken words: say "a bank" or "the central bank", not a bank's name.

## 1. Video script (read it in your own voice; target 1:50)

About 250 spoken words. Practise with the site open. If you run long, cut the lines marked *[cut if long]*.

| Time | On screen | You say |
| --- | --- | --- |
| 0:00–0:12 | Live site. Paste the fake credit alert example ("kindly release the goods and send back the excess"), click **Check it**. The red LIKELY SCAM panel appears. | "A 'buyer' sends me this credit alert and asks me to release the goods and send back the excess. Shine Your Eye says: likely scam. It's the overpayment trick, and it shows the exact words." |
| 0:12–0:24 | The "What to do now" list (voice only). | "I'm *(name)*, a security builder in Lagos. In April, Nigeria's central bank warned the public about fake messages sent in its name. *(If true: a short real story of someone you know.)* Fake alerts, 'mistake transfers', 'put 20k, collect 60k': everybody's family WhatsApp has seen them." |
| 0:24–0:50 | Chat. Paste the Pidgin giveaway message. The agents panel shows Scam Desk → Message Reader → Link Inspector. Pidgin answer. | "You can also ask the agent team, in English or Pidgin. It's one Open Agentic Web network: the Scam Desk hands off to a Message Reader and a Link Inspector. But the verdict always comes from code, the same checks as the button. The AI explains; it never decides, and it never calls anything safe." |
| 0:50–1:22 | Switch to **Oja Corner** (show the different address). Ask "Is it safe to pay the seller of the smartphone?" The consent card appears; click **Allow**. The verdict comes back. | "This is the part I care most about. Oja Corner is a different website. Before a buyer pays, its agent asks Shine Your Eye. The spec's consent card shows exactly what will be sent. I allow it, and Shine Your Eye's agents run right here, in my browser, on this site's model: the partner never gets a key. The verdict: likely scam. A fee to 'release' the phone, and an account number that fails the bank's check digit." |
| 1:22–1:42 | README Results table. | "I tested it honestly. On the independent NaijaScamBench, my first blind run caught 59% of scams with under one percent false alarms. After fixing what it missed, 96%, but that's tuned, so I tested again on *(N)* real messages from my own phone: *(X)* caught, *(Y)* false alarms." |
| 1:42–1:55 | The "For other agentic websites" section (voice only). | "It's open source. Any Nigerian site can add a scam check before money moves with three lines. Shine your eye before you click, pay or reply." |

Recording tips: 1080p screen capture at 125% browser zoom. Hide bookmarks and other tabs. Use a phone mic close to your mouth in a quiet room. No music. Don't show bank logos or a bank app.

---

## 2. Devpost text

**Name:** Shine Your Eye

**Tagline:** The scam check other sites can call before money moves: fake alerts, fake transfers and fake jobs. Shine your eye before you click, pay or reply.

**Inspiration**
In Nigeria, a fake credit alert, a "mistake transfer" or a "your BVN will be blocked" text costs real people real money. In April 2026 the CBN warned the public about fake messages in its name, and in October bank communicators warned about cloned bank websites. Scam checkers exist, but each is an island: the marketplace, POS app or WhatsApp-commerce page where money actually moves can't ask them anything. The Open Agentic Web spec fixes that: a site can publish its agents so other sites can run them, with the visitor's consent.

**What it does**
- Paste an SMS, a WhatsApp message, a job offer, a link or an account number. Results in English or Nigerian Pidgin. You get a verdict (LIKELY SCAM, BE CAREFUL, or NO RED FLAGS FOUND, never "safe"), each red flag with the words that raised it, what to do now, and what the check cannot know. It runs in the browser, needs no key and never opens a link.
- A three-agent network (Scam Desk, Message Reader, Link Inspector) explains the result in plain English or Pidgin. The verdict always comes from code; the model only explains it.
- Other agentic sites can call it. Oja Corner, a demo classifieds site on another origin, asks Shine Your Eye before a buyer pays a seller or a job seeker applies. A consent card comes first, and the partner's agents run in the buyer's browser on the buyer's router.
- Local checks: the CBN NUBAN account check digit against the bank a message names, look-alike domains for Nigerian banks, call-forwarding USSD codes, and "pay small, collect big" amounts in English, Pidgin, Yoruba, Hausa and Igbo.

**How we built it**
- Built on the spec's reference toolchain: a Neuro SAN HOCON network built to `shine_your_eye.network.json`, `agent-manifest.json`, `links.json` and the nsdeploy browser runtime.
- Four registered site actions: three read-only checks and one page write. A bridge shares the three checks with every site (`callerOrigins: ["*"]`).
- The checks are one pure-JS module used by the page, the agents and partner sites alike.
- Default inference: hosted Otari, or a publisher-funded Cloudflare Worker so visitors need no key. BYOK through the runtime's settings.
- Evidence: 20 Node tests; a keyless two-origin browser test with a scripted model, which shows the consent card, 0 partner requests after Decline and no Authorization header ever reaching the partner; and an evaluation script over three test sets.

**Challenges**
*(Your own: e.g. keeping requests under the 140-character consent card, the NUBAN algorithm, tuning without fooling ourselves.)* We froze the rules before the first run on an independent benchmark and report that blind number (59% caught, 0.8% false alarms) next to the tuned one (96%, 0%).

**Accomplishments**
- A spec-conforming site that another site can call. The keyless end-to-end test checks this.
- Honest numbers, with the frozen rule file and its SHA-256 in the repo.

**What we learned**
- Splitting "code decides, model explains" makes agents trustworthy and testable.
- Consent and router inheritance in the spec make cross-site calls safe by default.

**What's next**
- More real messages from volunteers, native-speaker review of the Yoruba, Hausa and Igbo checks, an optional link-reputation lookup through MCP, and partnerships with Nigerian marketplaces.

**Built with:** JavaScript, HTML, CSS, Neuro SAN HOCON, nsdeploy browser runtime, Open Agentic Web spec, Otari, Cloudflare Pages, Cloudflare Workers, Node.js, Playwright

**Updates during the submission period:** New project, started Dec 20, 2026. No code from earlier projects.

**Try it:** site *(URL)*, demo caller *(URL)*, repo *(URL)*, network URL *(URL)/shine_your_eye*

**Otari** (only if you used it): account email *(your email)*.
Feedback: *(Write the real problem you hit.)* If you used hosted Otari as the default router, here is a true, checkable point from the docs: some models fail when a request has no `max_tokens`, and browser runtimes don't send one. A per-key default `max_tokens`, or an error message that names the fix, would help static sites. Only use this if you actually ran into it or it shaped your choice of model.

---

## 3. X thread

1/ Every Nigerian family WhatsApp has seen it: a fake credit alert, "I sent money to your account by mistake", "your BVN will be blocked in 24 hours". I built Shine Your Eye, a scam check that other websites can call before money moves. 🧵 *(video link)*

2/ Paste the SMS, WhatsApp message, link or account number. You get LIKELY SCAM / BE CAREFUL / NO RED FLAGS FOUND, the exact words that raised each flag, and what to do now. It never says "safe" and never opens the link. *(screenshot: fake alert)*

3/ Three AI agents explain it in English or Pidgin, but the verdict comes from code: the same checks run on the page, in the agents' tools and for other sites. The AI explains; it doesn't decide.

4/ The fun part: it's an open agentic website, built on the Open Agentic Web spec. A marketplace's agent can ask Shine Your Eye before a buyer pays. After a consent card, Shine Your Eye's agents run in the buyer's browser. The partner never sees a key. *(screenshot: consent card)*

5/ Local checks that general tools don't have: the CBN NUBAN account check digit, look-alike Nigerian bank domains, call-forwarding USSD codes, and "put 20k, collect 60k" in English, Pidgin, Yoruba, Hausa and Igbo.

6/ Honest numbers: on the independent NaijaScamBench, the first blind run caught 59% of scams with 0.8% false alarms. After fixing the misses, 96%, but that's tuned, so I re-tested on *(N)* real messages: *(X)*.

7/ Open source (MIT). Three lines and your site gets a scam check. Built for the #OpenAgenticWeb Challenge on @devpost with @Cognizant *(check the exact handles of the organisers, including Cognizant AI Lab and Mozilla, before posting)*. Shine your eye before you click, pay or reply. *(repo link)*
