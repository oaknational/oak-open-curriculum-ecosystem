**Short answer: yes, a customer can be charged twice, unless the provider's at-most-once promise is tied to an identity that your retries reuse.** "At-most-once processing" and "client retries" don't add up to "charged once" by themselves. The answer depends on facts that live in the two contracts. There are no files in the working directory, so I can't tell you which case you're in. Here is the analysis and what to check.

## Why the two promises don't combine on their own

- **The provider's promise is per request.** Usually it means "each request, as the provider identifies it, is processed zero or one times." A retry is a new request unless the provider can tell it's the same one, normally through an idempotency key.
- **Your retries exist to cover the "zero" case.** At-most-once allows a request to be dropped. Retrying turns that into at-least-once. You only get exactly-once if the provider removes the duplicates your retries create.

## The basic way it goes wrong

1. The client sends charge A.
2. The provider charges the card and commits.
3. The response is lost or times out.
4. The client can't tell this apart from "never processed", so it retries.
5. If the retry carries no key, or a new key, the provider sees request B and processes it at most once too. **The customer is charged twice**, and neither side broke its own promise.

## Cases where both sides follow their contract and it still fails

| Case | Result |
|---|---|
| A new idempotency key is created for each attempt instead of once per logical payment | Double charge |
| The client crashes or redeploys mid-retry and loses the key | Double charge |
| Several client instances or queue consumers retry the same payment, each with its own key | Double charge |
| You keep retrying longer than the provider remembers keys (e.g. a 24h dedup window, retries for days) | Double charge after the window ends |
| A retry arrives while the first attempt is still in flight, and the provider only dedups after commit | Possible double charge |
| Provider fails over to a region or shard without the dedup state | Double charge |
| Same key with a different amount or payload | Depends on the provider: rejects, returns the first result, or charges again |
| The key is scoped per endpoint, so retrying through another path (e.g. authorize then capture) doesn't match | Possible double charge |
| Retries stop and the outcome is never confirmed | Charged once while your records say failed, or never charged. Not a double charge, but still a mismatch |

## When it does hold

You can rely on single charging only if all of these are true:

1. **Provider:** deduplication is keyed on a client-supplied idempotency key. A retry with the same key returns the original result and doesn't process again. This covers concurrent in-flight requests and failover. The dedup window is stated.
2. **Client:** creates one key per logical payment and saves it before the first attempt. Every retry, from any instance and after any restart, reuses it. All retrying stops within the provider's dedup window.
3. **Client:** if the outcome is still unknown when retries stop, it checks the actual result by looking up the charge by key or reference. It does not treat "unknown" as "failed".

## What each side needs to confirm

- **Provider contract:** what "at-most-once" is scoped to (the key? connection? message ID?), the dedup window, what happens on a key-payload mismatch, and whether deduplication survives concurrency and failover. If the contract doesn't say, ask the provider. Don't assume.
- **Client retry policy:** where the key is created and saved, the maximum retry duration (it must be shorter than the dedup window), and how an unknown outcome is resolved.

**Status: can't be decided from what you've given me. It holds only under the conditions above.** If you share the provider's API docs or contract and your retry code, I can check each condition against them and give you a firm yes or no.
