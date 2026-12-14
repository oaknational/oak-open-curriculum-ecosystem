# PR Lifecycle: merge-ready and the merge

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this before calling a pull request ready, and at the merge.

## Phase 7 — Merge-ready is a declaration with a gate

**The sign-off class comes first.** Everything below is the ordinary merge
path, and it is sufficient for class A and class B changes only
([`production-change-sign-off`](../../../../rules/production-change-sign-off.md)).
A class C change (a trust, privacy or request-path boundary) also needs a
specialist review and the owner's explicit go-ahead for that pull request,
asked by question prompt and recorded on the pull request. The merge tool
reads checks, threads and reviewer legs; it cannot read the class. So for a
class C pull request the seat does not start `merge-bot merge` until the
go-ahead is on record, stops a run already polling, and says on the pull
request that the change is held and why. Marking the pull request ready is
not a request to merge it.

Merge-ready means, re-verified at the declaration instant: **the
review-round state machine's recomputed full gate (item 5)**, any
genuinely required review landed (the author-dependent leg below) included (owner
correction, 2026-07-16, PR #390: the merge raced a composing Copilot round,
which then posted five findings onto merged code). OWED = do not merge,
regardless of green checks and zero unresolved threads; the SKIPPED timeout
(state machine item 3) bounds the watch, never the merge. **After any arming of an auto-merge
intent, verify the checks are green-or-progressing (PDR-132): an armed
intent behind a red check is invisible-stuck — nothing progresses it and
nothing alerts (live instance 2026-07-20: an armed docs PR sat ~2h behind a
two-line lint failure believed self-landing).** Holds on a merge-ready PR
are EVENT-released, never timer-released (adjudicated 2026-07-30): a
zero-cost hold (waiting on a named arrival, an obsolescence check, a cost
change) releases the moment its event fires — a hold that would release "in
a while" is an invented gate; and a hold placed for a composing review
covers only SUBSTANTIVE changes, never docs/comment-only deltas.
**Every premise the merge decision rests on must be ON THE PR RECORD before
the merge fires** — a review verdict, adjudication, or eligibility ground
that lives only in a session is invisible to the morning reader and to any
future audit; post it as a PR comment first (worked instance 2026-08-07:
a grant was withheld until the in-session code-expert adjudication was
posted, then fired within the minute — fully auditable). Then:

- **A clean and green pull request merges by the door; the merge is never at the owner's
  word.** The owner's words: "Merge has never and will never be at my word, if it is clean and
  green it gets merged". The owner's word decides content, never the merge moment; a seat that
  writes "merge at the owner's word" in a plan, a thread record or a report has invented a
  gate. A pull request the owner names as his alone to merge is a special case by his own
  word and is never cited as precedent.

- **A PR the owner has named as the last carrier is not merge-at-green.**
  Before merging it, enumerate every in-flight output that needs the remote
  and hold the merge until each has ridden or been released by name (owner
  correction at the MCP-673 wrap, 2026-09-03: #961 merged at green while a
  wrap workflow's output was still owed, and a fourth PR had to be
  authorised).
- **A PR authored by a human colleague, or by that colleague's own agents, is
  reviewed and (where it earns it) approved — never merged by us.** The
  owner's standing word (2026-08-03/04, verbatim): "you can review PRs from
  Matt on my behalf, just make sure it is clear that it is an agent review,
  and surface if he insists on it actually being me who reviews" and "Don't
  merge Matt's PRs for him, ever, but do review and if appropriate approve."
  The agent review states in its body that it is an agent review on the
  owner's behalf at his standing word, under the identity the action map
  assigns; the merge is the author's own act, and an approved, green, clean
  PR of theirs needs nothing further from us. If the mechanical code-owner
  gate still demands the owner's personal approval, report that one click
  remains; if the author asks for the owner personally, stop and surface —
  never argue the grant at them. The bot-merges-at-settled practice below
  applies to OUR PRs only.
- **`mergeable` means POSSIBLE to merge; it does NOT mean READY to merge**
  (owner, 2026-07-08). GitHub's `mergeable: MERGEABLE` asserts only
  conflict-freeness and reads TRUE on a PR with failing checks and open
  threads. The readiness field is **`mergeStateStatus`**: `CLEAN` = GitHub's
  conjunction of ITS OWN merge requirements satisfied — it does NOT include
  the state machine's round-owed leg, so a CLEAN read with an OWED reviewer
  leg is still not merge-ready; `BLOCKED`/`UNSTABLE`/`BEHIND` name what
  GitHub sees as unsatisfied. What a `BLOCKED` waits on is read from the
  ruleset's requirements for the changed paths and from the open threads,
  never inferred: on 2026-12-11 a seat told the owner his dismissed approval needed renewing,
  where the ruleset required no approval for the changed path and GitHub's hold was the open
  review thread (1225), and a seat gave three causes for 1229's `BLOCKED` without reading any of
  them from the page. Merge-bot's quiet window is merge-bot's own hold, read from its output,
  never reported as a cause of `BLOCKED`. Prediction: a
  reported cause of `BLOCKED` names the requirement it was read from;
  falsifier: one reported cause the ruleset does not hold. Every readiness read in this phase — the
  declaration-instant recompute, the "why isn't it merging" diagnosis — queries
  `mergeStateStatus`, never `mergeable`. Worked instance (2026-07-08,
  PR #325): a seat recomputed `mergeable: MERGEABLE` three times as its
  "truly-green gate" while never once reading `mergeStateStatus`, and could
  not explain the unmerged state to the owner.
- **Merge only through the state machine's merge boundary (item 5) —
  the front door, or auto-merge armed at settled-READY under a
  Director grant (PDR-131).** Item 5 holds the single definition of the boundary
  and its recomputed gate; Phase 7 adds only the residual-race truth it
  leaves open: the merge is a check-then-act step
  — review state can change between the recomputation and the command, and
  GitHub enforces neither the round-owed nor the body-finding leg — so the
  gate NARROWS the merge-race window without closing it, and that residual
  race is ACCEPTED and covered, never claimed away: Phase 8's post-merge
  harvest is its named recovery. A PR sitting unmerged at truly-green because nobody
  issued the merge is the shepherd's unfinished work (PR #325, 2026-07-08)
  — a PR the seat authored itself included: settlement is the
  authorisation.
  If a merge attempt bundled with other actions is harness-denied, retry
  `merge-bot merge` alone before concluding the
  capability is gated — on #325 a denied composite was over-generalised to
  the command itself.
  Know when a BLOCKED state can NEVER clear (worked instance PR #391,
  2026-07-16):
  a required status context that nothing posts any more (the SonarCloud
  Code Analysis context — verified absent from docs tips, code tips, AND
  main's own commits) leaves `mergeStateStatus: BLOCKED` permanently at
  green-everything — recognise it by a missing required context in the
  TIP'S statuses (not a failing one), verify against main's commits whether
  the context posts ANYWHERE before diagnosing further, and surface it to
  the owner: restoring the producer or amending the ruleset is repo
  governance, never the shepherd's bypass. The never-CREATED twin (#517,
  2026-07-24) is the same invisibility with the opposite tell and cure: a
  required workflow that landed on main AFTER the PR opened has no check row
  to show and no BLOCKED signal until the merge attempt 405s — the merge
  boundary's required-names-present leg (state machine item 5) catches it,
  and an empty-commit push (firing `synchronize`) creates the missing run.

- **The merge gate is merge-button-active-for-a-non-admin**: a truly-green
  PR — MERGE-READY per the state machine's item 4, plus every gate leg
  above — merges via the merge-bot front door (a plain `gh pr merge --merge` only
  under a credential that cannot bypass the ruleset), issued by the
  shepherding seat itself, a self-authored and sub-agent-reviewed PR
  included: the gate opens the button and the seat presses it (owner
  ruling 2026-09-03, below). `--admin` is FORBIDDEN: it bypasses the
  gate instead of satisfying it. Proven twice 2026-07-06 (#306, #305 both merged cleanly
  once threads resolved). The same class wears an API coat: a merge call
  (REST, or a GitHub connector's merge tool) issued under the owner's ADMIN
  credential against `mergeable_state: blocked` is not a probe of the refusal
  reason — under admin credentials there is no probe, it merges past the
  protections (worked instance 2026-08-31, a fork PR with a required review
  and fifteen unresolved threads; owner correction, verbatim: "I am an admin,
  you use my credentials, you bypassed the checks"). "Merge it now"
  authorises a merge THROUGH the protections, never past them; only fresh,
  explicit, per-instance owner authorisation naming the bypass is the
  exception. Notify the owner at this action moment (send the
  notification; never suppress it on inferred presence —
  `owner-attention-at-action-moments`).
- **A cancelled run is not a conclusion.** CI's concurrency group cancels the
  in-flight run on every push, so a rollup on a superseded head reading
  `failure` or `cancelled` is the superseding push's own cancellation, never a
  verdict to diagnose or report (check the head sha before reading any
  result); the merge-deciding evidence is the required check reaching a
  genuine conclusion on the CURRENT head, and no push lands on a branch whose
  merge-deciding run is in flight (owner-corrected 2026-08-31 after eight
  consecutive runs were cancelled inside one review loop).
- `BLOCKED` normally means the gate is genuinely unsatisfied — unresolved
  threads, a failing or pending check, or a genuinely required review that
  has not landed — with two known divergences from the full gate: the
  never-fires case above (PR #391: a required context nothing posts holds
  `BLOCKED` at green-everything) and the converse CLEAN-with-OWED-reviewer
  case (state machine item 3). It never means "any agent merge is
  prohibited". The required-review leg is author-dependent, and its live
  configuration is the RULESET, never a paragraph's memory of it: since the
  owner's 2026-07-21 ruling, ruleset 19395183 ("Code-owner review gate
  (bot-exempt by owner ruling 2026-07-21)") exempted bot-authored PRs from the
  code-owner review requirement when read on 2026-09-02, and where it does a
  bot-authored PR waits on no owner approval click — the review legs that bind it are the settlement machine's
  own (a requested reviewer must bind the tip; merge-bot's
  `SILENT-WAIT-NO-REVIEWER` is that leg, not a missing approval). A PR
  authored under the owner's own auth shows `CLEAN` and merges directly —
  GitHub auto-satisfies the code-owner requirement when the author IS the
  sole code owner, and forbids self-approval. Read the live ruleset before
  asserting the gate to anyone: on 2026-09-02 two seats relayed a stale
  version of this leg to the owner as a live blocker, one from doctrine
  prose and one from an inherited lane record (owner correction, verbatim:
  "I think the bot is on the bypass list") — a rule's worked instance is
  never the current configuration (`query-the-value-never-the-lookalike`),
  and the ruleset's own title carried the fact.
- **Green, clean and sensible are the three landing requirements** (owner word
  2026-09-07, verbatim: "no prs are blocked on me, green and clean and sensible,
  those are the requirements"): green is the required checks by name; clean is
  zero unresolved threads on a branch neither conflicting nor behind; sensible is the landing seat's own
  first-hand read that the change is what it says, safe where it touches
  configuration, and belongs where it lands — one signed paragraph on the landing
  premises comment, never a gate for the owner (first instance PR 66, landed by
  the Director as the bot the same day). Where a plan node owns the pull request,
  sensible includes reading the node's acceptance criteria against the proofs
  taken: two pull requests merged before the documentation reader their node's
  criteria name had read them, and that read, taken after, found a rule sentence
  whose remedy could reverse a claim (1116, 1118, cured in 1121, 2026-11-30).
  Prediction: no merged pull request is later found short of its node's
  criteria; falsifier: one such finding on a pull request merged after this.
- **A green and clean PR merges without waiting on the owner** (owner
  ruling 2026-09-03, verbatim: "green and clean PRs get merged, they don't
  wait on me unless I explicitly say so" — the 2026-07-26/29 standing
  doctrine at the head of this skill, restated). Truly-green and SETTLED
  per the state machine is the whole authorisation, for a PR the seat
  authored itself and whose reviews are its own sub-agents exactly as for
  any other. The seat merges as the bot and notifies the owner at the
  action moment (`owner-attention-at-action-moments`); it holds only when
  the owner has EXPLICITLY said to wait on a named PR, a freeze binds, or a
  rule reserves the surface to the owner. When two clauses of one doctrine
  file disagree, the later, owner-verbatim one governs and the file is cured
  at the site; the disagreement is never routed to the owner as a question.
- An owner grant of merge authority to a team seat (for example a Director,
  owner word 2026-06-29) is a routing grant inside a coordinated drive —
  per-session, never standing — not a precondition for merging green work;
  absent one, the truly-green gate above governs unchanged and the merge
  waits only on a leg that is genuinely unsatisfied.
- **Never run `gh pr merge --delete-branch` while the local checkout carries
  uncommitted changes**: the flag switches the local checkout to the base
  branch as cleanup, and with a dirty tree the local fast-forward aborts —
  the remote merge has already succeeded, leaving the local tree stranded
  mid-cleanup in a confusing half-switched state (edits preserved but
  displaced onto the base branch). Commit or relocate local work first, or
  merge without the flag and delete the branch separately. The separate
  delete is `merge-bot retire` (a proven-ancestor compare-and-swap through
  the API as the bot, with read-back), never `git push --delete`: a
  push-based delete goes out under the sign-in of whoever owns the checkout,
  not as the bot, and it proves nothing about the branch. (Until the hook
  learned to pass a deletions-only push, it also ran the full pre-push gate:
  on 2026-09-15 a Director's branch delete ran the whole gate inside a
  lane's slot.)
- **A deferred or denied merge does not end shepherding.** "Truly green" has
  a shelf life: bots re-review every push asynchronously, so comment-clean
  verified at one instant expires at the next event. When the merge is handed
  to the owner (authorisation gate, harness denial, or explicit ask), the PR
  is still live surface — keep the harvest loop running and re-disposition
  new comments until the merge actually LANDS; hand over a state, never a
  standing claim (worked instance 2026-07-06: a "truly green" #312 handover
  accrued three unresolved bot threads while the agent stood down).
- When merging is authorised, prefer a **merge commit** (`--merge`), never
  squash (standing owner preference, 2026-06-28). Verify the allowed merge
  METHODS first — `gh api repos/<owner>/<repo> --jq '{allow_merge_commit,
allow_squash_merge, allow_rebase_merge}'`; `allow_merge_commit` has
  silently reverted before (2026-06-27). If merge commits are disabled,
  surface it to the owner; never fall back to squash.
- **`gh pr update-branch` is a server-side merge commit, not a local
  operation — it races the next local push.** For a PR reading `BEHIND`, it
  merges the base branch in server-side with no local gate to run first; the
  merge is provably clean via `git diff origin/main <merged-head> --stat`
  (only your intended files changed). Bitten twice: the next LOCAL push to
  the same branch is then rejected non-fast-forward until you pull the
  server-side merge back down first — always fetch/pull immediately after
  calling it, before pushing anything else to that branch. After the
  update lands and checks re-run, the merge remains the front door's,
  at the state machine's merge boundary (item 5), at a
  freshly recomputed gate.
- **The landing slot under a require-up-to-date ruleset** (Director routing
  2026-09-06, refined 2026-09-07 and 2026-09-26; moved here from a retired rule
  2026-09-08).
  When the default branch's ruleset requires branches to be up to date, every
  merge knocks every other open PR to BEHIND; each knocked PR must sync and
  push again, and every push except a pure sync opens a fresh review round (a
  pure sync opens none, state machine items 3–4; ADR-204 makes the re-sync one
  push). PDR-131 retires serial slots as DEFAULT mechanics —
  merge concurrency between settled-READY PRs is free where the ruleset does
  not require currency — and names the strict-currency ruleset policy as an
  owner-owned cost driver (its decision 5); this clause is that policy's cost
  made orderly while the owner keeps it (read the default branch's ruleset
  from the rules API before applying it), not a return of the retired machinery, and
  it lapses the day the policy is dropped. So ONE non-draft PR holds the landing slot at a time:
  the slot-holder syncs ONCE, pushes, settles and merges; every other seat
  may open its PR, gather reviews and disposition threads, but does NOT sync
  or merge until the slot-holder's merge-landed event, then takes the slot,
  syncs once and lands. "Sync once" means AT THE SLOT WORD, never at
  readiness: a merge of the default branch made while other PRs are still
  ahead is superseded by each of their landings and redone at the slot
  (four times on one carrier, 2026-09-09); a waiting PR keeps its own head
  and prepares everything that does not depend on the tip — dispositions,
  sweeps, the merge message. Slot order is the Director's call — among ready PRs
  the default is changed-file count, smallest first (the Director's ruling of
  2026-09-26, the order the owner landed by hand), each count read from the pull
  request at the ordering moment, since a count read before a sync goes stale,
  and the slot goes to a ready PR rather than being held empty. The slot
  follows readiness, never a list
  order written earlier: a draft is not on the ready list until its legs
  can bind, and a slot needs a named keeper, not just a next PR (two
  handovers thirty minutes apart left it unkept, 2026-09-24). A hold needs a
  named receiver as a slot needs a keeper: "a hold with a sensor and no seat
  to trigger it is a hold on nobody" (the Director, 2026-09-26, on two pull
  requests held behind a red check that needed only a re-run); a re-run is
  not a push, so it runs off the slot. Settle-ready
  needs a BINDING round: a dismissed round binds nothing and Copilot never
  approves, so the door's refusal on that is the system working, never a
  blocker to route around (2026-08-19). A holder that has synced and is
  waiting for a per-tip reviewer leg to bind is NOT an empty slot: nothing else
  lands meanwhile, because every landing knocks the holder BEHIND and voids the
  leg bound to its head, a livelock. A PR takes the slot when its legs are
  green and its remaining conditions need no push: its unresolved threads are
  zero or settled by signed lines. "Clean" in a slot ruling means green legs
  and zero unresolved threads, never GitHub's `mergeStateStatus`. A turn opens
  and closes on the coordination stream: "slot taken" with the PR's number,
  one sync push, the legs bound to the synced head, the merge-bot front door,
  "slot released", then the remote branch deleted as the bot with read-back;
  the seat then yields to the next ready PR. A holder leaves the slot in one
  of three ways: it lands and releases; it cannot land without a cure push (a
  red check), so it yields, rejoins the ready list, and its re-sync rides that
  cure push; with no other ready PR waiting, the yield costs nothing and the
  same PR retakes the slot after that push (2026-09-10: two PRs landed while
  the holder cured a red check, and an order to land one of them arrived
  twice while the holder waited on its leg, and was held); or its heartbeat
  and state lines stop for twenty
  minutes and a direct ping goes unanswered, which frees the slot. A heartbeat written by a
  loop proves the process, not the attention behind it: a holder about to go
  unattended hands the slot over first, or names on the stream the condition
  under which a peer takes it (2026-09-27: a ready pull request waited a night
  behind a holder whose loop kept beating). While the
  owner lands by hand, every seat holds its syncs until the owner says done.
  A coordination fold takes the slot at its time. Any auto-sync babysitter — a watcher running
  `gh pr update-branch` on OPEN and BEHIND auto-merge PRs — runs for the
  slot-holder only; a waiting PR is never auto-synced, because each sync is
  a push, and a sync that is not pure is a review round. Worked instance (2026-09-06): one
  PR was knocked BEHIND twice in one evening by other seats' merges, and its
  round five came from a sync push, not a cure.
- **The work-in-progress limit** (owner, 2026-09-26 and 2026-09-27; the
  operating steps under it are the Director's reading and this rule's review
  cures, reviewed at acceptance). The owner's words: "Each repo is allowed
  one coordination PR"; "The total number of allowed PRs not including
  coordination PRs is the number of implementer agents, in this case three",
  counted across the team's repositories together ("Three across both");
  external PRs "absolutely do count towards the WIP limit, and must
  automatically be taken on by the Director, analysed"; PRs from hosts that
  cannot run code "need to be checked out locally, evaluated, and then
  worked on as normal by the team"; for Dependabot, "Team lands green ones".
  The goal is "aiming for zero while useful value is still created and
  merged", because "a static zero means no useful work is happening". A seat
  the owner names alone is its own Director: it routes and it executes, and
  its limit is one open pull request across the repositories. On a
  repository where other people and their bots hold open pull requests, the
  limit counts the seat's own (the owner's words: "Count only my own"); those
  pull requests are not the team's to take on. The merge tool counts the same
  way: `--wip-limit` is read against the open pull requests of the authors
  the clone counts as its own (`laneAuthors` in its merge-bot config, or by
  default git's `user.name` and the clone's own bot), so a seat passes the
  limit itself and never a number chosen to get past other people's work. A
  merge wait, or a wait for the owner, is the time for closing work: ledger
  rows, branch retirement, records, and local commits for the next change.
  Nothing new reaches the forge in a merge wait; a pull request held at its
  door for the owner's reading is the one case below where the next lane
  opens beside it. The operating steps:
  - No PR that starts new work opens while the count is at the limit or over
    it, other than a repository's one coordination PR. The reservation comes
    first: the opener posts
    "WIP slot reserved: <owner>/<name> <branch>" on its repository's
    coordination stream, then reads the count first-hand from the forge for
    every repository (`gh pr list --repo <owner>/<name> --state open --limit
    1000` on GitHub: the target always named, and a limit above the default
    page of thirty), leaving out each repository's coordination PR. On a
    repository that other people share, the count is of the seat's own pull
    requests, so the listing is filtered to each author the clone counts as
    its own, one call per author (`--author <login>`, where an app's login is
    written `<appSlug>[bot]`): the same authors `merge-bot pull-request open`
    counts. The count is the sum across those calls, and one author's
    listing may be empty while another's is not. A sum of zero while the
    seat has work open means the logins match nobody; check each against a
    pull request known to be open before trusting that zero. The seat then reads
    every repository's stream for reservations posted before its own that
    had not lapsed when it read the count. It opens only while the count
    plus those earlier reservations is under the limit; otherwise it
    withdraws its reservation on the stream and waits for the next free
    slot. The streams' order is
    the serialiser, as for the landing slot, and a reservation is followed at
    once by its PR or its withdrawal. A reservation lapses when its PR opens,
    when its seat withdraws it, or thirty minutes after it was posted, so a
    seat that stops mid-opening holds no slot for long; a seat still gating
    at thirty minutes posts a fresh reservation and reads the count again. A
    coordination PR takes no reservation.
  - A branch's first push that carries a commit is followed at once by its
    PR, never left standing: a pushed branch with no PR is unfinished work
    outside review. A wanted branch found with no PR is an arrival of the
    external-PR class: its draft PR opens at once at the assessment, it
    counts toward the limit as an external PR does, and the Director routes
    it into the slot order to a named seat ahead of any new opening; the
    opening is posted on the stream like any other.
  - The Director routes each external PR into the slot order to a named seat.
    A green dependency bump lands at its size turn; a red one is assessed,
    then cured, or closed with a card to the owner.
  - A PR from a non-executing host is gated locally on its head; its own
    list of what remains for an execution-capable host becomes its todo, its
    content is evaluated as a peer's PR, and its ready-mark is the owner's or
    follows the owner's stated acceptance.
  - The limit counts OPEN pull requests (the owner's word, 2026-10-02:
    "work is not safe until merged into the default branch. That is one of
    the reasons for maintaining strict WIP limits, and strict PR limits.
    With two Implementers the limits are one coordination and one
    in-progress feature/fix PR per estate"). Safety has a lower floor as
    well: "uncommitted work is not safe. We do not consider work safe until
    it is in a draft or ready PR" (the owner, 2026-12-07), so a pushed branch with no pull request is not safe either, and a branch held back by the
    limit stays unpushed until a slot frees, then is pushed with its draft opened at once.
    Prediction: no pushed branch is found without a pull request; falsifier: one found at a
    checkpoint. While the count is full a seat
    prepares its next slice as local commits on an unpublished branch, so
    the work is git-durable, and opens no pull request until a slot is free
    (the reading that forbade local commits left 66 applied lessons
    uncommitted in two working trees for seven hours, 2026-10-02); its
    landing turns and any cure that frees the count come first.
    `worktree-hygiene` §1 and `no-parallel-long-lived-branches` carry the
    same clause:
    the first PUSH still opens the draft at once, and the push waits for the
    slot. The owner's word of 2026-09-29,
    relayed verbatim by the Director: "the entire team is supposed to have
    been instructed NOT to create new PRs while waiting for old ones, that is
    how WIP is managed... if you move on while the older work is still pending
    you create an ever growing tail" and "We are aiming for trend to zero open
    PRs". So an ordered "then" means after the earlier pull request lands, a
    seat with an open PR opens its next pull request after that PR merges, and
    a seat holding two opens nothing until both land (the Director's readings
    that day). It recurred with this bullet loaded: a seat PUSHED its next
    branch while its PR waited (2026-09-29), and the consolidation seat cut
    and pushed two branches while its PR was open (2026-10-01); the recurrence
    is the push and the second pull request, never the local commit. The cure
    is a check at the first push, in the frictions register, and not this
    sentence. A pull request held at its door for the owner's reading is a
    review surface, not work in progress: it leaves the estate's one
    in-progress slot free and the next lane opens beside it (the Director's
    ruling of 2026-10-02 under the owner's delegation, on the parity ledger's
    twin pull requests). A guard encodes a reading of a rule and is re-read
    against the current ruling before a seat waits on it.
  - **The owner lands small green pull requests by hand, in changed-file
    order** (owner, 2026-09-26: "I can make judgements that allow me to merge
    small PRs many, many times faster than Practice agents"). Never hold a
    small green PR for the owner; keep a ready list with links, ordered by
    changed-file count, and while the owner is landing hold every sync push
    until the owner says done. The owner weighed the breakage the same day,
    to the Director: "I recognise my rapid merging may have caused issues, but
    I still think that identifying and fixing them will take much, much less
    effort than would have been required to merge those PRs". What a hand
    landing breaks is cured forward, and a red run on the last owner-landed
    tip is the first cure lane (the Director's ruling of that hour).
  - **Review rounds per pull request never go up** (owner, 2026-09-14): after
    round two every remaining finding is dispositioned in the last push's slot
    turn, cured or rejected with its reason, and the pull request settles;
    about eight claims per slice is the size that settles in two rounds.
- **CI runs the test-merge with CURRENT main.** A mid-round main landing
  that moves a mirrored asset (a kit file vs a tracked copy under
  `public/`, or any tracked parity copy) can red a parity test on your
  round with no push of yours (two instances, 2026-07-20/23). Any lane
  carrying a tracked parity copy inherits this class; the cure is one
  push that folds main AND refreshes the copy byte-identically.
- **A bot re-review round binds ~5–10 minutes after the request.**
  Requesting re-review before the final push of a batch wastes the round
  — it binds to the pre-push tip (three instances, 2026-07-21). Push the
  complete batch first, then request.

The seat's own review and its pre-merge checks run before the ready declaration and before the door:
Zephyr guards Leeward found that "four correction signals this afternoon shared one generator (own
review and pre-merge checks run after the drive to land)" and that "the cure is to run them before
ready and before the door" (the seat's lesson of 2026-09-21, event a68de270).

The yield in the landing slot is a throughput rule: Altair spins Umbra measured that "the yielding
rule is throughput, not courtesy (two landings inside the window this lane would have held)" (the
seat's reading of 2026-09-10, event 2a55fd9a).

**No merge rests on an authority the pull request's own diff grants.** Where the diff edits
the rule that would permit its merge, the merge waits for the authority the unedited rule
names. And no approval is given without re-reading the open threads first (a decision from a
handoff record).
