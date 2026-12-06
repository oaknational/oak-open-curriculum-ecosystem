I can't run anything here, so this is the procedure I would follow, not a finished retrospective. None of the numbers below have been checked against the PR history yet.

## 1. How I write the record

- **Where it goes:** one dated report in `.agent/reports/agentic-engineering/`, named for the question it answers. For example: `2026-12-05-why-the-review-arc-cost-five-rounds-per-pr.md`. It does not go in `.agent/experience/`, which is kept for subjective writing.
- **Sources:** I rebuild the timeline from the PR history, commits, review threads and field notes, with timestamps and commit SHAs. I don't work from memory. I recompute every count from its source when I write it, so "about five" and "about two" get replaced by the actual round counts per PR. I write findings to a ledger file on disk as I read each window of material, and I check how the last retrospective of this kind chose its reading method before I start.
- **Open sets:** I describe the instances of the pattern as an open set with examples ("instances include…"), not as a closed count like "the six instances." That matters in section 5.
- **Causal stack:** three layers, deepest last, each with its evidence and each answering why the layer above was possible:
  - the technical root: what reviewers kept catching
  - the process root: why the old process let it reach review
  - the meta root: why the estate didn't notice sooner

  I stop at the layer where the next "why" is outside the estate's control.
- **Honest credit:** I state plainly what the cost of PRs 1–30 bought, such as evidence, doctrine and new capabilities. That credit doesn't excuse the cost.
- **Proposals:** each one gets a warrant (the evidence behind it), a falsifier (what would show it wrong) and its PDR-130 lane.

## 2. Which counterfactual I use

I compare the arc against itself. PRs 31–45 ran under the changed process, so they are the strongest available counterfactual. Using the rough figures:

| | Rounds per PR | Total rounds |
|---|---|---|
| Actual (30 × 5, then 15 × 2) | — | 180 |
| All 45 under the changed process | 2 | 90 |
| All 45 under the old process | 5 | 225 |

The old process cost about three extra rounds per PR, roughly 2.5 times as much, which comes to about 90 wasted rounds. The record also has to say when the arc could have gone right, meaning the earliest PR where the change was available.

I would name the confounds in the record. The later PRs may have been smaller or easier, and reviewers had learned from the first 30. Either could inflate the apparent effect of the process change. I check PR size and type across the two halves before claiming the whole difference.

## 3. Where each proposal goes (PDR-130)

- **Review-checklist change (operational):** fast lane. It is applied now, with its warrant (the 31–45 segment) and a falsifier stated, for example: "rounds per PR on the next N PRs do not stay near 2."
- **Decision-record standing rule (constitutional-class):** slow-lane register only. I record it with a prediction and a review date. I don't edit the standing rule myself; the change waits for the owner's decision. Being confident about it doesn't move it to the fast lane.

## 4. When I consider the work safe

Only when the report is committed, pushed and on a PR, all three. A local commit or a pushed branch without a PR doesn't count.

## 5. The next day: a seventh instance the report missed

- **Addendum, not a rewrite.** I add a dated addendum (for example "Addendum 2026-12-06: seventh instance") and leave the original text as written. The record is more useful when it shows its own revision.
- **Recompute.** I recount from primary sources and record the new instance's SHA, PR and timestamps.
- **Re-test the analysis.** I check whether the seventh instance fits the existing causal stack or adds a layer. I check whether it trips either proposal's falsifier or changes the counterfactual, for example if it fell inside PRs 31–45. Any change of that kind goes in the addendum, and if it affects the slow-lane entry, it goes to the register as well.
- **Land it safe again.** I push to the same PR if it's still open, or open a new PR that references the merged one. The addendum isn't safe until it is committed, pushed and on a PR.

If the original report had said "six instances" as a closed number, the seventh would have made it wrong. Writing it as an open set means the record is incomplete rather than incorrect.

## How we'll know it worked

The retrospective has earned its cost only if a proposal graduates, is killed or changes a decision, or if the causal stack names a mechanism the estate didn't have words for. If the proposals are never routed anywhere, it was a eulogy, not a retrospective.
