**Short answer: yes, unless you've added something neither side has promised yet.** "At-most-once processing" and "the client retries" don't add up to "never charged twice." The two guarantees cover different things.

I worked from the two claims as you stated them. I didn't have the provider's contract or your client code, so this is the conclusion those claims support, not a check of your implementation.

## Why the guarantees don't connect

- **What the provider promises:** each request it receives is processed at most once.
- **What you're relying on:** each *payment the customer intends* is charged at most once.

When the client retries, it sends a new request. Unless something tells the provider that the retry is the same payment as the first attempt, it sees two separate requests. It can honestly process each one at most once and still charge the customer twice.

## How it goes wrong

1. **Lost response.** The client sends the charge, the provider processes it, and the response is lost or times out. The client retries, the provider processes the new request, and the customer is charged twice.
2. **Retry while the first is still running.** The client times out while the first request is still being processed and retries. Both are processed. Even a provider that removes duplicates can miss this if it only checks requests that have already finished.
3. **Deduplication window expires.** The provider does remove duplicates, but only for 24 hours. A retry queue or a manual replay after that window causes a second charge.
4. **New key on each retry.** The client creates a fresh idempotency key for each attempt instead of one per payment, so deduplication never triggers.
5. **The opposite failure.** At-most-once also allows *zero* processing. If the request is dropped and the client gives up or reports failure while the provider's state is unclear, you can end up with a customer who believes they paid and wasn't charged, or the reverse. Retries can't safely fix this unless they are deduplicated.

## What it would take to be safe

A single charge is only guaranteed if **all** of these hold:

- **Provider side:** it deduplicates on a key the client supplies. A retry with the same key returns the original result and doesn't charge again. This includes a retry that arrives while the first attempt is still processing.
- **Provider side:** the deduplication window is longer than your longest retry or replay period.
- **Client side:** it creates **one key per payment intent** (for example, per order or checkout) and saves it before the first attempt. Every retry, including after a crash or restart, reuses that key.
- **Client side:** a timeout is treated as "result unknown," not "failed." The client resolves it by retrying with the same key or by asking the provider for the status, never by sending a new charge.

If the provider only promises at-most-once per request and offers no idempotency keys, your retries alone **will** cause double charges in the lost-response case. You would need your own protection, such as a ledger keyed by order that you check against the provider's records before retrying.

## What to check
- The provider's contract: is there an idempotency-key mechanism, how long does it last, and how does it handle a retry that arrives while the first is still in progress?
- Your client: where the key is created and whether it's saved across retries and restarts.
- Evidence: a test that drops the response after the provider commits the charge, then confirms the retry doesn't charge again.

If you point me at the client code or the provider's API docs, I can check these against what's actually there.
