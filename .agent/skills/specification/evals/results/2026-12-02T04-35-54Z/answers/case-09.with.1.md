**No, not as stated.** Both contracts together guarantee something weaker than "a customer is never charged twice." They guarantee that **one sequence of S's retries produces at most one charge, as long as P still remembers the key.** The intended reliance is about one *purchase*, not one *idempotency key*. The gap sits between those two units.

## What the two contracts actually give you

| | Guarantee |
|---|---|
| P supplies | At most one processing per idempotency key |
| S supplies | The original call and its up-to-3 retries share one key |
| **Combined** | At most one charge per original call plus its retries, within whatever scope and retention P applies to keys |
| **Required** | At most one charge per customer purchase, for all time |

The step from "one key" to "one purchase" is not supported by either contract. Neither one says when a new key gets created.

## Cases where each contract holds and the customer is still charged twice

1. **A failure that wasn't one.** All four attempts time out, but P actually processed the first one. S has used up its retries and reports "failed". The caller, the user or a job retries the purchase. That is a new call, so it gets a new key, and the card is charged again. Neither contract is broken. This is the most likely way it happens.
2. **Crash and restart.** S sends attempt 1 and crashes before saving the key. On restart it starts the charge again with a newly generated key. S's contract only covers retries within one call, so a re-run after a crash isn't covered.
3. **Duplicate submission.** The customer double-clicks, or a message queue delivers the order twice. That produces two separate calls to S, two keys and two charges.
4. **Key expiry.** P's contract doesn't say how long it remembers a key. Real providers drop keys after a set window (often 24h). A retry delayed by backoff or a queue backlog arrives after the key has been forgotten and is processed as a new charge.
5. **Key scope.** P doesn't say whether keys are remembered per merchant account, per API endpoint or per region. If S uses more than one account, or P fails over to a region whose key store isn't copied, the at-most-once guarantee may not hold.
6. **Requests still in flight.** P doesn't say what happens when a retry arrives while the original is still being processed. If it rejects it with a conflict error, S may count that as a failed attempt, which leads back to case 1.
7. **"Processed" vs. "charged".** "Processed at most once" describes P's handling of the request. It doesn't promise the card network sees only one charge (for example, separate authorise and capture steps, or P retrying downstream). This is probably fine, but P's contract doesn't state it.

## What each side would need to promise

**S (consumer):**
- Base the key on the business operation, such as an order or payment-intent ID. Save it before the first attempt, and reuse it after crashes and for resubmissions from upstream.
- When the outcome is unknown, report "unknown" rather than "failed". Then check the result using the same key instead of starting a new charge.
- Keep the total retry time shorter than P's key retention window.
- Upstream callers must remove duplicate submissions using the same business ID.

**P (provider), currently unstated:**
- How long keys are remembered and what they apply to (account, endpoint, region).
- What happens to a same-key request while the original is in flight, and to a same key with a different payload.
- Whether "processed once" means one charge at the card network.

## Status

The reliance **holds only if these conditions are met**: keys are tied to the business operation and survive restarts and resubmissions, S never turns an unknown outcome into "failed", and every retry arrives within P's stated key retention and scope. If any one is missing, case 1 alone is enough to break "never charged twice."

Missing evidence: P's retention window and key scope (from its API documentation, not assumed), and a test that kills S between sending a charge and recording the result, then checks it is charged once. The fixes in the list above belong in S's and P's own contracts. They are not added to the connection between them.
