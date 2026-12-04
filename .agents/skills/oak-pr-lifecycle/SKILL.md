---
name: oak-pr-lifecycle
description: "Take a pull request from before opening to merged: description, review harvest, triage, settled rounds, the merge door. Use when opening, shepherding, reviewing or merging one. Not for the commit itself (commit)."
---

<!-- Generated from `.agent/skills/change-custody/pr-lifecycle/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# PR Lifecycle

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Open a pull request and shepherd it to merge-ready: reviewer-facing description, full-surface harvesting (GraphQL review threads, all comments, all checks, Sonar issues), root-cause-first triage, budgeted watching, re-fetch after every push, and an honest truly-green merge — all checks green, every thread resolved, normal non-admin merge. Use whenever a branch reaches PR closeout or an open PR needs driving to live.

**Governance**: executes the first slice of the `pr-lifecycle-skill` strategic
plan (owner-requested). Operationalises
[`pr-comments-resolve-and-recheck`](../../../.agent/rules/pr-comments-resolve-and-recheck.md),
composes with the [`commit` skill](../../../.agent/skills/change-custody/commit/SKILL-CANONICAL.md) (which owns
landing commits), [`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md) (which
owns the branch/worktree lifecycle around the PR), and the
[`review-feedback-defaults-to-triage`](../../../.agent/rules/review-feedback-defaults-to-triage.md)
per-finding discipline. Every gate constraint here inherits
`never-disable-checks` and `all quality gates blocking, always`.

The one-sentence contract: **a PR is done when it is live** — opened is not
done, green checks are not done, "ready for review" is not done; done is
merged with every finding genuinely settled. Standing down (closeout,
claim-close, monitor-stop) while the work is unmerged is the error: a
feature branch with an open PR is one cleanup away from gone, and a merge
gate — settled-state, or owner signoff where a surface reserves it — is a
gate, never a handoff of ownership.

Standing merge doctrine (owner verbatim, 2026-07-26/29): **a green and clean
PR — CI passing, no unresolved comments — merges without owner approval**,
and any resulting problem makes recurrence-prevention the immediate
priority. At genuinely-settled (the full merge gate, item 5 of the state machine
reference), the seat
executes the merge itself under bot identity (REST merge-commit method,
never squash). Freeze-bound surfaces and anything a rule explicitly
reserves to the owner remain outside this grant. The dual discipline: a
gate nobody can NAME is an INVENTED gate — a reviewer listed on a Linear
issue is not a PR merge gate, and holding green work on an unnamed gate is
the inverse failure of merging past a real one (owner ruling, 2026-07-30);
a verdict that a gate exists carries its counter-consideration, and an
owner-constitutive reading goes to him as a card.

One stacked-PR mechanic that bites at open and at retarget: **a base
retarget fires no `synchronize` event, so required checks do not re-run**
and the PR can sit green-stale or pending forever. The cure is an empty
commit on the head branch (`git commit-tree` against the same tree, push),
touching no checkout. A second stacked-PR mechanic bites at the merge
boundary, after every review round is spent (measured first-hand
2026-08-11): on native GitHub stack members the synchronous REST merge
endpoint answers 403 ("use the asynchronous merge endpoint") even at a
settle-ready verdict, base edits answer 422, and the vendor's only
stack-merge instrument is a CLI cascade under ambient credentials — which
the bot-identity rule forbids. If PRs are stacked for review ergonomics,
plan the merge boundary from the start as stack dissolution plus sequential
bottom-up merges on the standard bot path; never discover the 403 at
settle.

## What a PR is (the intent under every phase below)

**A PR is the structured conversation through which a proposed change earns the
right to become shared truth — and the durable record of that earning.** `main`
is the only durable home; the PR is the airlock between one seat's view of the
system and everyone's system, and the review conversation is not friction on the
way through the airlock — it IS the airlock. Consequences the mechanics below
assume but cannot themselves supply (owner correction, 2026-07-08, worked
instance: a seat reported "MERGEABLE" as progress while threads sat unresolved,
then posted a disposition reply un-gated on its own verification — a false claim
into the permanent record):

- **Every comment is a claim entitled to full epistemics** — verify, adjudicate,
  integrate or refute with evidence. _Resolved_ is the outcome of that
  treatment, never the goal; racing resolution inverts the artefact.
- **While a PR is open, the conversation IS the work.** A reviewer finding is a
  bug report against the proposal — session priority #1, ahead of new work. A
  push changes the proposal, so the entire review surface is stale the moment
  it lands: re-harvest and disposition before reporting anything.
- **The record outlives the merge.** Description + threads + dispositions are
  how future readers (and agents answering from PR history) recover _why_ the
  change is what it is. A false disposition reply poisons that well permanently
  — gate every reply on its own verification, and VERIFY description edits
  actually stuck (bot summary re-appends can silently mask a failed edit).
- **"Mergeable" is a git-graph fact about ancestry, not readiness.** Readiness
  is a property of the conversation: every thread dispositioned with evidence,
  every check green, the description true of the _current_ diff, the record
  coherent for a reader who was not there. Report in those terms.
- **The PR exists to structure shared attention** so nobody has to chase state;
  making the owner chase threads defeats the artefact even when the diff is
  perfect. When a pull request merges, the seat tells the owner it has
  merged, at that moment; a session that arrives after the merge and finds
  the owner not yet told tells the owner then.
- Drawing a human colleague's attention to a pull request, by a review
  request, an assignment, a mention or a question to them, is the owner's
  call at every phase, never the seat's
  ([the description reference](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md)).
- **The open-PR count is a standing objective at zero, kept there by
  LANDING** (owner, 2026-09-03, verbatim: "a secondary but important goal is
  always to work to reduce the total number of PRs to zero"; sharpened
  2026-09-06: "landing work that is in a non-draft PR is a priority"; under
  the work-in-progress limit, owner 2026-09-26, no PR other than a repository's coordination PR
  opens while the count is at the limit, by Phase 7's work-in-progress
  bullet; restated 2026-09-25, relayed verbatim by the Director: "shoot for
  zero open PRs for both repos via the proper quality and merge processes,
  use all appropriate skills", which the Director read as a direction and
  not a deadline, every door keeping its full process). A non-draft
  PR is its seat's landing priority over starting the next unit; drafts are
  inventory a seat may hold; the count is reported at every checkpoint and acted
  on at every boundary — merged when green and clean, closed with its
  reason, or owned with a named seat and a next step.
- **A review lane's deliverable is the review ON the PR, and a review of a PR
  lands on that PR's branch.** Post the first typed, first-hand-verified
  finding on the PR as soon as it exists and say what follows; the report,
  the node, the thread record and the panels are the record, never the gate
  (owner, 2026-09-06, after ninety minutes of plan, fleet design, census
  scripts and continuity artefacts: "there is not a single review on the PR
  from you so far"). A record about an open PR — a review report, its node,
  its rows — lands on that PR's branch, pushed as the bot under the PR's own
  review contract, never as a separate PR into the base (owner, 2026-09-07,
  after re-basing such a PR by hand: "I never wanted the review in a
  separate PR, that is of very little use, you should have added your work
  to 66 in the first place"); "never push to the reviewed PR's branch" was a
  seat's borrowed etiquette, never doctrine, and the owner's own act on their
  PR is authority. When the reviewed branch is behind the base, sync it in
  the same push. And the lane stays denominated in the review of the
  object's substance — chapters read, findings made — not in the apparatus
  built to review it (owner, 2026-09-07: "Your one job was to review PR 66,
  have you done that?").
- **A remote branch without a PR is not safe.** Closing a PR is never a
  preservation move (owner, 2026-09-04, verbatim: "a remote branch without a
  PR is NOT considered safe, the work will rot or be orphaned, if it is
  worthwhile then it stays open"). The PR is the visible index and the merge
  vehicle; a bare branch is invisible inventory that decays. Never present
  "close, branch preserved" as a disposition: judge the work's worth —
  worthwhile work stays open as an owned lane (sync, gates, first-hand review,
  settle, merge); worthless work closes with the reason and its branch goes.
  The earlier form of the same ruling (owner, 2026-07-26, on a "preservation
  draft" PR that went from frozen reference to conflicting to owner card in one
  day): "work sitting on a branch is not 'preserved', merged work is preserved,
  if it is valuable we find a way to merge it, if not we delete it." A branch
  is a decaying claim, not a home; "frozen for reference", "parked" and "kept
  for pickup" are not dispositions. At a seat's closeout a checkpoint-mandated
  tracked artefact reaches its safety floor as an open DRAFT PR (remote,
  discoverable, merge-vehicle attached) — never local preservation — and the
  draft still owes a merge-or-delete disposition afterwards.

## Where the rest is

Each phase and the review-round state machine is a reference file. Read the one for the point you are at, in full, before acting at that point.

| Read | When |
| --- | --- |
| [`references/phase-1-before-opening.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md) | Before a pull request is opened |
| [`references/phase-2-description.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md) | When opening a pull request, and whenever its title or description is written or changed. It also holds how the automatic review at open is harvested and how a cure is checked before its commit |
| [`references/phase-3-harvest.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-3-harvest.md) | Each time review feedback is read, which includes after every push and before any statement that a pull request is ready |
| [`references/phase-4-triage.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-4-triage.md) | When deciding what to do with each finding. The form a disposition reply takes is in the state machine file |
| [`references/phase-5-watch.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-5-watch.md) | When waiting on checks or reviewers |
| [`references/review-round-state-machine.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md) | When a review round opens, settles or is skipped; before any re-request of a reviewer; when writing a disposition reply; and before the merge, for the full merge gate and how to read reviews and deletions |
| [`references/phase-6-after-push.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-6-after-push.md) | After every push to an open pull request, a push that fixes a finding included, before saying anything about readiness |
| [`references/phase-7-merge-ready.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-7-merge-ready.md) | Before calling a pull request ready, at the merge, and after it: this file holds telling the owner at the merge and deleting the merged branch with `merge-bot retire`. Also before opening a pull request that starts new work, for the open-count limit |
| [`references/phase-8-after-merge.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-8-after-merge.md) | After a pull request has merged, together with the merge file above for the branch deletion command |

## Failure modes this skill exists to prevent (all observed)

- REST-only comment reads declaring "no comments" over unresolved inline
  threads and a failed quality gate.
- Truncated comment skims triaged as "noise".
- Ready/merge-ready declared without re-fetching after the latest push.
- Findings dismissed by timestamp ("predates my change") instead of
  dispositioned on content.
- A failed check's downstream echoes debugged before its root cause.
- A Sonar gate treated as an opaque red badge instead of an issue list to fix
  at source.
- Tight `gh` polling loops in place of the budgeted watcher.
- A merge fired between "zero unresolved verified" and a composing bot
  round binding to the tip (PR #390, 2026-07-16) — NARROWED, not
  eliminated, by the state machine's reviewer-leg states and round-owed
  gate (items 3–4): the explicit merge stays a check-then-act step, so
  Phase 8's post-merge harvest remains an obligatory recovery, never
  optional.
- Eight fix-rounds shepherded one-by-one with no per-round tally, so
  non-convergence never surfaced as a signal (PR #390) — cured by the
  state machine's tally store + step-back trigger (item 2).
- An armed auto-merge waiting forever on a required status context that
  nothing posts any more, misread as a merge mystery (PR #391, 2026-07-16:
  the required SonarCloud context was absent from every commit including
  main's) — cured by the Phase 7 never-fires recognition: check main for
  the context, then surface the governance gap to the owner. (Arming was
  struck in that era and later RE-PERMITTED at settled-READY under a
  Director grant — PDR-131, 2026-07-20 — so this mode can recur; the
  never-fires recognition applies to any armed intent, alongside the
  item-5 arm-staleness disarm duty.)
