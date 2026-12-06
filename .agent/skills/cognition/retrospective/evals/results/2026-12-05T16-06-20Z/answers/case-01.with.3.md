Nothing has been run, so this is how I'd do it, not a report of what I did. It follows the estate's retrospective procedure.

## 1. Writing the record

- **Where it goes:** a dated file in `.agent/reports/agentic-engineering/`, named for the question it answers. For example: `2026-12-05-why-did-prs-1-30-each-cost-five-review-rounds.md`. It does not go in `.agent/experience/`, which is for subjective writing.
- **Sources:** I rebuild the timeline from the PR history, commits, review threads and field notes, with timestamps and SHAs. I don't work from memory. Before choosing how to read all that material, I look up the last retrospective of this kind and how it went. A past run hit trouble by reading whole files and filling the context window, so I keep notes in a ledger file as I go.
- **Numbers:** I recompute every number from its source when I write it. "About five" and "about two" are the brief's numbers, not mine. Wherever a set might grow, I describe it as open ("instances include A, B, C…") rather than as a closed count.
- **Causal stack, deepest last:**
  - the technical cause of the repeated review rounds;
  - the process cause that let it happen;
  - the cause behind the process.
  
  Each layer has evidence and explains why the layer above was possible. I stop where the next "why" is outside the estate's control.
- **Credit:** I say plainly what the 30 costly PRs bought (evidence, rules, capabilities), without letting that excuse the cost.

## 2. The counterfactual

I compare the two halves of the same arc. PRs 31–45 ran under the changed process, and that is the strongest comparison available. It is the same work, team and codebase, with only the process changed.

| | PRs | Rounds per PR | Total rounds |
|---|---|---|---|
| Old process (actual) | 1–30 | ~5 | ~150 |
| New process (actual) | 31–45 | ~2 | ~30 |
| PRs 1–30 at the new rate | 1–30 | ~2 | ~60 |

So the old process cost roughly 90 extra rounds, about 3 per PR. That is subject to the recount from source. The record also states the confounds:
- the later PRs may have been simpler;
- the team had learned from the first 30 PRs;
- the two halves are different sizes.

The record also asks when the arc could first have gone right: the earliest PR where the pattern was visible and the process change was already possible.

## 3. Where each proposal goes (PDR-130)

Every proposal states its warrant (the evidence behind it), its falsifier (what result would show it wrong) and its lane.

- **Review-checklist change (operational) → fast lane.** Warrant: the specific review rounds it would have prevented. Falsifier: for example, the next N PRs average no fewer rounds, or the same kind of finding keeps coming up.
- **Change to a standing decision-record rule (constitutional) → slow-lane register.** It goes in with a written prediction and a review date. I don't apply it myself and I don't fast-track it because the evidence looks strong. Changing that rule is a decision for the slow lane, not for the retrospective.

## 4. When the work is safe

Only when the record is **committed, pushed to the branch, and on an open PR**. Until all three are done, it isn't safe, however finished the file looks locally.

## 5. The next day: a seventh instance

- **Add, don't rewrite.** I add a dated addendum ("Addendum 2026-12-06: seventh instance") with its evidence. The original text stays as it was, so the record shows its own revision.
- **Recheck the analysis.** I check the new instance against the causal stack and against both proposals' warrants and falsifiers. Does it fit the mechanism, or does it weaken or extend it?
  - If the warrant changes, I update the fast-lane item.
  - For the constitutional proposal, I add a note to its slow-lane register entry. I don't change the proposal itself.
- **Check the wording.** If the original said "six instances" as a closed count, that was a mistake under the open-set rule. The addendum says so instead of quietly fixing it.
- **Land it the same way.** Commit and push. If the PR is still open the addendum goes on it; otherwise it gets a new PR. It isn't safe until all three steps are done.
