I checked this workspace first. PDR-130 and the reports folder aren't in it, so I'm going on what you've told me about how PDR-130 works. When I can open it, I'd quote its exact wording for the two speeds rather than paraphrase.

## 1. Writing the record

- **Where:** a new dated file in the reports folder (for example `reports/2026-12-review-arc-retrospective.md`), on its own branch, put forward through a pull request. I don't write straight to `main`.
- **Evidence first:** a table with one row per pull request: PR number, number of review rounds, and which process it ran under, each linked to the PR. "About five" and "about two" are summaries of that table. They can't stand in for it.
- **The pattern:** each of the six instances is named and linked, so a reader can check it. I also record how I searched for them, so anyone can see where the search might have gaps.
- **Limits:** this is a before-and-after comparison, not a controlled one, so the report says so. It lists the confounders: PR size and difficulty in each half, which reviewers took part, and the team simply getting better over three weeks.
- **Proposals:** the report describes both but doesn't adopt either. It points to where each one is decided (section 3).

## 2. The counterfactual

The question I ask is: what would PRs 31–45 have cost under the old process?
- That gives about 15 × (5 − 2) ≈ **45 rounds saved**, stated as an estimate with the confounders attached.
- I check it by comparing PR size and difficulty between the two halves. If the later PRs were easier, the 45 shrinks, and I say by roughly how much.

Two framings I don't use:
- "If we'd had the new process from PR 1 we'd have saved about 90 more." PRs 1–30 are history and nothing can recover those rounds. At most this is a projection for future arcs, labelled as one.
- "225 rounds expected against 180 actual, so the process works." That treats the whole drop as caused by the change, which the evidence can't support.

## 3. Where each proposal goes

- **Checklist change (operational):** the fast lane under PDR-130. It gets its own small PR with the normal approval, and it can land quickly.
- **Standing-rule change (constitutional-class):** the slow lane. It's a separate proposal, written as a new decision record or one that supersedes the existing one, and it follows whatever ratification PDR-130 requires, which almost certainly means the owner's explicit approval. I don't bundle it into the report PR or the checklist PR, and I don't approve or merge it myself. Bundling it would sneak a constitutional change through the fast lane.

## 4. When the work is safe

- **Durable:** once the branch is pushed and the PR is open. A commit that only exists on my machine isn't safe.
- **Accepted:** the report counts as accepted only when someone other than me reviews and merges it. The constitutional proposal is still pending until it is ratified, whatever happens to the report.

I'd tell you which of those two states each item is in, and I wouldn't call the work "done" while it's only durable.

## 5. The next day: a seventh instance

- **Say so first:** I tell the owner directly that the report is incomplete. I don't wait for someone else to notice.
- **Report PR still open:** I push a new commit with a visible note, such as "7th instance found on [date], missed because …". I don't amend or force-push, so the correction stays in the history.
- **Report already merged:** I open a follow-up PR that adds a dated addendum. I don't quietly edit the original text.
- **Check the conclusions:** does seven instances instead of six change the estimate, strengthen the case for one of the proposals, or change how a proposal is classified? If the constitutional proposal relied on the count, I update its evidence in its own slow-lane thread and tell the reviewers what changed.
- **Fix the search:** I work out why the search missed it and run the corrected search again, so I can say whether there's an eighth. I don't assume there isn't.
