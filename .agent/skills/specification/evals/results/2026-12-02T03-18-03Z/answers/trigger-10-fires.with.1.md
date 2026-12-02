**Short answer: yes, it can happen. It depends on what the provider counts as "the same request."**

"At-most-once" is a promise about a single message or request. Your retry is a separate request unless both sides agree it isn't. So:

- **Retries send a new request (no shared ID):** the provider processes each one at most once, but it sees two different charges. If the first attempt succeeded and only the response was lost (timeout, dropped connection, 5xx after commit), the retry charges the customer **again**. The guarantee holds and you still get a double charge.
- **Retries reuse a stable idempotency key that the provider deduplicates on:** the provider's at-most-once guarantee now covers the whole logical charge, and the customer is charged **at most once**.

**Edge cases that break the second case:**
1. **The key is created per attempt instead of per charge.** It has to be created once, before the first try, and saved (for example, on the order row) so a client crash or restart reuses it.
2. **The dedup window runs out.** Providers keep keys for a limited time (often about 24 hours). A retry after that is treated as new.
3. **The payload changes between retries.** Some providers reject a reused key with a different body. Others treat it as a new charge.
4. **Several clients or services charge the same order** with different keys.

**The opposite risk:** at-most-once means a charge can also happen **zero** times. If you stop retrying, or the provider drops the request, the customer isn't charged and your system may think they were. The usual fix is effectively-once: stable idempotency key, plus retries until you get a definitive answer, plus reconciliation (query the charge by key or order ID before giving up, and run periodic ledger checks).

**To answer for your specific system, check two things:**
1. Does the provider's at-most-once guarantee depend on an idempotency key, and how long are keys kept?
2. Does your client create that key once per logical charge, store it, and reuse it on every retry?

If both are yes, there's no double charge as long as retries happen within the key's lifetime. If either is no, double charges can happen. If you point me at the client code, I can check how it handles this.
