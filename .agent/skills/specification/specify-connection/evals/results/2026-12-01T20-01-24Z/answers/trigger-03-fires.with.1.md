**Yes, it can happen, unless one more piece is in place.** The two promises you've described don't cover each other.

**Why they don't add up**

- The provider's "at-most-once" applies to each **request**: it won't process the *same* request twice.
- A client retry is usually a **new request** as far as the provider can tell.
- So in the risky case (the provider charged the card, but the response was lost to a timeout, dropped connection, or 5xx after the commit), the client retries, the provider sees a new request, and the customer is charged a second time. Each request was still processed at most once. The customer's purchase was charged twice.

Retries give you at-least-once. The provider's guarantee doesn't change that unless the provider can tell a retry from a new purchase.

**What stops the double charge**

An idempotency key (or something like it) that links all retries of one purchase. All of these have to hold:

1. **The client creates the key once per purchase, not once per attempt.** It saves the key before the first send, so even a client crash and restart reuses it.
2. **The provider removes duplicates by that key.** Its at-most-once promise has to be about the key, not about each HTTP request or message ID. Check their contract wording on this exact point.
3. **The dedup window lasts longer than your retries.** If the provider forgets keys after 24h and your retry queue can resend after 25h, you're exposed.
4. **The same key gets the same result.** A retry should return the original charge's result, not an error your client reads as "failed, try again differently."
5. **No other path creates a fresh key.** Watch for a user clicking Pay again, a second service, or a reconciliation job. Each of these creates new keys and can still double-charge. Handle them with business-level duplicate checks, such as one charge per order ID.

**The opposite risk**

If you rely on at-most-once *without* retries, an ambiguous failure can mean the customer is never charged. You need idempotent retries to be safe in both directions.

**Bottom line:** if retries reuse a stable key and the provider dedupes on that key for longer than your retry horizon, the customer is charged at most once. If not, a timeout followed by a retry can double-charge them. If you share the client's retry code or the provider's API contract, I can check these points against them. I didn't find any files in the working directory, so this answer is based on the general pattern.
