# PR Lifecycle: the watch

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when waiting on checks or reviewers.

## Phase 5 — Wait without burning budget: the SUPERVISED terminal-condition watch

- **A pull request with a merge conflict runs no `pull_request` workflows.**
  GitHub skips them, the rollup can still read green from an earlier tip, and
  a base branch that requires no status check hides it entirely. Read the
  tip's own run list (`gh run list --branch <head> --commit <sha>`) before
  reading any check as satisfied, and cure the conflict before requesting a
  review, since a review of an unmergeable tip is a round spent on nothing
  (2026-09-15).

- **A wait on a pull request starts with a full harvest, then watches for change.** Before
  arming any watch, read every review (its body as well as its threads), every comment and
  every check on the tip. A watch whose filter is "newer than my start" can only report the
  future: whatever was present at arming stays unseen until a person asks. A comment-only
  review whose finding is outside the diff makes no thread; its finding sits in the review
  body, so threads, checks and the review decision can all read clean while a finding waits.

- **Every PR-state read STARTS from the compound read — the review-round
  state machine's item 1, below — in ONE call.** This is a floor, not a
  ceiling: the Phase 3 harvest and the compound watch loop are consumers and
  refinements of the same compound state — what is forbidden is reading any
  SINGLE field in isolation to answer a question, however narrow the
  prompting signal (owner correction, ~50th instance of the class, PR #329,
  2026-07-08: told "BEHIND", a seat read merge-state and checks and re-armed
  while two fresh unresolved threads were the actual blocker). Answering a
  named signal with just that signal's fields is the recurring generator;
  the cure is categorical, never vigilance. Read the composite AND the
  components: when `required_review_thread_resolution` is enabled on the
  base branch (verify it against the branch-rules API rather than assuming —
  it read true on 2026-07-08, a dated observation), `mergeStateStatus: CLEAN` is
  GitHub's own conjunction of ITS OWN merge requirements — checks, threads,
  currency; NOT the state machine's round-owed leg, so CLEAN with an OWED
  reviewer leg is still not merge-ready — and a composite/component
  disagreement is itself a finding to chase, never noise.
- **CI can go SILENT, and silence reads as pending forever** (recorded on
  MCP-373, homed 2026-07-31): a PR in CONFLICTING mergeable-state silently
  stops `pull_request` workflow runs — no failure, no event, just absence.
  A settle watch therefore carries legs beyond checks-by-name: read
  `MERGEABLE`/mergeable-state alongside the checks, and confirm runs exist
  for the CURRENT head via `gh run list` filtered per-head — a checks-green
  read against a head with zero runs is reading the PREVIOUS head's truth.
- Watch with a compound read that emits on change: a background loop under
  a Monitor that runs one compound GraphQL read of the pull request per
  60-second tick (state, merge state, head, the check rollup counted by state,
  unresolved threads, reviews bound to the head; a connection that reports
  truncation is paged within the tick, as item 1 requires) and prints one line only when that
  reading changes, ending only on MERGED or CLOSED. It also prints a heartbeat
  line at a fixed cadence (every tenth tick) and a line when it exits for any
  other reason, so a dead or hung watcher is told apart from a quiet pull
  request (F-164's expected shape); the heartbeat is liveness, never state. No tool provides that
  loop yet: the seat writes it, running the compound selection of the
  review-round state machine's item 1 at a 60-second interval (not the tight
  polling F-110 forbids), until the `ws6-pr-watch-compound-floor` item below
  gives it a tool form. For a single verdict,
  `pnpm agent-tools pr state <n>` computes the front door's reading once and
  never merges; it reads the reviewers from the pull request, as the merge
  does. Do NOT use
  `pnpm agent-tools:pr-watch <n> --watch --interval 60` as the watch: run
  through the unified entrypoint, that path buffers every line until exit, so
  a Monitor on it reads silence; it was silent across head and check
  transitions at three seats and exited early on ALL-GREEN at a fourth
  (frictions F-164, five instances), so its silence cannot be told from its
  failure. Treat any watcher's events as wake signals only, never as the
  state; the Phase 3 harvest is the authoritative read on every wake, and
  extending pr-watch to the full compound floor is tracked as the
  `ws6-pr-watch-compound-floor` item in
  `pr-merge-readiness-discipline.plan.md`.
  Passing checks alone are not green — an
  unresolved thread blocks merge-readiness just as hard. The Phase 3 GraphQL
  harvest remains the authoritative read for which threads and what they say.
- **Know the designed hole of any watch that ends before MERGED/CLOSED.**
  pr-watch ends on ALL-GREEN and `gh pr checks --watch` ends when the checks
  complete, but comments post asynchronously up to ~10 minutes after a push,
  so such an exit opens an unguarded window exactly when a bot round may still
  be composing. **The mandated shape is a SUPERVISED watch**: one that
  terminates ONLY on MERGED/CLOSED — the compound loop above does so by
  construction; the earlier shape re-armed a shorter watch on EVERY exit and
  recomputed the compound state at each re-arm (proven live end-to-end on PR
  #330, 2026-07-08: the watch rode the full arc to MERGED and self-terminated
  on the recompute). MERGED/CLOSED is the only terminal claim — the only state
  no late comment can un-green. Two worked instances shaped the compound loop:
  (a) **a re-arm loop SPINS when the PR is all-green but the merge waits on an
  authorisation gate** — pr-watch's all-green exit fired instantly on every
  re-arm and the cycle flooded the notification surface until the platform
  killed the monitor (2026-07-15); the cure was a slow compound poll that
  emits only on change or terminal state, the shape the watch above takes
  from the start.
  (b) **The watch must emit on every state that means "stuck", not only
  failure and success**: an auto-merge/queue entry stalled at BEHIND or
  ejected from a merge group looks identical to "still waiting" unless the
  watch names those states in its alternation (2026-07-20 — a BEHIND stall
  sat silent through four update cycles). Silence is not success.
- **There is no push-event transport to wait on instead**: true push events
  are webhooks (they need a server); `gh api repos/…/events` is itself a poll
  with ~30–60s feed latency; `gh pr checks --watch` has the same
  exit-at-completion hole class. Polling the PR GraphQL at 60s (one compound
  read per tick) is the strongest available primitive. Never hand-roll tight
  `gh` polling loops (the shared 5,000/hr API budget; frictions F-110).
  Between events, continue other work or hold; the watcher wakes you.
- **The round in front of you is priority one over the next unit.**
  Pre-authoring the next lane while a round sits unanswered is the fluent
  frame that hides a late read (a round sat twenty-five minutes with checks
  green while its seat drafted the next PR, 2026-09-08).
- **Count gate-satisfying repetitions as you count rounds.** A monitor
  re-arm, a hook re-run and an empty-commit re-trigger each satisfy a gate
  without advancing the merge; before the fourth repetition of any of them,
  name the goal the gate serves and ask whether the move advanced it — a
  loop that sees only its own gates cannot see itself diverge (three seats,
  2026-09-03).
- **A red required check with an external cause is re-run after the cause
  settles, and is never answered with a change to the code; a push is
  avoided wherever the checkout can re-run the job** — an apt mirror returning "Hash Sum
  mismatch" at the Playwright install step failed three runs in sixteen
  minutes (2026-09-09). Where the checkout's bot is granted Actions write,
  it re-runs the failed job under its `workflow-dispatch` scope (the mint
  is the test: an ungranted permission fails it with 422;
  `.agent/reference/merge-bot.md` says how to read the grant), so no push
  is made. Where the grant is absent, or the checkout has no bot, an
  empty commit pushed by the checkout's own route re-triggers the run.
