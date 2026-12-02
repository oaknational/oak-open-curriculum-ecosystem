**Short answer: yes, they can, unless one specific condition holds.** "Client retries" plus "provider at-most-once" doesn't guarantee one charge per purchase. The two promises cover different things.

There's no code or provider contract in the working directory, so this is based on the two claims as you stated them.

## Why the two promises don't fit together

- **What the provider promises:** each request it can identify as the same request is processed zero or one times.
- **What your client needs:** each purchase is charged exactly once.

These only line up if the provider treats your retry as the same request as the original. Usually that means an idempotency key that you generate once per purchase and send unchanged on every retry. If each retry looks like a new request to the provider, the provider processes each one at most once, keeps its promise, and still charges the customer twice.

The usual way it happens: the first call charges the card but the response is lost or times out. The client can't tell whether the charge went through, so it retries. The provider sees a new request and charges again.

## When it holds

The combination is safe only if all of these are true:

1. **The provider removes duplicates using a key you supply**, not its own internal request ID. Check the provider's documentation for this.
2. **The key is generated once per purchase and saved durably before the first attempt.** That way a client crash or restart reuses the same key.
3. **Every retry layer reuses that one key.** This includes the HTTP library, the SDK, your own retry loop, and any queue that redelivers jobs.
4. **The provider remembers keys for longer than your longest retry** (the dedup window), including delayed jobs and manual replays.
5. **The provider handles two in-flight requests with the same key correctly.** It should lock or reject the second one, not process both before either finishes.
6. **The key is checked against the request contents.** Same key with a different amount or card should be rejected, not treated as a new charge.
7. **All retries use the same account scope.** If the provider tracks keys per API key or per merchant account, retries can't switch credentials or accounts.

## Cases where both sides behave correctly and the customer is still charged twice

| Case | Result |
|---|---|
| A new key is generated for each attempt, or no key is sent | Charged twice |
| The client crashes after sending but before saving the key, then retries | Charged twice |
| The SDK retries internally and the app also retries with a different key | Charged twice |
| A retry or replay arrives after the provider's dedup window has expired | Charged twice |
| Two requests with the same key arrive at once and the provider doesn't lock | Possibly charged twice |
| The user double-clicks and the app creates two purchases | Charged twice (no protocol can catch this; prevent it at checkout) |
| Same key, same payload, retried correctly within the window | Charged once ✅ |

## The other direction

"At most once" also allows zero: a charge can be silently dropped. Retrying with a stable key is what makes "at least once" true, and the key-based dedup is what keeps it from becoming "more than once." Together they give effectively-once. You also need a way to settle unknown outcomes, such as looking up the charge by key or running a reconciliation job, for when retries run out.

## What's missing to give a definite answer

- **Provider:** the exact contract. What it uses to identify duplicates, how long it keeps keys, how it handles concurrent requests with the same key, and what it does when the key matches but the payload doesn't.
- **Your client:** where the key is created and stored, and a list of every layer that retries.

If you can share the provider's idempotency docs and your client's retry code, I can check this against them.
