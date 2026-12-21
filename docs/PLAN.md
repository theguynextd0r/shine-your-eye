# Shine Your Eye: plan to January 10

Deadline: **Mon Jan 11, 2027, 8:00 AM PST = 5:00 PM WAT.** Target: submit **Sat Jan 10, by noon WAT**.
Judging runs Jan 11 to Jan 18. The site, the free router and the video must stay up and unchanged until then.

## What "conforming" means (MVP Profile 0.3 in the repo today)

**Public files** (CORS-readable by any origin):
- `agent-manifest.json`: `networks[]`, each with `name`, `front_man` and `hocon` (the path to the resolved network JSON), plus `llm_router` (default router), `allowed_peers` and `peer_policy` (closed), and optionally `actions`, `linking`, `theme` and `brand`.
- The resolved network, `<name>.network.json`: Neuro SAN HOCON data model as JSON, with no includes and no substitutions. It needs a name and description, a front agent, agents with `function` (a JSON Schema for their inputs), `instructions`, `tools`, and `allow` rules for private context.
- `links.json`: symbolic peer names mapped to network URLs.

**Runtime** (the nsdeploy runtime, which we copy unchanged):
- Validates before any model call. Runs the agent loop with streaming, tool calls and delegation.
- Uses MCP or registered site actions as grounded tools.
- Enforces limits on depth, calls, partners and time.
- Fails closed, and reports a timed-out write as "unknown".

**Site to site:**
- A network URL is `<site base>/<network name>`. The caller fetches `<base>/agent-manifest.json`, needs an exact name match, fetches and validates the network, and runs it in the caller's browser on the caller's router.
- There is a consent card before each new origin. The peer never gets the visitor's key or private context.

**Inference:** a site default router (it may be publisher-funded, with no key) and optional BYOK. Keys stay in the browser and go only to the chosen router.

**Proof expected (§6):** a two-agent network; a run on the default router; an internal agent plus a grounded capability; a named network loaded from a second origin after approval; the key never reaching the peer; no private context at the peer; visible errors for invalid networks, cycles, over-budget requests and denied origins. The README's "Spec conformance" table maps each one to where it is shown.

## Questions to post (Slack or GitHub Discussions; the challenge has no Discord)

1. **Spec version.** The rules say "as of the start of the Submission Period" (Nov 11). The repo's spec now says Profile 0.3 (Nov 18). Will stage one judge against 0.3 and the current runtime?
2. **Default inference.** Is a BYOK-only site acceptable for stage one, or do judges expect to chat without their own key? (We plan to fund a free router either way.)
3. **Trademarks in the video.** The product detects bank impersonation, so bank *names* appear as text in example messages. No logos. Is that acceptable, or should the video use brand-free examples only?
4. **On camera.** The rules say the video "should include the Entrant explaining the Project". Is a voice-over enough, or must the entrant's face appear?
5. **Vendored runtime.** We copy `skills/agentify-website/runtime/` and the build scripts unchanged (Apache 2.0). Confirm this counts as building on open source with substantial new software.

## Flags that could cost you

| Risk | What to do |
| --- | --- |
| Third-party trademarks in the video | No bank logos or screenshots of bank apps. Film the brand-free examples (fake credit alert, Pidgin giveaway, 20k-collect-60k). Ask question 3. |
| AI voice or music | Your own voice only. No music, or only royalty-free music you have a licence for. Simplest: none. |
| Entrant not visible | Record 5 seconds on camera at the start and the end. |
| Video over 2:00 | Aim for 1:50. Judges may stop at 2:00. |
| Site down or not free to test during judging (to Jan 18) | Keep both Pages sites and the Worker up. Set the Otari key's limit high enough for judges (for example $10). The **Check it** button needs no AI at all. |
| Changing things after submission | Freeze the code on Jan 9. Change nothing on Jan 10–18 except to fix an outage, and note any such fix in the Devpost text. |
| Claiming constructed messages are "real" | Only the set you collect yourself is "real". The README already labels the others. |
| Otari feedback | Write only what you actually hit (see the submission kit). |
| Publishing someone's number | Run `eval/redact.mjs` on real messages. Never commit `real_raw.json`. |
| A bank's real domain in `BANKS` is wrong | Verify each one on Dec 23 (below). A wrong "official" domain would mislead users. |

## Day by day

| Day | Do | Done when |
| --- | --- | --- |
| **Sun Dec 20** | Built: site, engine, agents, bridge, caller demo, proxy, tests, eval, docs. | `npm test`, `npm run check`, `npm run e2e` pass |
| **Mon Dec 21** | Read the code and README. Create the public GitHub repo `shine-your-eye` and push. Deploy both Cloudflare Pages projects. Run `set-partner.mjs` with the live URL and redeploy Oja Corner. Post the 5 questions. | Both live URLs load; `check_partner.mjs <live URL>` says OK |
| **Tue Dec 22** | Create an Otari account and key with a spending limit. Deploy `proxy/`, set `publisher_funded`, rebuild, redeploy. Live test: run the 5 sample queries in a private window, then the Oja Corner flow. Note anything wrong. | The chat answers with no key; the Oja flow returns a verdict |
| **Wed Dec 23** | Verify every `BANKS` domain (from the bank's own site or official app listing) and every NUBAN code (CBN list). Fix the instructions if the live test showed problems. Rebuild and run the tests. | Each domain has a note of where you confirmed it |
| **Dec 24–26** | Christmas. Light work: collect real messages from your phone and, with consent, from family and friend WhatsApp groups. Target 30 scam and 30 legit (alerts, OTPs, delivery texts, church and school notices). | `eval/data/real_raw.json` (not committed) |
| **Sun Dec 27** | `node eval/redact.mjs eval/data/real_raw.json`, then `npm run eval` **before changing any rule**. Record the numbers in the README; that is your blind result. Then fix the misses as v1.2 and report both. | README Results row filled in |
| **Mon Dec 28** | Agent runs: 20 messages through the chat on the live site. Record per message: did the agent's verdict match the code, seconds to the answer, any wrong claim. Put the summary in the README. | "Agent runs" line filled in |
| **Tue Dec 29** | Polish: phone layout, keyboard use, Pidgin replies, wording. New screenshots. | |
| **Wed Dec 30** | Impact: open a PR adding Shine Your Eye to `docs/agentic_websites.md` in cognizant-ai-labs/agentic-web. Optional: ask one other entrant to call your network. | PR opened |
| **Dec 31 – Jan 1** | Buffer and holiday. | |
| **Sat Jan 2** | Rehearse the video script on the live site and time it. Trim to 1:50. | |
| **Sun Jan 3** | Record the video (screen plus your voice, 5 s of face at the start and end). Upload to YouTube as unlisted. | Link works in a private window |
| **Mon Jan 4** | Fill in the Devpost draft from `SUBMISSION_KIT.md`. Upload screenshots. Draft the X thread. | Draft saved on Devpost |
| **Jan 5 – 8** | Buffer: ask a friend to test on their phone, fix bugs. **Freeze the code on Fri Jan 8.** | Tag `v1.2.0` |
| **Sat Jan 9** | Final checks: repo public, LICENSE present, both sites load, keyless chat works in a private window, video public, all links work. | Checklist below |
| **Sun Jan 10** | **Submit by noon WAT.** Make the YouTube video public. Post the X thread. | Devpost shows "Submitted" |
| **Jan 11 – 18** | Change nothing. Watch the Otari spend and that the sites stay up. | |

## Final checklist (Jan 9)

- [ ] Public URL loads; **Check it** works with no key
- [ ] Chat works in a private window with no key (free router)
- [ ] `https://<site>/agent-manifest.json` and `shine_your_eye.network.json` load from another origin (CORS)
- [ ] Oja Corner: consent card → Allow → verdict; Decline → honest answer
- [ ] Repo public; README results filled; LICENSE MIT
- [ ] Video under 2:00, public on YouTube, your voice, no music, no logos
- [ ] Screenshots uploaded; Otari email and feedback filled (only if you used it)
