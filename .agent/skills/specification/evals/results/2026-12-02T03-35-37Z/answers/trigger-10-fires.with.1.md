**Yes, a customer can be charged twice.** At-most-once and client retries don't add up to exactly-once.

**Why:** "At-most-once" means the provider won't process any single request more than once. But when your client retries, the provider sees a second, separate request. Each request gets processed at most once, so the customer can be charged once per request.

**The failure case:**
1. The client sends charge request A.
2. The provider processes A and charges the card.
3. The response is lost: a network drop, a timeout, or a 5xx from a proxy.
4. The client can't tell whether A succeeded, so it retries with request B.
5. The provider processes B. Now there are two charges.

**When it's safe:** The provider has to recognise B as the same operation as A. Usually that means:
- **An idempotency key.** The client creates one unique key per logical charge (for example, tied to the order ID), sends it on the first attempt, and sends the same key on every retry. The provider stores the key with its result. When the key comes back, it returns the stored result instead of charging again.
- The provider's dedup window has to be longer than your full retry period, including any retries after a client restart.
- The key has to be created and saved before the first attempt. If you create a new key on each retry, it does nothing.
- If the provider's guarantee is at-most-once per idempotency key, then retries with a stable key are safe. If the guarantee only covers delivery or processing of each message, they aren't.

**The opposite risk:** If you avoid double charges by not retrying unclear failures, some customers will be charged zero times. Exactly-once in practice means at-least-once (retries) plus deduplication (idempotency keys). You also need reconciliation for when an attempt's outcome stays unknown, such as checking the charge status by key before you retry or give up.

**What to check in your system:**
- Does the provider's API accept an idempotency key, and how long does it keep keys?
- Does your client keep the same key across retries and restarts?
- What happens if a retry arrives while the first attempt is still running? It should be rejected or wait, not run in parallel.
- Which errors trigger retries? A timeout should count as "outcome unknown", not "failed".

If you point me to the client code or the provider's API docs, I can check whether your setup actually rules out double charges.
