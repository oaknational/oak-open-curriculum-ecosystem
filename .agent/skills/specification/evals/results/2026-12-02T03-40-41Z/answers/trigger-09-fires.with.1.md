I can't start yet because the two sides aren't here. The working directory `<workspace>` is empty. The repo above it holds only a `.gitconfig` and has no commits, so there's no code, contract or test to compare.

To find what the connection has to guarantee, I need four things:

1. **The two sides:** which one produces and which one consumes, and the version or commit of each. A path, paste or repo link is fine.
2. **What each side promises:** their specs, interface definitions or schemas, plus the tests each one passes. Those tests show what each side was actually checked against.
3. **The wrong result:** one concrete input, what you expected, and what you got. Logs or a failing call are ideal.
4. **What the result is used for downstream,** so I know what "right" has to mean.

When I have those, I'll lay out what each side provides and what each side assumes, and find where they disagree. When both sides pass their own tests but the combination is wrong, the cause is usually one of these:

- **Meaning lost in translation:** the data has the right shape but means something different. Typical cases are mixed units, time zones, money in cents vs dollars, indexes starting at 0 vs 1, rounding, text encoding, or null vs missing vs zero.
- **Unstated assumptions:** the consumer expects sorted, unique or complete input, but the producer never promised it.
- **Timing and retries:** messages arriving out of order, a retried call that applies its effect twice, or a partial failure that leaves the two sides out of sync.
- **Mismatched versions:** each side was tested against a different version of the shared format.
- **Tests built on a mock:** a consumer's mock of the producer that doesn't behave like the real producer.

For each disagreement, I'll show an input that each side handles correctly on its own but that breaks when they're combined. I'll also list what the connection must guarantee, and which side should own each missing guarantee. I won't rewrite either side's spec while doing this.
