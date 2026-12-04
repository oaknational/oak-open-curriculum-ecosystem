# PR Lifecycle: the description

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when opening a pull request, and whenever its title or description is written or changed.

## Phase 2 — Open with a reviewer-facing description

Where the repository's PR label ledger defines no fleet-authorship label, this
step has nothing to apply (this repository, 2026-09-24). Otherwise every PR
created under the owner's identity or the fleet bot carries the
repository's fleet-authorship label at creation (`--label` on the create
call, or the API equivalent; the label and its meaning are in the PR label
ledger under `docs/engineering/`). Owner standing word (2026-08-11): "PRs are
getting created without the jimbot label, if a PR is created with my identity
or the jimbot identity, it needs that label." The label is the filter that
separates this estate's PRs from other authors' on a shared repository; a
PR found without it is labelled at sight. `merge-bot pull-request open` adds
the labels the clone states in `pullRequestLabels` of its own, untracked
`.github/merge-bot.json`, so on a clone configured that way the label needs no
separate step; the label follows the clone's bot and not the tool (owner,
2026-11-23: the label is "just for my bots", never for "any checkout that
happens to use the merge bot"). Check the result names the label on the new
PR; a clone whose config states none adds none, and there the step is by hand.

The description states the change's sign-off class, with its reason in one
sentence, per
[`production-change-sign-off`](../../../../rules/production-change-sign-off.md):
A (no production effect), B (a production code path with no intended change
in behaviour, its proof named), C (a trust, privacy or request-path boundary)
or D (a major version or rewrite on a production path, which is a ticket and
not a pull request). The class is read from the call sites: which app runs
the changed code. It decides at Phase 7 whether the ordinary merge path is
enough.

Request no HUMAN reviewer at open or at any later round without the owner's
express word (owner standing rule, 2026-08-13: "don't request matt as a
reviewer, don't tag anyone in a Linear ticket without my express request").
Review requests and ticket mentions fire notifications at real people;
pulling in a colleague's attention is the owner's call, never an agent
default. Bot reviewers (Copilot, the Codex connector) are requested under the
review request policy below; an owner-named exception binds for that instance only.

Read `.github/pull_request_template.md` and fill it as a **communication
artefact for reviewers**, never a file list: what changed, why it matters,
what reviewers should focus on, what was deliberately left out, and what
evidence supports merge readiness. Update the description whenever the review
story materially changes (a reshaped scope, a new commit class).
**The description's §Scope is the review contract; on a prose- or records-class changeset
it carries the intake declaration** the state machine's §Response pricing block names as
the declaration's home. It is a step of OPENING, not of the first review round, because
reviewers read the body: a scope and a bar stated there bound what they propose. A pull
request PDR-140 governs that lacks it has no bounded loop until it exists (a code-class
pull request is bounded by the review-round transitions and declares no intake): the
2026-09-11 coordination fold (PR #135) opened with a narrative body and no scope or intake,
and ran five rounds and thirty-eight findings on records before the declaration was posted
late. A records changeset is also pushed at waypoints, never per event: records commit at
each state change, the push follows a landed merge or a shape change, and the review is
requested at most once per settlement push, and only for a stated reason (a pure sync
push requests nothing; the merge-bot
reference carries the rationing); on 2026-09-13 a records pull request pushed per event
drew five rounds, each finding the next stale line.
For a code-class changeset the writer's docblock states the CLOSED contract
before the first push (a worktree lane's draft PR is created by that push, so the
description cannot precede it) and the description copies it at PR-open — what a
target may be, what a flag may be — so reviewers read a contract rather than
discover it a case per round: on
2026-09-06 rounds two to four of a containment-writer review were one contract
specified case by case. A review OF a pull request lands its records on that
PR's branch, never as a separate PR into the base (on this fork every PR branch
is the bot's to push; for a PR whose head the reviewing seat cannot push, the
review lands as review comments and a signed premises comment on that PR); a
separate record PR only at the owner's word (owner, 2026-09-07,
verbatim: "I never wanted the review in a separate PR, that is of very little
use, you should have added your work to 66 in the first place").

**The docs-only class is decided per path, never per directory.** `.agent/`
holds executables beside its prose (hooks, scripts, skill scripts), and a change
to one of those is a code change whatever directory it sits in (a finding on a fold
merged on 2026-09-21).

**Review request policy.** A pull request has one review before it merges
where its complexity justifies one (the owner, 2026-11-22: "only one review
is mandatory, and only then if the complexity of the PR justifies it,
further reviews are strictly on a value basis"). `merge-bot merge` refuses
a pull request nobody has reviewed unless the seat gives its reason for no
review in a file (`--no-review-reason-file`), which the tool posts on the
pull request before it merges. Where
the repository's automatic review at open has arrived, that is the one;
where none has, the seat requests one, and "no review yet" is the stated
reason. Any further review — Copilot's, Codex's or any other vendor's on
the pull request — is requested only for a stated reason, never
automatically; the owner's words of 2026-10-27: "only request co-pilot
reviews or other agent reviews when you have a good reason, don't do it
automatically, they are expensive." The policy binds
pull-request reviewers only: the estate's own sub-agent reviewers
(`code-expert` and the roster the `invoke-code-experts` rule names) are a
different instrument under that rule's own terms (the owner, 2026-10-28:
"there is a difference between subagents and PR reviewers"). The repository's own
automatic review at open arrives unasked and is harvested like any other.
After that, a reason is a diff the seat cannot account for first-hand: a
vendor fact asserted unread, a boundary or parser the seat did not test
red-then-green, seat-written doctrine whose premises were not checked
first-hand (every vendor round on such doctrine found a true defect,
2026-10-02), a change whose shape the seat doubts — stated where the
request is made. An intermediate cure push, a pure sync, a push the seat
has read and tested, and the passing of a round are never reasons.
A pull request the seat does not merge on a stated reason, a docs-only one
among them, needs one review of any of its commits before it merges. A
reviewer's leg reads UNOWED on a tip after the commit they reviewed, with no
round asked of them since (state machine item 3), and the round settles on
it; the leg is OWED only while a review of that tip is due and has not
bound (§merge boundary). Suppressed findings are Copilot's own low-confidence
bucket: the burden of proof is REPRODUCTION before cure — a non-reproducing
finding gets a reasoned decline with the falsifier recorded, never a
speculative cure or a silent skip. Reading the suppressed block and giving
each finding a disposition in the §Disposition format below is the merging
seat's own act, done before it calls `merge-bot merge`, which reads checks,
threads and reviewer legs (the owner: "if they are low confidence findings
then ignoring them is a valid approach", so a reasoned decline is a
complete disposition). Two scope facts: the Copilot-review
ruleset does NOT bind `.design-sync/`, `.agent/plans/`, or
`packages/design` doc paths (confirmed on PR #536's timeline — zero review
fired), so absence there is configuration, not a skipped reviewer; and a
claude[bot] review SKIP is a spend-limit signature, not a blocker — an
organisation review-overage exhaustion is a capability ceiling to note,
never a gate to wait on. Request mechanics: the bot asks with
`merge-bot pull-request request-review --pr <n>`, one call to the pull
request's own Copilot review endpoint, and the timeline shows
`review_requested Copilot` in the bot's name within seconds; a call made
while a review is pending is refused. Verify on the timeline, never on the
response or the requested-reviewers list. A third scope
fact: Copilot has a changed-file ceiling and says so — on a sibling
repository it posted only that 544 files exceeded its review limit, naming
the limit itself (2026-08-08). Key the fallback to that explicit refusal on
the PR, never to a file count assumed in advance: a pull request Copilot
has refused for size gets a different verification story, because its
silence there is a capability ceiling, never a clean review.

### Title and description are CLAIMS about the diff — derive them from it

**A description cannot check the artefact it describes.** Both come out of the
same pass, so their errors correlate: re-reading your own summary confirms the
summary, never the change. Only a derivation from the diff, performed as a
separate act, catches a divergence — which is why these are caught from outside
the authoring context and never by the author re-reading.

So before opening, and again after any push that reshapes the diff, **derive
the change class mechanically and make the title name the most severe thing
actually present**:

- **Version changes** — compute the semver step per changed dependency from the
  diff, never from the intent you began with. **Any major bump belongs in the
  title.** A pin's trailing `# v1.2.3` is itself a claim: resolve pinned SHAs
  against the upstream tag rather than trusting the comment.
- **Scope** — files, workspaces, or surfaces the diff touches that the title's
  framing does not cover.
- **Removals** — anything the diff deletes that a reader of the title would not
  expect to lose.
- **Invariants and tool behaviour** — table each invariant the description
  states ("counted", "never", "only") and each tool behaviour it names against
  every code site that binds it (each arm, each consumer) and the assertion or
  predicate that holds it there; when an exclusion is added beside an existing
  one, the existing one's consumer list is the site list. A claim-bearing
  changeset (records, doctrine, a description stating invariants) also gets one
  context-free verification pass against its sources and code before it is
  published; the pass replaces post-push rounds and never adds to them, and a
  changeset with no stated claims skips it. Worked instances, 2026-09-16: #149's
  round one found a counted invariant unasserted in two arms and a regression in
  a consumer its own file enumerated, and pre-publication passes caught about
  eighteen claim errors in one wrap's records and seven in a retrospective's
  citations. Prediction: claim-class findings in round one become rare on
  changesets that ran the pass; falsifier: such a changeset still draws three or
  more rounds of claim-class findings, or the pass costs more than the rounds it
  replaced. **A text cure's sweep reads outward, not only at the cited line**: the
  corrected claim across the whole branch (in other words and in other files), the
  surviving sentences in the same file that teach the model the cure withdraws, and the
  governing texts of any act a new sentence prescribes. On the first run of this pass
  (#152, 2026-09-17: 31 claim errors before publication), round one still raised five
  over-bar findings, three of them this class — a new push instruction that skipped the
  Work-cloud route its identity rule evaluates first, a withdrawal banner above surviving
  instructions, and a cured tool claim repeated in a continuity record.
  The sweep binds an authored re-truing as much as a review cure: on #153 a re-truing
  written before this paragraph existed left five sentences in the same files teaching
  the model it withdrew, and they were five of the doctrine group's nine findings.
  Two further verifier lenses, from the classes the pass did not reach on #153 and #155
  (2026-09-17 to 2026-09-19): **an amendment's neighbours** (after amending a sentence in a
  record or a decision, grep the same file and its sister records for the old claim's nouns;
  nine of #155's fifteen pre-publication findings were unchanged siblings of text just
  amended), and **a mechanism claim is read against the code** (a sentence saying what a
  tool does is checked at the tool's source, not at its documentation). When one sentence
  is about to be amended a third time, stop and re-read the whole passage against the
  mechanism's source first: four of #155's eight review findings were on one sentence of
  one decision, each cure drawing the next.
  A changeset that lands a corrected direction (an owner ruling that renames a category,
  withdraws a shape or reverses a reading) opens its pass with the two-list sweep of
  [`no-tombstones-for-removed-ideas`](../../../../rules/no-tombstones-for-removed-ideas.md)
  §Corrected Directions, run estate-wide by the OLD name before any verifier reads: every hit
  is residue to re-true or a fact to harvest, and the sweep's range is the whole estate.
  Worked instance, 2026-09-20: the no-IO test invariant's landing searched
  the eight files it changed and their citers; 22 of the fold's 34 review findings were
  residue in the next rings (a reviewer template, two ADR bodies, four docs, a rule), found one
  ring per round. Falsifier: a changeset that ran the sweep still draws two rounds of
  residue-class findings.
  A cure is a new claim and gets the same check at source as the text it replaces, before
  its commit runs: on the same fold three of the author's cure sentences were wrong when
  first written (a "Phase 4" that is step 8, "the existing smoke suites" that is one suite,
  and `request(app)` relabelled as an E2E check), each caught by that check or by a reviewer.

Worked failure (2026-07-26, PR #557): a PR titled _"action pin bumps"_ carried
`github/codeql-action` v3 → v4 and `slackapi/slack-github-action` v3 → v4 — two
majors, one on a required status check, one on an alert path `if: failure()`
that no CI run exercises. The diff was correct and the pins were genuine; the
title simply did not say what was in it, so two majors read as pin maintenance.
It surfaced only because a reviewer read the diff instead of the description.

**Reviewers inherit the duty inverted**: never take the title or description as
the statement of what changed. Derive the change class from the diff first, then
read the description as a claim to be checked against it. A description that
undersells its own diff is a finding to raise, not a formatting nit — it is how
an unreviewed major reaches `main` on everyone's assumption that someone else
had already looked.

**The scope a change causes is in scope, whatever the description declares.** A change that
makes a sibling site wrong has caused that defect, and curing it belongs to the pull request
even where the declared scope stops short of the site (2026-09-16: a reviewer called a
regression the change introduced "outside the declared scope"; three independent checks agreed
it was the pull request's to cure). Before review, take each "counted", "never" and "only" in
the description and find the assertion that holds it in the diff: a promise no test holds is
the next round's finding.

**A pull request authored in a cloud environment is marked ready by the owner**, or by a seat
only after the owner's stated acceptance (a Director's ruling, from a thread record).
