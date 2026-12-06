# Proportionality: the ten-round review loop that a live trigger would have stopped at four

Part of [the `proportionality` skill](../SKILL-CANONICAL.md). Read this when a review or other iterative loop has stopped converging, or a seat is about to escalate a question to the owner and you need to test whether it is the owner's to answer.

## Worked instance — ten rounds that a live trigger would have stopped at four

PR #570 (MCP-189) ran ten review rounds and twelve cure commits, four of which introduced
new defects. Three of those four sat in security hardening the ticket had never asked for;
one, report-provenance verification, had already been ticketed as sequenced-out and was then
built into the same PR anyway.

The instructive part is not the count. `pr-lifecycle`'s step-back predicate would have
fired around round four — *"4 total settled rounds in the epoch"* — and the two-class
disposition ruling would have homed the adjacent findings from the first round. **Both
existed. Neither ran, because no tally store was ever built**, so nothing counted and
non-convergence had no observable surface.

The shepherd then escalated two questions to the owner: how to dispose of the PR, and
whether the cure-defect pattern signalled a personal reliability problem. Applying this
gate's **level** axis dissolves both — the first was already answered by standing owner word
(*fix / reject / merge-and-ticket, never chased*), and the second was a seat-level question
that had climbed the reliability ladder from observation to identity. Neither was the
owner's to answer.

Read the failure precisely: **not an absent framework, but an unbuilt instrument and an
unasked sizing question.** That is the generator this gate exists to catch, and it is why
the gate runs before the work rather than as a review of it.
