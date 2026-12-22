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

## 1. Video script (your own voice, screen only; target 1:50)

Record in five short clips with Clipchamp's screen recorder (screen + microphone), then join them and cut the waiting. Practise each line out loud first. Run the chat at most twice per clip: each run uses the free daily allowance.

| Clip | On screen | You say |
| --- | --- | --- |
| 1 (0:00–0:20) | Shine Your Eye. Choose the example "Fake credit alert from a 'buyer'", click **Check it**. The red LIKELY SCAM panel appears; scroll slowly through the red flags. | "A buyer sends me this credit alert and asks me to release the goods and send back the extra fifty thousand. I paste it into Shine Your Eye. Likely scam. It's the overpayment trick, and it shows me the exact words that gave it away, and what to do now." |
| 2 (0:20–0:35) | Scroll up to the top of the page (the title and the short description). | "I built Shine Your Eye in Lagos, because fake alerts, fake jobs and 'put twenty k, collect sixty k' messages reach almost everyone here. It works for the common scams from abroad too. The check runs in your browser and never opens a link." |
| 3 (0:35–0:58) | Scroll to "Ask the agent team". Type: `Abeg check this one: "Abeg no dull yourself o! Put N20k today, collect N60k next week. Slot don almost finish, DM admin sharp sharp."` → Send. Cut the wait. Show the answer. | "You can also ask the agent team, in English or Pidgin. Three agents work together on the Open Agentic Web: a Scam Desk, a Message Reader and a Link Inspector. But the verdict always comes from the code, the same checks as the button. The AI only explains it, and it never tells you a message is safe." |
| 4 (0:58–1:30) | Open Oja Corner (show its different address). Type in its chat: `Should I pay the seller of the used smartphone?` → Send. The card "Contact Shine Your Eye on your behalf?" appears; pause on it, click **Allow**. Cut the wait. Show the LIKELY SCAM answer. | "This is the part I care most about. Oja Corner is a different website. Before a buyer pays, its assistant asks Shine Your Eye. First it shows me exactly what it will send, and nothing about me. I allow it. Shine Your Eye's agents run right here in my browser, and the answer comes back: likely scam, a fee to release a phone from customs. Any marketplace or job board could do this." |
| 5 (1:30–1:50) | Back on Shine Your Eye, scroll to "Tested, with the misses shown" and its results table. | "I tested it honestly. On an independent benchmark, my first blind run caught fifty-nine percent of scams, with under one percent false alarms. On real texts from my own phone, it caught eleven of thirteen before I fixed anything. The misses are all in the readme. Shine your eye before you click, pay or reply." |

Before recording: open a new browser window with only the two sites, hide the bookmarks bar (Ctrl+Shift+B), zoom to 125%, turn on Do Not Disturb. Don't show other tabs, GitHub or Cloudflare pages, bank apps, logos, the AI settings screen, or the model name at the top of the chat up close. No music.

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
