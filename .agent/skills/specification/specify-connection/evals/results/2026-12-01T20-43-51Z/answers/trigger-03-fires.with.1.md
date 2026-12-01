**Yes, a customer can be charged twice.** Nothing you've described rules it out.

I didn't have either side's actual contract (no API docs, versions or client code), so this is based on how you described them. Wherever a contract is silent, I've treated that as a gap rather than assumed the safe answer.

## Why the two promises don't add up

The provider's "at-most-once" applies to **one request**: each delivery of a request is processed zero or one times. But a retry is a **new request**. So unless the provider can tell that the retry and the original are the same charge, it will process each one at most once. That still means two charges.

The client retrying gives you "at-least-once" *attempts*. At-least-once attempts plus at-most-once per request does not give you exactly-once charging. It gives you possible duplicates (and, separately, possible zero charges).

## What each side promises

| | Promises | Assumes |
|---|---|---|
| **Provider** | Each request is processed at most once. | Unknown: does it deduplicate across requests? On what key? For how long? What does it return when it sees a duplicate? |
| **Client** | Retries after a failure or timeout. | That a retry is safe, i.e. it won't cause a second charge. **Nothing on the provider side currently backs this up.** |

## When it holds

It holds **only if all of these are true:**

1. The client sends a **stable idempotency key per charge**. The key is generated once, saved before the first attempt, and reused on every retry, including after the client crashes or restarts.
2. The provider **deduplicates on that key** and returns the original result for a repeat, rather than processing it or just rejecting it.
3. The provider's **deduplication window is longer than the client's longest retry period**, including manual or batch replays.
4. Deduplication holds when **two copies arrive at the same time**, and when the provider **fails over** to another node or region.
5. The key covers the same thing on both sides. For example, if the provider scopes keys per merchant or account, the client can't reuse a key across those.

If any one of these is missing, the answer is "yes, double charges can happen."

## How double charges happen

- **Timeout after success:** the provider charges the card, the response is lost, the client retries with no key, and the provider charges again. This is the classic case.
- **Key regenerated:** the client creates the key in memory, crashes, restarts and builds a new key. The provider sees two different charges.
- **Window expired:** a retry or replay arrives after the provider's dedup window (often around 24h), so it's treated as new.
- **Concurrent retry:** an aggressive retry arrives while the original is still being processed. The dedup check passes for both unless the provider locks on the key.
- **Failover:** the dedup store doesn't survive a provider failover, so the retry lands on a node that has never seen the key.
- **Same key, different body:** the client changes the amount or currency on retry. Depending on the provider, that's either rejected or processed as new.
- **Other paths:** a user double-clicks, a second service charges the same order, or a reconciliation job re-submits. None of these go through the client's retry logic.

## The opposite risk

At-most-once also means a charge can be **lost** if the client gives up retrying. If you need exactly-once, you also need reconciliation: query the provider by key or order ID before you give up or retry.

## Fixes for each side

- **Provider contract:** state the idempotency key semantics (scope, window, what happens on concurrent duplicates, whether it survives failover, and the response to a replay). Also provide a way to look up a charge by key.
- **Client contract:** create the key once per *charge intent* (not per attempt) and save it before the first send. Only retry inside the dedup window, using the same key and an identical request body. When the outcome is ambiguous, look the charge up by key before trying again.
- **Both:** run a reconciliation job that catches duplicates and lost charges.

## What I'd need to confirm it

- The provider's API documentation on idempotency (key, window, concurrency, failover).
- The client's retry code: where the key is generated and whether it's saved.
- Ideally, a test that injects a timeout after the provider commits the charge, and then a client restart in the middle of a retry.

If you point me at the client code or the provider's docs, I can turn "holds only if" into a definite yes or no.
