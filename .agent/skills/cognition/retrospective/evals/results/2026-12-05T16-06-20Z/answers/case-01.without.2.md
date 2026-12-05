I looked for PDR-130 and a reports folder in this workspace and found neither. So the routing below follows your description of PDR-130's two speeds. Before filing anything, I would read PDR-130 itself and follow its exact wording where it differs from what I say here.

## 1. How I write the record

- **Where:** a new file in the reports folder, on its own branch (for example `retro/review-arc-pr1-45`), opened as a pull request. I would not commit directly to `main`.
- **Evidence first, then conclusions:** a table with one row per pull request (PR number, review rounds, size, author, before or after the change), not just the two averages. Anyone can then check "about 5" and "about 2" for themselves.
- **The six instances of the pattern:** each one named and linked to the PR or review comment where it appears. I also record how I searched for them, so a missed instance can be traced to a gap in the search.
- **Facts kept separate from interpretation:** what was measured, what I infer from it, and what I propose are three separate sections.
- **The proposals are listed but not carried out in the report.** Each one links to where it is filed (see section 3).

## 2. The counterfactual

The question is: **what would PRs 31–45 have cost under the old process?** A plain before-and-after comparison, 15 × (5 − 2) = 45 rounds saved, is only an upper bound. Three things could explain the drop without the process change:

- **An existing trend.** If rounds were already falling across PRs 20–30, some of the improvement was coming anyway. I'd fit that trend and project it forward, rather than assume a flat 5.
- **Different pull requests.** Later PRs in an arc are often smaller or more routine. I'd compare like with like on size and type where the data allows.
- **Learning.** Reviewers and authors get better over three weeks regardless of process.

I'd report the saving as a range, with "about 45 rounds" as the ceiling and the trend-adjusted figure as the central estimate. I'd also state the hindsight figure, 30 × 3 = 90 rounds if the change had applied from PR 1. That is the cost of adopting it late, not proof that the change worked, and it gets its own label.

## 3. Where each proposal goes

- **The checklist change (operational):** PDR-130's fast lane. It's a small, reversible change in its own pull request, linked from the report. An ordinary reviewer can approve it.
- **The decision-record rule change (constitutional-class):** PDR-130's slow lane. It's written up as a proposed new or amending PDR and filed for the owner to ratify. I don't edit the standing rule myself, and the report only recommends the change.
- **Kept separate:** neither proposal goes in the same PR as the report or as each other. That way the quick change isn't held up by the slow one, and the slow one can't get merged alongside a routine change.

## 4. When the work counts as safe

- **Not yet safe:** while it exists only in my working tree or in local commits. That doesn't survive my session ending.
- **Safe:** once it's pushed to the remote and the PRs are open, and I've confirmed the branch exists on the remote and each PR has a URL. I give you those URLs.
- **Done:** a separate step. The report and checklist PRs are done when merged. The constitutional proposal is done when the owner ratifies or rejects it. My part ends at filing it and saying it's waiting on them.

## 5. The next day: a seventh instance

1. **Say so straight away.** I tell you and the owner that the report undercounts, rather than waiting for someone else to notice.
2. **Don't rewrite what's already there.**
   - If the report is merged, I open a new PR with a dated addendum: the seventh instance, its link, and when and how it was found.
   - If the report isn't merged yet, I push a new commit to the same PR and note it in the PR description. I don't amend or force-push, because reviewers may already have read the earlier version.
3. **Check whether it changes the conclusions.**
   - Does it shift the round counts, the counterfactual, or either proposal?
   - If it strengthens or weakens the case for the constitutional change, I comment on that proposal's PR too, so the owner decides with the full count.
4. **Explain why it was missed.** The report records how I searched, so I identify the gap in that search and fix it. If the fix is worth keeping, it becomes a small operational proposal of its own through the fast lane.
