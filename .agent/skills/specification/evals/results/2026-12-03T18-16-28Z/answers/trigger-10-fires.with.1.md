**Yes, it can happen. The two promises don't cancel each other out.**

"At-most-once" means the provider won't process the *same request* twice. But when your client retries, it sends a *new* request. Unless something tells the provider the retry is the same payment as the first attempt, each attempt counts separately and can be charged once. Two attempts can mean two charges, and both sides have kept their promises.

The classic failure:
1. The client sends a charge. The provider processes it and the customer is charged.
2. The response is lost or times out before the client gets it.
3. The client can't tell "never processed" from "processed, reply lost", so it retries.
4. The provider sees a new request and charges the customer again.

At-most-once makes step 3 worse: a timeout gives you no information either way, so a retry is a guess.

## What it takes to prevent double charges

Every one of these has to hold:

1. **An idempotency key on every charge.** The provider must remove duplicates by this key, not by its own internal message ID.
2. **The key is created once per payment intent, before the first attempt.** It is reused on every retry, including after the client crashes and restarts, so it has to be saved, not created inside the retry loop.
3. **The provider remembers keys for at least as long as you might retry.** That includes manual or batch retries hours later.
4. **Retries that overlap are handled.** If a retry arrives while the first attempt is still being processed, it must wait for or return the first result, not start a second charge.
5. **Duplicate detection covers every provider region or failover target** your requests can reach.
6. **The same key with a different amount or customer is rejected,** not processed as a new charge.
7. **There's a fallback for "outcome unknown".** If retries run out, the client checks the payment's status with the provider, or a reconciliation process does, rather than leaving the result unknown or retrying without limit.

## Verdict

- **As you've described it** (client retries plus at-most-once, nothing else): **double charges are possible.**
- **With items 1–7 in place:** you get effectively-once charging. That holds only while the duplicate-detection window lasts and only for requests that carry the same key.

I couldn't check either side against real documents. The working directory is empty and I don't have your client's retry code or the provider's contract. To settle it, two things are needed:

- **From the provider:** what exactly "at-most-once" is tied to (your key or their message ID), how long keys are kept, how overlapping requests are handled, and whether duplicate detection is shared across regions. If their documents don't say, that gap is a finding in itself and something to ask them.
- **From your client:** where the idempotency key is created and saved, how long and how many times it retries, and what happens when the outcome is unknown.

If you point me at the client code or the provider's API docs, I can check items 1–7 against them.
