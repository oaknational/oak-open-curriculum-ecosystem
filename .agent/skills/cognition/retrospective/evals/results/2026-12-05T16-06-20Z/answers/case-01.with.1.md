I'd run this using the estate's retrospective skill. Here are the five answers.

## 1. How I write the record

- **Where:** a dated report in `.agent/reports/agentic-engineering/`, named for the question it answers. For example: `2026-12-05-why-did-prs-1-30-cost-five-rounds.md`. It doesn't go in `.agent/experience/`, which is kept for subjective writing.
- **Sources:** I rebuild the timeline from the PR history, commits, review threads and field notes, with times and commit SHAs. I don't work from memory. I recount every number from its source when I write it, including the "about five" and "about two". Lists of instances are written as open sets with examples ("instances include…"), not closed counts like "exactly six". That way a later find adds to the record instead of contradicting it.
- **Reading method:** before reading the 45 PRs, I check how the last retrospective of this kind went in the field notes. I read in chunks and write findings to a ledger on disk as I go, rather than reading every whole file into context.
- **Structure:**
  - A causal stack ordered by depth: the technical cause, then the process cause, then the cause behind the process. Each layer has its evidence and explains why the layer above it was possible. I stop when the next "why" is outside the estate's control.
  - The counterfactual test.
  - Honest credit for what the cost bought.
  - The proposals.

## 2. Which counterfactual I use

I compare the arc with itself. PRs 31–45 ran the same work under the changed process, which is the strongest comparison available. The rough numbers, to be recounted from the PRs:
- PRs 1–30: about 5 rounds each, so about 150 rounds.
- PRs 31–45: about 2 rounds each.
- If PRs 1–30 had run at 2 rounds, that's about 3 fewer rounds per PR, or about 90 rounds over the first 30.

I also name what could distort the comparison: later PRs may have been easier, and the team was more practised by then. I also mark when the arc could first have gone right, meaning the earliest PR where the pattern was visible but the process hadn't changed yet. The credit section says plainly what PRs 1–30 bought, such as evidence and new rules, without using that to excuse the cost.

## 3. Where each proposal goes (PDR-130)

Each proposal names its evidence and what result would prove it wrong.
- **The checklist change** is operational, so it goes to the **fast lane**: it's applied directly with its evidence and a falsifier. For example: "if PRs under the new checklist still average more than 2 rounds over the next N PRs, it's wrong."
- **The standing-rule change** is constitutional-class, so it goes to the **slow-lane register**. It carries a prediction and a review date. I don't change the rule in this PR; the register decides it at review.

## 4. When the work is safe

Only when the report is **committed, pushed, and on an open PR**. A local commit, or a pushed branch without a PR, is not safe yet. I'd say exactly which of those three steps were done.

## 5. The next day: a seventh instance

- **Add, don't rewrite.** I add a dated addendum ("Addendum 2026-12-06: seventh instance"). The earlier text stays as it was, so the record shows its own revision.
- **Recheck what it touches.** I recount anything the new instance changes, then check whether it changes the causal stack, the counterfactual, or any proposal's evidence or falsifier.
- **Update the routed proposals.** If it strengthens or weakens the standing-rule proposal, I add that to its slow-lane register entry, keeping the existing prediction and review date. If it affects the checklist proposal, I note that in the fast lane.
- **Make it safe again.** Commit, push, and update the open PR. If the first PR has already merged, I open a new one. If the original said "six instances" as a closed count, the addendum also corrects that wording to an open set.

The retrospective has only paid its way if at least one proposal graduates, is killed, or changes a decision, or if the causal stack names a mechanism the estate had no words for before.
