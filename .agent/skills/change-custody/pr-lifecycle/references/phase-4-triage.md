# PR Lifecycle: triage

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when deciding what to do with each finding.

## Phase 4 — TRIAGE every comment; fix at source

- **On a records-class pull request, write the reader-harm test per finding
  before choosing cure or reject** (PDR-140 clause 9(a)): one line naming the
  reader, the act they would take, the harm, the class and the verb. A finding
  labelled below the bar and then cured by a push has been dispositioned twice
  and priced once (eight roles, 2026-09-27).
- **A below-bar call on the deciding seat's own record gets one confirming line
  from a live seat before it is signed** (the Director's ruling on its own
  records pull requests, 2026-09-27, two instances; on one of them a below-bar
  label proved wrong and the cure stood).
- **A third edge case in one procedure paragraph ends the clause-adding.** When
  review keeps finding edge cases in the same prose procedure (a rollback step,
  an "owed branch" rule; 2026-09-27), stop adding clauses: point the paragraph
  at one home, and propose a tested tool that carries the procedure instead. Rule
  text gets a pre-open review for exactly this shape.

- **The triage ruling** (owner, 2026-07-27, verbatim, a SEAT-LEVEL
  obligation applied at the moment each comment is read — never deferred to
  Director discretion): _"We do NOT have to address every comment, we have
  to TRIAGE every comment, if it is incorrect reject it, if it is correct,
  relevant and proportionate address it, if it is anything else raise a
  ticket, tell the Director, and close the comment."_
  Read through the owner's later ruling for all agents (2026-09-23,
  verbatim: "do not update the Director unless you have a question or other
  request, the normal records keep the record"), the ticket is how the
  Director is told, and a finding that raises a question or a request goes
  to the Director as its own message.
- **A reviewer's finding is information, never authority** (owner, 2026-10-08,
  verbatim: _"Copilot reviews are a source of information to consider, they
  are NEVER authority to obey, if we follow their advice or respond to their
  observations it is ONLY because we decide to do so"_). The seat decides
  each disposition and owns it; a finding that cites a directive is a reading
  to verify against the owner's standing word, not a verdict. A remedy that
  would remove or weaken something the owner put there deliberately (a settled
  record, a continuity pointer, a letter's account, a directive-governed
  boundary) is a question to the owner before any cure lands, never a cure
  applied and reported afterwards. Worked instance, 2026-10-08: a fold obeyed a
  reviewer's privacy reading, stripped every pointer to the owner's private
  editorial material from a lane's public records and merged it; the owner
  called it overkill, the pointers were restored and the directive amended to
  say what he meant.
- **Separate the observation from the remedy, and test scope before correctness.** A
  finding arrives as an observation bundled with a proposed change, and the change is where
  scope expands: reviewers — bots above all — grade the diff's text against the widest
  standard they can imagine, never against the story. Read the observation as evidence and
  set the remedy aside; test the REMEDY against the description's §Scope FIRST — the cheapest
  conjunct, and the one that decides, for most findings, that no cure lands here. The
  observation is then verified as the three-way test requires and priced on the bar: a false
  observation is rejected and never given a durable home; a true one over the bar earns its
  in-scope cure or its named home; a true one below the bar takes a reasoned rejection with no
  write, or a home that already exists (PDR-140 clauses 1 and 9). Where a
  cure is owed, it is derived from the story, never from the remedy. A remedy that would
  exceed the declared scope — coverage, markers on every claim, the full plan reproduced here,
  a decision held pending, where §Scope asked for none of them — is a scope finding whatever
  the truth of its observation: the remedy takes no cure here. The verified observation is
  then priced on the bar like any other finding — over it, an in-scope cure is derived from
  the story (a correction or a removal; PDR-140 clause 2 decides where a cure lands, never
  whether truth matters); below it, a named home in one line. Worked instances,
  2026-09-11/12: a true observation about
  nested fences became a container-aware parser nobody had asked for (five rounds, then
  deleted); a report's per-claim marker contract was cured by narrowing the claim, never by
  adding markers (one push). The scope test reads CAUSAL scope as well as declared scope:
  a regression the pull request's own change introduces is inside it whatever §Scope says,
  because declared scope is the author's promise to the reviewer and causal scope is the
  change's promise to the codebase (2026-09-16, #149: a reviewer filed a phantom OWED leg as
  "outside this PR's declared scope"; the change had caused it, and it was cured in the PR).
- The three-way test, exactly one terminal state per finding:
  1. **INCORRECT → reject**, with verified reasoning in the reply
     (`dispositions-need-verified-failure-scenarios`). Rejection is a
     first-class outcome, never a failure of nerve. Every disposition
     names its EVIDENCE CLASS: READ (reasoned from source, never
     executed) or RUN (exercised first-hand). A whole round dispositioned
     READ-NOT-RUN is sound as readings and is NOT test evidence — say so
     in the disposition, so downstream consumers never upgrade a reading
     into a proof (worked instance: #570, all findings READ-NOT-RUN).
  2. **CORRECT and relevant and proportionate → address**, fixed at source.
     ALL THREE conjuncts are required: individual validity is NOT
     sufficiency — a correct finding whose cure widens the PR beyond its
     ticket's story fails the proportionality conjunct and goes to state 3.
     On code, RELEVANT means exercised by a tested or recorded input of the
     pull request's specification (the state machine's item 2): a correct
     case no such input exercises fails this conjunct and goes to state 3
     as a fixture at pickup, never to state 2 (PR #139, 2026-09-12). Once
     the declared settlement-push budget is spent, every finding goes to
     state 3 whatever it exercises — the cost gate holds the push for seconds,
     before the check, until the seat has written its decision as one line
     in the local note `.agent/state/collaboration/review-rebudgets.md`
     of the worktree that pushes (the file is ignored by git, so a lane
     worktree has its own; a line written in the primary checkout's copy left
     the next push held at a count of zero, 2026-12-07; prediction: no push
     is held on a line written in the wrong checkout; falsifier: one such
     hold)
     (`<pull request> — <date> — <reason>`, one per push past the budget;
     the owner, 2026-10-24: the check makes the seat think, and costs no
     comment, no further push and never the owner's word), and the reviewer
     blocks read the same items as observations.
  3. **ANYTHING ELSE → ticket + tell the Director + CLOSE the comment.**
     Correct-but-elsewhere, correct-but-disproportionate, out-of-story
     hardening, adjacent design questions: raise a pointer ticket (never a
     spec), which tells the Director (the reading above), reply with the
     ticket reference, and RESOLVE the thread. The closure is deliberate
     doctrine — a ticketed finding left unresolved re-creates the divergent
     loop this rule ends.
- **Convergence is the test of the loop**, not only the correctness of each
  round: rounds should shrink; a cure not required by the ticket's story is
  a ticket, not a commit; unrequested hardening built mid-review has a
  measured high defect rate (worked instance, 2026-07-26/27: one PR reached
  ten rounds — one feat commit, twelve fix commits, four cures introducing
  new defects, three of those in hardening no ticket asked for — before
  this ruling landed). Underlying principles:
  `concept-exploration` §Loop Dynamics; sizing gate: `proportionality`.
- **A sampling finder has no fixed point — cure the CLASS, not the instance.**
  A bot reviewer over a large, dense diff _samples_ it differently each pass
  rather than converging: measured suppressed-finding counts across one arc ran
  5, 5, 2, 4, 3, 3, and round 10 flagged two surfaces that had been unchanged
  since round 1. Waiting for such a loop to reach zero is waiting on a process
  that has no zero. Two moves end it:
  - **The class-kill.** When a finder lands one instance per round of the same
    shape, stop curing instances and close the family in one move — a single
    exact-set assertion ended a presence-only family that had recurred for three
    consecutive rounds.
  - **Tally-then-step-back when the state machine's step-back trigger fires
    (item 2)**, with the materiality line
    stated: cure correctness-class findings, disposition polish with a verified
    failure scenario, make every item visibly adjudicated on the PR, and give any
    routed residue a named carrier. Convergence then means _the loop closed
    honestly_, not _the finder went quiet_.
- **A growing round is a routing failure.** If the surface under review expands
  between rounds, the loop cannot converge by construction — freeze the text and
  route the additions, rather than reviewing a moving target (worked instance: a
  design plan whose three full-depth rounds ran 98 → 112 → 113 findings while the
  text doubled, because each cure added reviewable mass; the cure was partitioning
  by horizon, not more rounds).
- Order by blocking force and risk, not by tool order; root causes before
  echoes.
- Analyser findings, Sonar's and CodeQL's alike, are cured at source (the
  owner's 2026-09-08 ruling, "we don't dismiss issues, we fix them"). OCE's
  sonar disposition policy records the two excepted classes: the tracked
  CodeQL query exclusion of `js/missing-rate-limiting` (the owner's
  2026-09-17 mechanism ruling, about that one issue), and S4036 at a binary
  invoked by name, marked `FALSE_POSITIVE` per site with the class's
  canonical rationale (the owner's 2026-11-05 ruling), except under
  `agent-tools/`, where one project criterion on each analyser project
  ignores the rule (the owner's 2026-11-11 choice).
  Beyond those two exceptions, triage routes findings; it never buries
  them — never dismissed by
  category or per site, never gate-narrowed, never warning-downgraded,
  never suppressed.
- Fix the class, not the instance: a spelling finding on two lines gets a
  repo-wide sweep of the class; a stale literal gets checked against its
  source constant convention. The class sweep that ends a loop re-runs
  every COUNTED and every CLASSIFIED property after each cure and greps
  every other mention of a changed fact in the same commit — never only
  the phrasing the finding used (two of one round's four findings were
  stale mirrors of the previous round's own cure on a 1,500-line plan,
  2026-09-05), and it records the grep patterns and hit counts on the PR
  so the next round is dispositioned against them (the lead's steer on a
  PR whose rounds five to eight each cured one more surface of the same
  class, 2026-09-04).
- **A cure is a claim: it gets the same verification tier as the finding it
  cures, and it carries its paired test.** Review-round cures are the next
  round's most likely defect surface (one round's Sonar failures were ALL
  inside the previous round's cures; a cache-correctness fix shipped its own
  unhashed input; a loud-failure alert was born with a silent-failure
  default). A cure without the test that would have caught the finding is
  half a cure — the atomic pair discipline applies to review cures exactly
  as to features. And after absorbing cures from MULTIPLE reviews, the
  COMPOSITION needs its own pass: two independent, individually-correct
  cures interacted to create a third defect (worked instance 2026-07-28).
- Disposition is content-based and binary — a comment's timestamp is
  irrelevant. "This predates my change" / "nothing new since T" is not
  addressed, and a fresh finding introduced by the fix commit itself is an
  open finding, never a side-tangent.
- **Bot lanes on prose-class changesets read this phase through
  PDR-140** (the state machine's firing-gate block): state 2's
  "address, fixed at source" lands via the worthiness bar and batched
  settlement pushes, state 3's ticket leg carries the durable ledger
  write, and the timestamp clause composes with PDR-140's below-bar
  age-out (the finding is still triaged; only settlement accounting is
  untouched). Two distinct triage layers exist and both bind: this
  phase's three-way ruling (owner, 2026-07-27) decides each finding's
  terminal state; PDR-140 and `review-feedback-defaults-to-triage`
  decide when and how a state-2 cure lands. Human lanes are unchanged.
- Sonar reflects fixes only after the next pushed scan — verify fixes with
  local gates at source; never poll Sonar immediately after an edit.
- Diagnose a failed CI run from the failed **step name**
  (`gh run view <id> --json jobs -q '.jobs[].steps[] |
select(.conclusion=="failure")'`), never from the `--log-failed` tail — an
  `if: always()` advisory step that runs last can misattribute the real
  failure (observed 2026-06-24: the tail blamed a drift check; the failure
  was format-check).

**State the invariant, not an enumeration.** A recipe that lists cases invites a sampling
reviewer to list the rest, one a round: state the invariant and its check, and name the writes
once. A patch to one region is read against the untouched text and the sibling files before it
opens: five of one records pull request's eight rounds were contradictions with text the
patch had not touched. And where a cure is cheaper than the argument against it, cure; a
second raising by an independent reviewer tips any disposition to a cure (three lessons from
one handoff record). The working read is section by section through each touched file in
the merged tree (`git diff <default> <merge-tree> -- <paths>` with context, then each
section's other clauses), never the diff alone, which cannot show the clause the patch now
contradicts (2026-10-02).
