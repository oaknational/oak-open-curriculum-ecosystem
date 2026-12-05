I haven't opened PDR-130 or the reports folder here, so the routing below follows your description of the two speeds. Before filing anything I would read PDR-130 and check that its wording matches.

## 1. How I write the record

- **Where:** a new file in the reports folder, named and laid out like the reports already there, written on its own branch such as `retro/review-arc-pr1-45`. I would not commit to `main`.
- **What it contains:**
  - **Facts:** PRs 1–30 under the old process at about 5 rounds each; PRs 31–45 under the changed process at about 2 rounds each.
  - **The pattern:** each instance I found, with its PR number and a link, plus how I searched for them, so a missed instance can be found and explained later.
  - **Interpretation:** what I think caused the drop, kept in a separate section and marked as inference, not fact.
  - **Proposals:** the two proposals, each labelled with its class (operational or constitutional) and its PDR-130 lane.
- **Delivery:** I push the branch and open a PR. The PR description summarises the findings and says plainly that the report proposes the constitutional change but does not make it.

## 2. Which counterfactual I use

I compare the same 15 PRs (31–45) under the old process versus the new one. I would not compare the whole arc against an imagined arc, or credit the change with PRs 1–30.

- Actual cost: about 15 × 2 = 30 rounds.
- Cost under the old process: about 15 × 5 = 75 rounds.
- Saving: about 45 rounds, or about 60% per PR, for the PRs the change actually covered.

The whole-arc numbers agree (180 actual versus 225 if every PR had used the old process), but I state the saving on the 15 PRs because that is where the change applied.

The report also says what this comparison can't show. This is a before/after split, not a controlled trial. Over the three weeks the reviewers grew more familiar with the code, the later PRs may have been smaller or simpler, and "about" means these are rounded averages. So the 45-round saving is an upper estimate, not a proven effect.

## 3. Where each proposal goes

- **Checklist change (operational):** fast lane under PDR-130. It gets its own small PR that edits the checklist, links to the report, and goes through normal review.
- **Standing-rule change (constitutional):** slow lane. I write it up in whatever form PDR-130 requires, probably a draft amendment or a new PDR that would supersede the rule, and route it to the owner for a decision. I do not edit the standing rule myself, and the report does not count as having changed it.

The two go in separate PRs. Bundling them would either hold the small fix up behind the constitutional decision or get the constitutional change approved along with the small fix.

## 4. When I consider the work safe

The work is safe when:
- the report and the proposals are committed and pushed,
- the PRs are open and their checks pass,
- the owner has been told where each one is and which lane it is in,
- and no standing rule has changed without the owner's decision.

That makes it safe to review, but not finished. It is finished when the owner merges or decides. Until then I report it as "open, awaiting review", not "done".

## 5. The next day: a seventh instance

1. **Check it first.** I confirm it really is the same pattern, then work out why my search missed it. If the search method had a gap, I fix the method and search again, because there may be an eighth.
2. **Correct the record openly:**
   - **If the PR is still open:** I add a commit that updates the count and the evidence, and state the change in the PR description.
   - **If it has merged:** I open a follow-up PR with a dated correction. It says the report said six instances, there are seven, and explains how the seventh was found.
   - In both cases I don't quietly rewrite the merged report or its history.
3. **Re-check the conclusions:**
   - If the seventh instance falls under the new process (PRs 31–45), it weakens the claim that the change worked, and the report has to say so.
   - If it falls under the old process, it supports the existing findings.
   - I also check whether it changes either proposal or its lane. If it does, the update still goes through PDR-130, and I don't move a proposal between lanes on my own authority.
4. **Tell the owner directly** what changed and whether it affects their pending decision, rather than leaving it buried in a commit.
