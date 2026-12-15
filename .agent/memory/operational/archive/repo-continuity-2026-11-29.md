- **2026-11-13, the rules and skills design, parts 1 to 3, is merged; nothing is next on this lane
  until the owner says so** (Swift holds Aether, Claude cloud session `01Duocji`). Pull request
  412 merged as `1caf7ca30`. `.agent/research/agentic-engineering/rules-and-skills-system-design-2026-11/`
  holds the audit of the pipeline, the design's parts 1 to 3 with the owner's decisions of
  2026-11-13, the threshold re-read, the note on nested directories and the open items through
  the decision lenses (`open-items.md`). One question is open, by the owner's word of
  2026-11-13: whether the repository needs the nine skills installed from their vendors. The
  lane's closing records are pull request 413, the thread's last; the owner, 2026-11-13: "This
  is the last PR in this thread, don't invent later PRs". The delivery node
  `rules-and-skills-system-design` has todos 1 and 2 done. Its spike happens only when the owner
  says so, and any documentation change related to it is part of it; the owner, 2026-11-13: "The
  spike will not happen until I say so, stop treating it as imminent, and any related change of
  documentation is part of that spike, not a separate thing." The same day, of the Director and
  the Codex pause of 2026-09-28: "doesn't exist and nothing is owed from the 28th, that's just
  stale state." Standing for this lane: no Hermes code is run and nothing is written to either
  Hermes clone (the comparison's `brief.md`), and the design of the experiment on self-starting
  refinement waits for the owner's word (its node). The lane's entries of 2026-11-10 to
  2026-11-13 are in `archive/repo-continuity-2026-11-13.md`.

- **2026-11-08T20:0xZ: the Attendant Workflow design brief is the next session's entry point**
  (Juniper seeks Pollen, 01Duoc, solo cloud session, the owner-interface directly). The owner's words
  of 2026-11-07 and 2026-11-08 are quoted and dated in
  `.agent/research/agentic-engineering/idea-to-merge-process-design.prompt.md`; the design notes
  beside it are input to assess critically. Pull request 390 carries both, and the owner merges it
  before the next session (the owner's word, 2026-11-08). The next session opens with a review of the
  brief, stating the desired impact and how the session delivers the value that creates it, then
  produces the decision-complete creation plan by exploring the design with the owner as design
  partner; a design question is explored there, never settled by a menu put to the owner.

- **2026-10-19T10:0xZ: the two local-only branches proven of no use at the owner's word; deletion denied by
  the policy** (Walrus seeks Maelstrom, 9585cc, reviewer, the owner-interface directly). His word: "Analyse
  the two branches, if they are useful put them in a draft PR, if they are not useful, delete them". The
  content proof and verdict are §Next Safe Steps item 5: `docs/consolidation-2s-skills` wholly on the default branch
  (pull request 341); `docs/consolidation-2-routed-cures` on the default branch in fuller words or superseded by the
  reviewed PDR-075 landing. No draft pull request opened. `git branch -D` was denied by the Bash permission
  policy; the refs stay local for the owner's own command. The estate-coordination thread record's holding
  line is re-trued.

- **2026-10-19T09:4xZ: the owner's word on safe and complete work; this session a named exception for the
  merge** (Walrus seeks Maelstrom, 9585cc, reviewer, the owner-interface directly). Verbatim: "All work is only
  considered safely recorded once it is pushed and in a PR, work is only considered complete once it is
  merged. Work in all worktrees and branches must be either made safe or, if it is of no use, deleted." Then:
  "That is the rule. This session remains a named exception because I don't want to spend time on a merge
  right now." Recorded as the 2026-10-19 paragraph of the rule `worktree-hygiene` (beside his words of
  2026-09-24, the same rule in its earlier form) and as a row of the Director rulings ledger. This session's
  work is safely recorded (pushed, in draft pull request 360) and not complete (not merged), by his named
  exception. The two local-only branches of §Next Safe Steps item 5 fall under the rule's third sentence; not
  acted on by this seat, reported to him.

- **2026-10-19T09:3xZ: the owner's word on the fold cadence** (Walrus seeks Maelstrom, 9585cc, reviewer,
  the owner-interface directly). Verbatim, after the seat's wrap report that "the 24-hour fold rule
  stands": "the 24 hours is a rough guide, but obviously the actual need varies with how much work is
  happening, there would be no point in folding every 24 hours if that was the only thing happeneing".
  Recorded as the 2026-10-19 amendment of the rule `coordination-branch-24h-lifetime` (the clock is the
  guide, the work on the branch decides whether a fold is due; the seat's reading for the DUE check is
  flagged there as the seat's) and as a row of the Director rulings ledger. Of the two owner words that
  pull request 360's body relays, "folds when useful, never by the clock alone" is now covered by his direct
  word above; "all work must be deleted or pushed and in a PR, no exceptions" is covered by his direct word of 09:4xZ, the bullet above.

- **2026-10-19T08:2xZ: the 356 lane wrapped at the owner's word; his sequencing of what follows** (Walrus
  seeks Maelstrom, 9585cc, reviewer, the owner-interface directly). His word, verbatim: "The architecture
  work for decoupling the thin Oak apps is the next feature priority, we should deal with partial plans and
  fixes and graduations before that. Work related to [the curriculum infrastructure consumer] will need
  careful attention from me, we do not have enough information to make plans complete, but we should leave
  them in a stable state, that is not for this session" (the label replaces the name at his word of
  2026-10-17). The seat's reading, not his: the three are the architecture session's inputs, made true
  before the decision. Measured on the default branch at `SHA:493951ad7`: 51 plan nodes at `status: sketch` (the
  programme's fifteen `oce-*` nodes and its strategic node among them), 3 superseded, 78 ratified; two nodes
  carrying expired owner gates (`semantic-search-showcase`, `warranted-means-in-the-operating-environment`;
  the extraction plan's two went with its supersession, so the session-open alert reads four here only
  until this branch takes the default branch's merge); the plans index and the 2026-09-06 archive move still disagree
  on a superseded node's place (§Next Safe Steps). The fixes with a home: the merge tool's Copilot leg per
  pull request (the register; pull request 358, the records-class door and the fold clock, merged `e22ba04c6` on 2026-10-27); the commit
  queue's `complete` accepting a refused intent (F-297); the plan-schema owner gates under PDR-100 (the
  register). The graduations: the register's six entries, every one due. The surfaces touching the
  curriculum infrastructure consumer, his to plan and left as merged with the validators green: the
  strategic node, `oce-curriculum-contracts`, `oce-domain-service-contracts`,
  `oce-framework-lifecycle-contracts`, `docs/architecture/oce-integrity-and-castr.md`,
  `docs/architecture/oce-wider-capabilities.md`, the programme's README and source-dispositions report. The
  seven points of the ADR-233 analysis are now in the thread record from the transcript, point 5 (no
  verbatim owner word in ADR-233) found undispositioned and listed beside 1, 2, 3 and 7 for the session. The
  records ride this coordination branch's draft at the owner's word of 2026-10-17 that every pushed branch
  rides a pull request; a fold runs when useful, never by the clock alone (the owner, 2026-10-19), and this branch folded on 2026-10-28 as 360. The napkin's rotation by proof is
  unblocked (the reviewer seat's block was committed on 2026-10-17); the consolidation gate reads due and
  unbounded for this close, a curator seat's after the partial plans by his ordering.

- **2026-10-17T15:0xZ: pull request 356, the retained-framework rearchitecting programme (ADR-233),
  merged by the door at SETTLE-READY as `SHA:493951ad7`; adoption held, merge never held** (Walrus
  seeks Maelstrom, 9585cc, reviewer, the owner-interface directly). At the owner's word of 2026-10-17
  the seat's four local commits were dropped before any push and the corrections re-landed from the
  pull request's own head: the OpenAPI pipeline page back to the directive's wording (the owner:
  "strict, everywhere, all the time", "never disable checks, never disable safeguards", no
  special cases) with its consumer data boundary restored and sourced; the two exploratory projects
  under neutral labels on every surface, not named yet; the hold stated as adoption, not merge,
  the owner quoted; the public-packages node trued to its own amendment; ADR-233's status word, its
  place in both indexes, a dated line in the strategy index. Three review threads answered and
  resolved; the body restated. Standing rulings of the day, each on the graduation register with its
  target: a clean and green pull request merges by the door, never at the owner's word; a merge tool
  coupled to a third party's review configuration carries a
  design bug (the door read Copilot OWED on 356's tip under `review_on_push: false`, GitHub CLEAN;
  the seat ran the door with the configured set the tip had, the Codex connector). Forward asks, none
  this lane's: a dedicated architecture session with the owner on points 1, 2, 3 and 7 of the
  ADR-233 analysis (configuration-only against ADR-227 ruling 11 and ADR-154; the named product
  repository and the junior-developer requirement undispositioned; decision 6 and invariant I07
  against ADR-029/030; the two soft tests) before any adoption; the merge tool's owed-ness fix;
  the plan-schema owner gates under PDR-100. Two local refs on this machine for the
  owner's word: `archive/pr356-seat-work-2026-10-17` and the retired
  `coordination/2026-10-05-efe69f` at `SHA:93363641a` (its content is on the successor branch).

- **2026-10-17T14:1xZ: the J2 docs-validators worktree retired with zero loss, its question dissolved by
  fact; the owner's rulings on this estate's open items; say OCE** (Flint guards Vapor, 9b835d, at the
  owner's closing word). The validators staged since 2026-09-29 in `oce-wt-j2-docs-validators` landed on
  this default branch on 2026-10-05 in pull request 354 (the practice code landing) with review fixes
  the same day; the staged draft was an older copy of the same source that never compiled here. At the
  owner's word ("if you are sure, then delete it") the worktree was retired by the standing grant for
  proven paths (`never-use-git-to-remove-work`; `worktree-hygiene` item 6): fresh fetch; 23 of 23 paths
  proven (8 byte-identical, 15 landed and since revised, 126 draft-only lines each read against the
  decision that superseded them); 103 ignored entries dispositioned in the removal command (`.env.local`
  identical to the primary's, husky's shims, the pinned shellcheck re-installed by its setup script, the
  mcp app's fetched design assets, build output by name); the staged additions dropped from the index
  and moved to the session scratchpad, the two modified files forward-written from HEAD, porcelain
  empty, the tip an ancestor, `git worktree remove` without force, the branch deleted plain. This bullet
  is the capture the removal rule requires in this estate (the napkin on the primary is the reviewer
  seat's uncommitted file). The decision put to the owner on 2026-10-02 and carried by four seats was
  moot from 2026-10-05: no seat listed the default branch. His cost word: "half an hour is TOO LONG FOR A PR, ten minutes is reasonable"; this estate's
  ten-minute quiet window after checks green waits for a review the configuration says never comes, and
  its removal is part of the tool work. Walrus seeks
  Maelstrom is active in this estate on their branch; their uncommitted files are theirs.

- **2026-10-13T13:0xZ: the review lane for pull request #356 (the retained-framework rearchitecting
  programme, ADR-233) opened at the owner's word; the seat at its compaction boundary** (Walrus
  seeks Maelstrom, 9585cc, n=1). The owner's rulings of the day: merge is not blocked on the
  Education corpus, adoption is; read-only access to Oak GitHub is always permitted, writes stay
  forbidden until he says otherwise. The discovery, the reviewer findings on the head and the resume
  order are in the thread record `oce-rearchitecting-programme`. The consolidation's handoff state
  of 2026-10-11 below stands; its claim is untouched and the fold stays suspended.

STATE, 2026-11-22 (Petrel mends Pinnacle, ea9cea, the solo seat on thread `open-pull-requests-to-zero`,
wrapped at the owner's word before a compaction): this estate's own open pull requests are at zero and the
colleagues' are left alone by the owner's ruling. Next safe step, at the owner's instruction of the same day: a
dependency-currency pass by the `dependency-currency` skill (`pnpm -r outdated`, `pnpm audit`, the GitHub
action versions), organised by risk with each change's impact validated, on lane branches cut from
`origin/main`, one concern per pull request. The thread record's newest block holds the instruction verbatim,
the state of the primary checkout and the follow-ups not started.

STATE, 2026-11-23 (the same seat, wrapped at the owner's word before a second compaction, the seat staying
live): the pass breached the work-in-progress limit at seven open, and the owner stopped all new work until
this estate's open pull requests are at zero. Every lane pull request of the pass then merged, the last
(1081) at `81a4b506c`, and the primary checkout was brought current at that commit. Next safe step: one
question to the owner on whether the pass ends there; nothing new opens before the answer. The thread
record's newest block holds the rulings verbatim, what merged, a tooling hazard for a checkout behind 1085
and what is owed at lane close. Deep consolidation status: due — repeated corrections of one
kind in one day (a limit and three checks read at the near end) and two tool-feedback items; not bounded
for this boundary, so left for a deliberate pass. The reasoning is in
`.agent/reports/dependency-pass-limits-and-far-end-checks-exploration-2026-11-23.md`.

STATE, 2026-11-23, later (the same seat): the dependency-currency pass has ended. The fold (1073) merged
and the open count read zero; the owner then chose three closing pull requests, taken one at a time, and all
three merged: 1092 (`@vercel/functions`), 1093 (a declared hold on `@opentelemetry/api` below 1.10) and
1094 (the Clerk clients in range, class C, at the owner's go-ahead after the owner's signed-in check of the
preview). The primary checkout is current at `d0092d0be`. The owner ruled that a coordination branch keeps
its standing draft, which the count for zero excludes. Next safe step: feature development, at the owner's
direction. Owed to the owner: a decision on each of the five proposals in the report named above. One
security ticket, MCP-985, was raised at the owner's word as planned work.

STATE, 2026-11-23, before the day's third compaction (the same seat, staying live at the owner's word:
"post-compaction we continue"): the owner decided all five proposals by question prompt. The open limit of
the merge tool now counts the clone's own lanes (1095, with its setup steps in 1096). The queue that followed
is worked through, one pull request at a time at a limit of one: the `pr-lifecycle` count step (1097), the
merge tool's waiting line (1098), the two adopted rules (1099, scoped by 1101 to an owner who is present),
and one line of the `coordination-fold` skill (1100). On 2026-11-24 the owner asked for one more rule, a
watcher stops after three quiet watcher periods (1102), and then for the seat to stop on this machine and the
work to move to a cloud session. Next safe step: read the newest block of the thread record, headed "Handoff
2026-11-24", which says what a cloud session lacks and must check before its first write. 1102 merged; no
lane pull request of this estate is open. Nothing is queued; the owner names the next work. The owner decided seven further
matters by prompt at this boundary and none is open. The thread record's newest block holds the queue with
the state of each item, the two checks that were owed and are now discharged, the seven decisions, and the
recipe for the watcher. Deep consolidation status: due, for the reason given
above; not bounded for this boundary. The thinking is in
`.agent/reports/after-the-pass-whose-is-it-and-what-holds-it-exploration-2026-11-23.md`.

STATE, 2026-11-28 (Wyvern tracks Draught, fefee9, a solo seat on the owner's machine, wrapped at the owner's
word for a handoff to a fresh session): on 2026-11-24 the owner asked this seat for a review of the estate
and then gave it four pieces of work, all landed that afternoon: the Director handoff's state section
emptied, the knip gate cured (1104), the merged and the named-abandoned branches deleted, and the push hook
taught to pass a deletions-only push, with the rule `deletions-never-ride-a-push` (1105). No lane, claim or
pull request of this estate is open but the coordination draft. Next safe step: fold the coordination branch,
which carries these records and is not yet on `main`; then the owner names the feature. Before the Attendant
lane's step 2 is started, its opener needs one step rewritten: it still tells its seat to branch from
the default branch and to write under the owner's account. The thread record's newest block, headed "Handoff
2026-11-28", holds the rewritten step, the routes for a seat's first push, delete and merge, six unmerged
branches that wait on the owner's word, and what the wrap read first-hand. Deep consolidation status: due —
the napkin is past its limit, and this seat repeated the previous seat's correction on push identity two
days after it was recorded; not bounded for this boundary. The thinking is in
`.agent/reports/unguarded-acts-and-stale-entry-points-exploration-2026-11-28.md`.

STATE, 2026-11-28, later (Leopard seeks Whisper, 89d5c1, a solo seat on the owner's machine, the dedicated
consolidation the owner launched that day and ranked above the fold; the state at the seat's wrap before a
compaction, superseded by the "evening" block below it wherever they differ): the napkin of 2026-11-19 to
2026-11-28 and the Claude per-user memory are read and homed (pull request 1106, merged), the napkin is
rotated, and the comms window since 2026-10-14 is read at its closeouts and owner words. The pass is not
complete, and the seat wrapped before a compaction at the owner's word and stays live: five register
entries are due (four directive edits wait for a context reading below 30 %); eleven lessons that a
bullet-by-bullet walk of the archived napkin found without a home are in `distilled.md`; pull request 1107
(three stale base-branch instructions and one rule paragraph) is a draft on purpose; the audits, the
Practice Core review and the oversized continuity records are not started. The first acts after the
compaction, the finish list, the owner's three decisions of the day and what each owes are in the thread
record `continuity-memory-and-knowledge-flow`, the pickup block of 2026-11-28. The thinking is in
`.agent/reports/what-a-consolidation-verifies-exploration-2026-11-28.md`. Two of the decisions change what the
next seat does: the primary checkout goes back onto the live coordination branch at the next fold (the rule
`coordination-branch-24h-lifetime` stands; the owner's ruling by question prompt), and a hook-policy entry
that refuses an agent's plain `git push` is the next small lane.

STATE, 2026-11-28, evening (the same seat, after its compaction): pending graduations read 0 by the
fitness readout, `distilled.md` holds no entry and open questions are 0. The Claude per-user memory index
is down to the ten lines that stay by design (three private by the owner's word, seven pointers for other
repositories). The napkin was rotated on the coordination branch of 2026-11-24. Of the comms stream, the non-lifecycle events since 2026-10-14 are read whole and the lifecycle events are not. Pull requests 1107, 1108 (four directive
clauses) and 1109 (eleven lessons, and the owner's guidance that tracked text states what is true of every
checkout) are merged and their lanes retired. Not done by this seat: the push guard (the owner decided it is
conditional on the checkout having a bot configured; it is a code change with tests first), the Practice
Core review and the oversized continuity records. The owner ruled on 2026-11-28 that the primary
checkout's own branch is the live coordination branch, as the rule `coordination-branch-24h-lifetime`
says; the successor of the branch of 2026-11-24 is cut in the primary. The thread-register audit's findings
for the owner (eight of the ten threads in the Active table are past the fourteen-day line) and the rest
are in the same pickup block, under "AFTER THE COMPACTION". Pull request 1110 carried the job re-run route
stated per checkout and a pointer in the Sonar rule.

FOLD, 2026-11-28 (the same seat): the coordination branch of 2026-11-24 folded as oaknational#1103,
merged as `b9dec799e`. The successor is `coordination/2026-11-28-b9dec7`, cut from that tip in the primary
checkout, which now holds it by the owner's ruling of the day; the worktree that carried the folded branch
is removed. moved for teachers: nothing / moved for the Practice: the working notes of 19 to 28 November
are read and homed (pull requests 1106 to 1110), the notes file is rotated, the pending-graduations
register and the distilled file are empty, and the owner's guidance that tracked text states what is true
of every checkout is recorded with what it changed.

STATE, 2026-11-28, night (the same seat, after its second compaction; supersedes the "evening" block where
they differ): at the owner's word the eight threads past the fourteen-day line are moved to the Paused
table with their records, three paused records that sat at the root of `threads/` are filed under
`paused/`, and the Active table holds two threads. The work the pass left not done is planned: four steps of
`consolidate-docs` (the rest of the thread-register audit, the comms rotation, the Practice Core review and
the continuity surfaces one at a time) have short plans under `## Lanes` in the thread record
`continuity-memory-and-knowledge-flow`, and three pieces with a design in them are sketch plan nodes on
draft pull request 1112 (branch `docs/plans-after-consolidation-2026-11-28`), each waiting for the
owner's ratification (the push guard where a bot is configured; authoring standards for skills and rules;
the structure of the user-collaboration directive). No directive was edited after the second compaction.
Next safe step: the owner's word on the three sketches; any of the four lanes is takeable without it.

STATE, 2026-10-13T13:0xZ (Walrus seeks Maelstrom, 9585cc, the reviewer seat at n=1, at its compaction
boundary at the owner's word): the review lane for pull request #356 is open under claim `b13d5c39`;
the discovery is reported. Next safe steps for that seat, in order, from the thread record
`oce-rearchitecting-programme`: verify the task list and re-arm the watcher only if absent; read Oak
pull request 1000 read-only (the owner's word of the day permits every Oak GitHub read; writes stay
forbidden); reflect on the integration of the planning body and report; plan the review with the
owner; correct; merge. Merge is not blocked on the Education corpus; adoption is. The consolidation's
state below stands untouched, and the coordination branch's fold stays suspended.

1. The consolidation's remainder here: the register's one entry (the operator-profile half of the Oak GitHub
   read ruling: one line in the owner's profile scope file for this repository line, written on his word
   only, due since 2026-10-13); the napkin's rotation by proof once the reviewer seat commits its block;
   the close (the curator claim closed, the watcher stood down with its end event, the closeout event).
2. The merge-tool code lane `fix/merge-bot-records-class-and-fold-clock`, done to its gate on 2026-10-14: one
   pull request against the default branch at the owner's push word; it and this records lane touch no file
   in common and merge in either order.
5. The coordination branch `coordination/2026-10-05-efe69f` is DUE to fold (day nine); the owner ranked the
   consolidation above the fold on 2026-10-13.

STATE, 2026-10-16T10:3xZ (Flint guards Vapor, 9b835d, amendment at the owner's correction): "owner-gated" was
abolished by PDR-100 and "at the owner" names no item, so work behind either phrase is lost; the two phrases this
seat wrote above are corrected in place. The decisions put to him, exact: (1) the operator-profile scope line for
this repository line, whose standing text says every Oak surface beyond `git fetch upstream` needs permission, to
carry his word of 2026-10-13 (every read of Oak GitHub permitted, every write forbidden until he lifts it);
written on his word only; the register's one entry graduates on the write. (2) The J2 worktree
(`feat/exchange-j2-docs-validators`): twenty-one added and two modified files, validators for cited paths, cited
scripts, markdown links and lineage names, uncommitted since 2026-09-29, no commit ahead of its base, 346 behind
the default branch; commit and push to its branch, or drop. Work needing a seat, not him: this coordination
branch at day eleven, over its lifetime; the four bot review comments on the merge-tool pull request (item 2
above); the profanity tooling parity (item 3 above, the hook honouring the experience-register exclusion).

None. The items this section carried until 2026-10-02 were re-trued against the estate on
2026-10-02 14:2xZ (each read first-hand at its paths) and retired the same day under the owner's
rulings of 17:0xZ and 17:1xZ ("NOTHING is blocked on me"; nothing is worked on without completion
criteria, a size and a ratified-value line; all of it bounded and finished soon), by the Director's
routing to the consolidation seat. Each took one verb of the owner's triage taxonomy:

1. MCP product analytics: DELETE as overtaken.
2. Monorepo workspace topology: DELETE as overtaken. ADR-227 (Accepted 2026-09-03) and the
   ratified census and config-isolation plans cover the parked ADR's scope; a supersession note,
   if wanted, is a one-line edit on the parked plan, not a decision.
3. MCP launch-readiness ladder: DELETE as overtaken. `first-major-release` is ratified and the
   beta is live; no live document cites the stub, which stays `future` by its own status.
4. External-facing capability corpus: DELETE as overtaken. A plugin shipped (PR #999,
   2026-10-01); the corpus map's two questions were answered by what shipped, and the next
   tranche is a node with criteria, size and value when one is wanted.
5. Native-MCP-auth build-vs-buy: DELETE. The spike is a strategic brief of 2026-06-16 with no
   criteria, size or value line on record; it reopens only as a node carrying all three.
6. Upstream and SDK forks: DELETE as decided. Q-010 was owner-ratified 2026-06-15 and executed
   2026-07-03; the cross-refs half has no owner, criteria or value line on record and is not
   work.
7. Corpus-generalisation Phase 0 scheduling: DELETE as decided and run (2026-07-05). The restart
   and the PDR-122 landing set carry no criteria, size or value line and reopen only as a node.
8. Comms forensics depth and live-event path posture: DELETE. The removal's forensics has no
   criteria or value line, and the recovery point (the parent of SHA:255117a43) resolves and is
   named in this record; the path-bearing events are untracked, and the validator and the write
   hook forbid new ones, so the tracked estate has no exposure and nothing to decide.
9. Markdown→graph inversion ADR timing: DELETE. A sequencing note on an unauthored ADR is not a
    decision; ADR-221 (Accepted 2026-07-31) is the current refinement of ADR-200, and a
    surface-class ADR, if wanted, is a node with criteria, size and value.

