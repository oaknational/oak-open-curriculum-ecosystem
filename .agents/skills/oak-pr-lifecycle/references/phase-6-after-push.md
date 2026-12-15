# PR Lifecycle: after every push

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this after every push to an open pull request.

## Phase 6 — After EVERY push, re-fetch; resolve only what is settled

- Bots re-review each push asynchronously: **"0 unresolved" is a moment, not
  a state.** Re-fetch `reviewThreads` and checks after every push and again
  at the instant of any ready/merge-ready declaration — a finding can land
  seconds after your last look. Marking a draft READY is itself a
  reviewer-discovery boundary: reviewer assignment fires anew at the
  transition, so the timeline, requested reviewers, review rows, threads and
  checks are re-harvested immediately after it — "zero current threads"
  before readiness proves nothing about the reviewer set (a late review
  arrived after a ready-marking on another Practice repo, 2026-08-09).
- **Every push dismisses a standing approval** where the base ruleset carries
  `dismiss_stale_reviews_on_push: true` (read first-hand on 2026-09-02, PR #950: a
  doc-only push dismissed an approval given minutes earlier and the PR went back
  to waiting on that leg with no thread to show why). Where a surface reserves an
  approval to the owner, land the complete batch — disposition edits and
  description true-ups included — before asking for it; an approval that vanished
  after a push is this setting firing, never a reviewer's change of mind. Read the
  live ruleset for the current value; the observation is dated.
- Reply to each thread with the fix evidence (commit SHA + what changed),
  then resolve it. "Resolved" is a settled-concern state, never a button
  clicked to clear `mergeStateStatus`.
- **On an OWNER-AUTHORED branch, the author is the most likely concurrent
  writer** (two collisions in one lane, 2026-07-24, #515): re-fetch the
  branch tip immediately before opening the commit window, not just at
  grounding. On any non-fast-forward rejection, STOP external writes and
  read the incoming commits' AUTHORSHIP first — owner commits mean a carded
  owner-version-wins reconciliation (semantic union, named surviving
  deltas, history preserved via merge), never a mechanical merge-and-push.
  Hold thread replies until the push lands, so no external record ever
  cites a superseded commit — the held-replies discipline saved both
  rounds.
- **Silent-wait sweep after every push (PDR-132)**: read each expected
  reviewer's leg on the new tip. A leg `pr state` reads SATISFIED, exactly
  or by content after a pure sync (state machine item 3), needs no request;
  an OWED leg is one a review of the tip is due on and has not bound; a push
  does not re-request, and a request on the new tip is made only for a stated
  reason (Phase 2's review request policy, 2026-10-27), never to fill the
  leg; a leg `pr state` reads
  UNOWED (the reviewer reviewed an earlier commit and no round is asked of
  them since, item 3) needs no request
  and settles, so request it only when a review of that tip is wanted, and
  once a request is made the merge is not attempted until the request is read
  back on the `reviewRequests` surface: a request not yet registered reads as
  nothing asked, and the leg reads UNOWED in that minute. The request is
  CONDITIONAL on the tip the front door will verdict: Copilot reviews
  the first push and any tip it is requested on, so a request made for a stated
  reason is made on that tip — a request on an intermediate
  head that a held cure, or a sync that changes the pull request's own
  diff, will supersede is spent for nothing
  (first-hand 2026-09-10 on #108, #114 and #116). The same sweep names a
  shepherd for every open PR: threads with no owner are the same disease.
  The sweep's third leg is **review-round liveness**: the outstanding
  review request is the measured signal that a round is in flight. It is
  read from the GraphQL `reviewRequests` connection, the one surface that
  lists a Bot request (gh's `pr view --json reviewRequests` and the REST
  endpoint beneath it omit Bot requests, so a Copilot review in progress
  read as "nobody requested" until 2026-09-13, PR #60), and the platform
  clears it when the review lands. `gh agent-task list` enumerates
  coding-agent sessions (`--json id,name,createdAt,completedAt`;
  `completedAt` null = in flight) and `gh agent-task view <session-id>
  --json` maps a run to its PR (the list JSON carries no PR number; the
  PR-number positional is interactive-only — vendor shapes verified
  2026-07-21). Its contract is item 4's: an OBSERVED live session mapped
  to the PR is a measured guard and blocks settlement; a run's ABSENCE is
  never inferred from it (it never carried a review run), so an
  unavailable or truncated surface is named on the settled verdict and
  does not block. A request never served is ended by the checks-green
  timeout arm (item 3): a wait on a review nothing on the pull request shows is the
  silent-wait class, not patience.
- **Own the convergence loop — never hand it to the owner** (owner
  corrections, 2026-07-07 #317 and 2026-07-08 #324 — two seats re-derived
  the same blind spot in one sitting; scheduled nap-probes FEEL like
  diligence while every sleep is a blind window and each "0 unresolved" read
  is a moment treated as a state). Bot rounds land findings minutes AFTER a
  push, so "zero unresolved verified now" expires on a clock you do not
  control. The canonical shape is the Phase 5 SUPERVISED terminal-condition
  watch, running from first push to MERGED/CLOSED, with an immediate full
  harvest on any event — awareness that cannot sleep through an arrival.
  Event monitors
  give awareness of arrivals, but awareness is not convergence ownership;
  without the supervised watch the human becomes the loop operator.
  **Declare a round settled, and merge-ready after it, only per the state
  machine's definitions (items 3–4)** — never from a "0 unresolved" moment.
  Bundle every finding from one round into
  ONE fix push (each push mints a fresh round; per-finding pushes multiply
  rounds without bound). **Keep the numeric round tally exactly as the
  state machine's item 2 defines it.** When item 2's mechanical step-back
  trigger fires: **STOP
  fix-pushing.** Step back and run concept exploration over the FULL finding
  corpus for the shared generator, paired with the
  [`proportionality`](../../../../.agent/skills/cognition/proportionality/SKILL-CANONICAL.md) gate over the PR
  itself — the exploration finds the generator, the gate asks whether the
  changeset, the review instrument, or the seat answering is the wrong size,
  which is the question a corpus read alone does not pose. Fix the CLASS in
  one pass, and consider
  splitting the PR (on #390 the generator was authored restatement of
  derivable state — instance-by-instance fixes added prose that spawned the
  next round). Severity decay remains the qualitative check; the tally is
  what makes its absence visible. **The tally is the trigger's only input:
  an unbuilt tally store means the trigger cannot fire, and a PR can run to
  ten rounds looking locally healthy at every one** (worked instance
  2026-07-26, #570 — ten rounds, twelve cure commits, four of which
  introduced new defects; nothing counted, so nothing fired).
  At owner-active tempo the discipline tightens: the owner may merge or push
  mid-arc, so EVERY binding moment recomputes the compound state (Phase 5) —
  a live watch beats any probe cadence.
- **Confirm the PR is still OPEN in the same re-fetch.** A push to a
  just-merged PR's branch SUCCEEDS but is not inclusion — the commit
  silently misses the base branch (worked instance 2026-07-06: a review
  fix landed on #310's branch minutes after the owner merged; rescued by
  cherry-pick). If the PR state is MERGED, verify tip ancestry
  (`git merge-base --is-ancestor <tip> origin/<base>`) before treating any
  post-merge work as landed; strand-rescue is a cherry-pick to a follow-up
  branch, never a branch delete.
