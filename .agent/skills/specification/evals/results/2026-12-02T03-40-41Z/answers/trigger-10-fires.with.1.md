**Yes, a customer can be charged twice.** The provider's promise and your client's retries don't fit together the way the question assumes.

## Why the promise doesn't help

"At-most-once" only applies to a request the provider recognises as the same one. When your client retries, the provider sees a second, separate request. It processes each request at most once, so it charges twice and still keeps its promise.

**The failing case:** the client sends a charge. The provider commits it, but the response is lost (timeout, reset connection, crashed load balancer). The client sees a failure and retries. The provider receives a new request and charges again.

At-most-once also means the provider may drop a request without processing it. That's the reason your client retries. So the retry is needed for some failures, and that same retry causes the duplicate charge in others.

## What would make it safe

The pairing is safe only if all of these hold. I don't have your client code or the provider's contract, so each one is still an open question:

1. **A stable idempotency key.** The client creates one key per charge, before the first attempt, and sends the same key on every retry. If it creates a new key per attempt, or the provider doesn't accept keys, you get duplicates.
2. **The provider dedupes on that key.** "At-most-once per key" is a different promise from "at-most-once per request". You need it in writing.
3. **The dedup window outlasts all your retries.** That includes backoff, queued or offline retries, and jobs that resume after a restart.
4. **The key survives a client crash.** Store it with the order before the first send. If the key is only held in memory, a restarted process will send a new key.
5. **Simultaneous retries are handled.** If a retry arrives while the first attempt is still being processed, the provider must reject it or wait for the first result. It must not run both.
6. **The key is tied to one payload.** Reusing a key with a different amount or customer should be rejected, not quietly accepted.
7. **Dedup works across the provider's regions.** If a failover region can't see the keys already used, duplicates come back.
8. **Unclear outcomes get checked.** After a timeout, the client should look up the charge status by key before retrying, or a reconciliation job should catch and refund duplicates.

## What to ask each side

- **Provider:** Do you take an idempotency key? How long are keys kept? What happens to a reused key with a different payload, or one that's still in flight? Is dedup shared across regions?
- **Your client:** Is the key created once per charge and stored before the first send? Is the retry horizon shorter than the provider's dedup window?

If you point me at the client's retry code and the provider's API docs, I can check these points against them.
