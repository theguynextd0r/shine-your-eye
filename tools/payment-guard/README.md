# Payment Guard

**A scam check before money moves, for any marketplace, job board, POS page or agentic website.**

Before a visitor pays a seller, applies for a job or sends a transfer, the guard runs
[Shine Your Eye](https://shine-your-eye.theguynextdoor0210.workers.dev/)'s scam check on what
the other party wrote, and **refuses a likely scam**. It works with or without an AI assistant:
your Pay button calls it, and your assistant's pay action calls the same function, so the
model can only *propose* a payment. Code checks, and the visitor decides.

- **One file, no dependencies, MIT.** [`payment-guard.js`](payment-guard.js) (about 130 lines).
- **Pinned.** It uses Shine Your Eye's check code only if its SHA-256 matches the digest you
  pinned. A changed, missing or unreachable file blocks every payment (fail closed).
- **Private.** The check runs in the visitor's browser. Nothing about the visitor or the
  message is sent anywhere; the page only downloads the check code.
- **Tested.** `caller-demo/tests/guard.test.mjs`: pinned code loads; each demo listing gets
  the right decision; changed code, HTTP errors and network errors all block; no pin, no start.
- **Live example.** [Oja Corner](https://oja-corner-demo.theguynextdoor0210.workers.dev/), a
  demo classifieds site: press **Pay seller** on the phone listing.

## Add it in three steps

**1. Copy the file and pin the check code.**

```sh
curl -O https://raw.githubusercontent.com/theguynextd0r/shine-your-eye/main/tools/payment-guard/payment-guard.js
curl -O https://raw.githubusercontent.com/theguynextd0r/shine-your-eye/main/tools/payment-guard/pin.mjs
node pin.mjs          # writes guard-pin.js with the live checks.js URL and its SHA-256
```

Read the check code once before you pin it ([`site/js/checks.js`](../../site/js/checks.js)):
pinning says "I trust this exact version".

**2. Load it once, when the page starts.**

```js
import { PaymentGuard } from "./payment-guard.js";
import { SHINE_CHECKS } from "./guard-pin.js";

const guard = await new PaymentGuard(SHINE_CHECKS).load();
// guard.status is "ready", or "failed" with guard.reason; when failed, every check refuses.
```

**3. Check before money moves, in the one function your button and your assistant both call.**

```js
function pay(order) {
  const decision = guard.check(order.sellerMessage, "payment");
  if (!decision.ok) {
    showBlocked(decision.reason, decision.redFlags);   // e.g. "Blocked by the payment guard: ... LIKELY SCAM (...)"
    return decision;                                     // refuse by returning; change nothing
  }
  if (decision.warning) showWarning(decision.warning);   // BE CAREFUL: let the visitor decide
  return startPayment(order);
}
```

### With an Open Agentic Web assistant

Register the payment as an `irreversible` site action whose `execute` calls the same `pay`.
In your `site.js`, make `reviewDetails` return the guard's refusal, so the runtime opens **no
confirmation dialog** for a blocked payment and reports the reason to the agent:

```js
static reviewDetails(action, args) {
  if (action !== "pay") return {};
  const decision = guard.check(findOrder(args.orderId).sellerMessage, "payment");
  if (!decision.ok) return { refusal: decision.reason };
  return { "Pay": findOrder(args.orderId).amount, "Scam check": decision.verdictLabel };
}
```

Give the visitor, not the agent, any way to override a block (Oja Corner shows a button
"I have checked in person. Go on anyway"). See `caller-demo/js/listings.js` and
`caller-demo/site.js` for the full working example.

## What it returns

| Result | Meaning |
| --- | --- |
| `{ok: false, verdict: "likely_scam", reason, redFlags}` | Blocked: the check found strong scam signs. `redFlags` has each sign's title and the exact words. |
| `{ok: true, verdict: "suspicious", warning, redFlags}` | Allowed with a warning: BE CAREFUL. Show the warning. |
| `{ok: true, verdict: "no_red_flags_found"}` | Allowed. Not a guarantee: a clean message can still be a trick. |
| `{ok: false, verdict: "unchecked", reason}` | Blocked because the check could not run (loading, changed code, network error, empty message). |

## Limits

- The check reads the words only. It cannot see who really sent them, open links, or know
  whether an account belongs to the person named. See the main README's Limits and Results.
- It is tuned for scams common in Nigeria (fake alerts, fees to release goods, pay-to-apply
  jobs, "put 20k collect 60k") and the common international ones; other regions will miss more.
- A determined site owner can remove the guard; it protects visitors of sites that choose it.
