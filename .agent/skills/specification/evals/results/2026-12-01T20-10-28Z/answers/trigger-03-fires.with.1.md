**Yes, it can happen.** Your client's retries and the provider's at-most-once promise don't by themselves prevent a customer being charged twice. Whether they do depends on one thing neither side has stated: **what the provider counts as "the same request."**

I had no contracts or code to look at (the working directory is empty), so this is based only on how you described the two sides.

## Why the two promises don't fit together

- **The provider's promise:** each request it receives is processed zero or one times.
- **What your client needs:** each *payment* is charged at most once, however many times it's sent.

These only match if the provider treats a retry as the same request as the original. Usually that means an idempotency key: an ID your client attaches to a payment and reuses on every retry. Without one, each retry is a new request. Each gets processed at most once, so a payment sent twice can be charged twice and both promises are still kept.

**Verdict:** it works only if the conditions below hold. With the information given, it can't be confirmed.

## Cases where both sides behave as promised and the customer is still charged twice

1. **Timeout after a successful charge.** The provider charges the card, but the response is lost or arrives too late. The client retries without a shared key, and the customer is charged twice. This is the classic case.
2. **New key on each retry.** If the key is generated per HTTP attempt instead of once per payment, it gives no protection.
3. **Key lost on restart.** The client crashes or redeploys mid-retry and makes a new key because the old one was never saved, so the customer is charged twice.
4. **Retry after the provider forgets the key.** If the provider only remembers keys for, say, 24 hours, a retry from a queue or backoff that runs later than that is treated as new.
5. **Two retries at once.** If both arrive while the first is still in progress, the provider might process both, or reject one with an error the client then retries again. You need the provider's rule for this.
6. **Same key, different details.** A retry with a changed amount or currency must be rejected, not quietly treated as a new charge.
7. **More than one sender.** The user double-clicks, or two devices or services each start the same payment with their own keys. The provider's guarantee can't catch this. Your app has to stop it before anything is sent.

There's also a risk in the other direction. "At most once" allows *zero* charges. If a retry is dropped as a duplicate but the client never gets the original result back, it may record "failed" while the customer was actually charged. Or it may record "paid" when nothing happened.

## What would make it safe

**The provider needs to state:**
- how a request is identified (the key) and how far that reaches (per account, per endpoint)
- how long it remembers keys
- what it does when duplicates overlap in time
- that a repeated key returns the original result rather than an error
- what happens when the same key arrives with different details

**Your client needs to:**
- make one key per payment, not per attempt
- save the key before the first send
- reuse the exact same key and details on every retry
- stop retrying well before the provider forgets the key
- after that point, look up the payment's status instead of sending it again
- treat an unclear outcome as "unknown, check," not as "failed"

**Your app needs to** prevent the same payment being started twice by a double-click or a second device or service.

## What to check

- The provider's API docs on idempotency: key, scope, how long keys last, overlap behaviour.
- Your client's retry code: where the key is created and whether it's saved, plus the longest total retry time compared with how long the provider keeps keys.
- A test that cuts the connection after the provider charges and before the response arrives, then confirms there's exactly one charge.

If you point me at the client code or the provider's docs, I can check each of these directly.
