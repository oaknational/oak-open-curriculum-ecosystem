# PR Lifecycle: the review-round state machine

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this when a review round opens, settles or is skipped, and before any re-request of a reviewer.

## The review-round state machine (single definition)

Phases 5–7 drive one coupled loop over review rounds. The contract lives
here, once; the phases reference it. Amendments land in this section, never
as phase-local restatements.

**Response pricing — the intake contract
([PDR-140](../../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md),
owner-ratified 2026-08-31; prose-class changesets).** Before the first
review wave, the pull request description's §Scope — the shepherd's
opening working notes in PDR-140 clause 3's sense, and the one surface
every reviewer reads — declares the intake contract:
artefact class, next verification point, the worthiness-bar reading
that follows from those two, and the settlement-push budget. Thereafter
triage per PDR-140 and
[`review-feedback-defaults-to-triage`](../../../../.agent/rules/review-feedback-defaults-to-triage.md)
(on mixed changesets, the prose findings take this contract; code
findings keep the machine's existing behaviour):
disposition-and-route (with the durable ledger write) or
reject-with-rationale is the default, cures batch into settlement
pushes, and bot lanes batch while human reviewers keep this machine's
existing small/large ask dispositions. PDR-140 owns the clauses; this
block is the firing gate, and the tally (item 2) plus the declaration
are built at PR-open, never reconstructed mid-loop. **Tally semantics
under triage**: the tally keeps counting RAISED findings per settled
round (it measures the sampler); the step-back arms and the
terminal-success state (item 2) read the CURE-WORTHY count — findings
that cleared the bar; and the generator classification runs over each
settlement round's FULL raised set, dispositioned findings included —
an accumulated disposition set that jointly changes what gets built
escalates to a class assessment even at a cure-worthy count of zero.
The settlement clock is the countdown to the next batched settlement
push; pushes changing no reviewed content (a CI cure, a sync) sit
outside the budget and never carry cures. In-loop, this machine is
sufficient by design (PDR-140 clause 8): needing an out-of-band
cognitive-skill invocation to correct a running loop is a defect
against this skill — file it as one. Two mechanics of the gate that
prices this block (measured 2026-09-27): it reads the FIRST `budget — N`
match in the pull request body, the intake line, and a rebudget is the
seat's line in `.agent/state/collaboration/review-rebudgets.md`, never an
edit of that number; and GitHub
moves a comment's `commit_id` to the head, so a finding belongs to the
round of the commit its originating review names, never to arrival order,
comment time or the comment's own `commit_id`.

**Disposition format — the recorded fields the tally reads (the
`pr-tally` node's todo 3, 2026-09-12).** Every reply or comment that
dispositions a finding is signed as `isSignedSelfReply` in
`agent-tools/src/pr-watch/reviewer-legs.ts` already defines, unchanged:
its final line begins with an em dash and ends with the seat's
`(<six lowercase hex>)` prefix or the token form
`(<six lowercase hex>-<three hex, either case>)`, nothing after it. It
OPENS with the bar marker: a bold span whose ENTIRE text matches,
case-insensitively, an optional scope prefix `In scope,` or
`Out of scope,`, then exactly `Over-bar` or `Below-bar`, then an optional
`on prong one` or `on prong two`, then an optional full stop — and
nothing else. `**Over-bar**`, `**In scope, over-bar**` and
`**Over-bar on prong two.**` read; `**Not over-bar**`,
`**Below-bar, not over-bar**` and any span with other words read as no
marker. The prong and the scope reading are stated where they apply, and
the reply states them BEFORE any cure is written: naming the generator
twice did not stop cure-reflex rounds at one seat, and stating the prong
did, at once (2026-09-12, #136 and #138; "a sentence that must be written is
a step"). The count does not read them. After the marker comes the disposition
sentence: `Cured in SHA:<sha>` (the `SHA:` prefix and seven to forty
lowercase hex characters, bare or inside a code span), `Routed to <home>`, or
`Rejected` with the rationale — the convention for a reader; the raised
count reads the marker only, so a disposition whose sentence lacks the verb
is still counted there. On a body-only line a ` · ` closes the item and the
disposition sentence follows it, as in `· item 1 of 3 · Cured in SHA:<sha>`;
`pr tally` keys the line by its reference. A reply on a review thread inherits the thread's head and
anchor from the harvest. A finding that lives only in a review body (a
Copilot suppressed item, a Codex body item) has no thread, so its
disposition is an issue comment carrying ONE LINE PER FINDING: the marker,
then the reference `head SHA:<sha> · review <id> · <path>:<line> · <item> ·`
— the review's own id (two reviews by one reviewer can bind one head), the
body's anchor for the item, and an item key that survives two findings at
one anchor: a Codex item's bold heading, a Copilot suppressed item's
ordinal in its block (`item 3 of 6`), or `thread <id>` when the body item
restates an inline thread at that anchor and is counted once — then the
disposition sentence. The reference is the recorded field that binds the
line to its round and item; a body-only disposition without it, or a
comment that batches findings under prose headings, reads as "manual tally
required" for those items, exactly as an unmarked review body does — where
an unmarked body is one carrying finding prose without the reviewer's
markers (a sentence under a "Findings: None" heading that says conflicts
remain is a finding to test, never prose: an overview said so above three
true contradictions, and a watch counting threads alone fired READY under
a body listing "previously missed" findings, 2026-10-02); a reviewer's
no-finding boilerplate carries no item and raises zero,
never manual — and boilerplate is proven by the reviewer's own marker parse
yielding no item, never by a footer: Codex's ordinary summary has no
badge-and-heading item; a Copilot body counts as boilerplate only when its
suppressed-findings block is absent or empty, because its "Comments
generated: 0 new" footer coexists with suppressed items (two recorded
reviews say 0 new and carry fifteen and eight). The
cure-worthy count reads the marker and nothing else (a below-bar finding
and a build-changing one can both be routed to a home); signed replies and
comments are excluded from the raised count (item 2). The recorded corpus
that fixed this format is OCE's harvest of its pull request #135 (a fixture with a README in that
estate: that repository's review data, never carried); each estate's own
corpus is recorded at its first tallied pull request.

1. **The compound read.** One GraphQL selection is the BASELINE compound
   state — it answers most PR-state questions, but two inputs come from
   elsewhere and are added on top of it: the reviewer-leg SATISFIED verdict
   (items 1 and 3: ANY Phase 3-harvested review binding the current tip —
   the per-author `latestReviews` pointer below can point BACKWARDS when an
   older-tip review job completes after a newer push) and the expected
   reviewer set (item 3: read from the pull request's reviews and request
   history). The selection:
   `headRefOid` (the current tip every review binding is compared
   against) + `mergeStateStatus` + unresolved `reviewThreads` count +
   `statusCheckRollup` + `latestReviews(first:20){totalCount
pageInfo{hasNextPage endCursor} nodes{author{login} commit{oid} state
submittedAt body}}` — the per-author latest-review connection, verified
   live on PR #391, 2026-07-16 (the leg added 2026-07-16, PR #390). A
   bounded `reviews(last:20)` read is WRONG here: a long review history
   pushes an earlier bot's latest review out of the window (#390 exceeded
   20 review records), and omitting `body` makes a reviewer's skip marker
   unreadable. Treat `totalCount > 20` as truncation and page before
   concluding a reviewer is absent (re-query with
   `after: <pageInfo.endCursor>` until `hasNextPage` is false). The `pr view --json` projection is the
   state, never the evidence: a merge verdict reads the paginated connection
   (three truncation points: `latestReviews`, commits bounded at 100, the
   comments' edit flag; 2026-09-20). `latestReviews` serves ONLY the
   reviewer-leg and settled checks (items 3–4, latest review per author);
   never the tally (item 2); it CANNOT
   reconstruct round history — rows vanish from the connection whenever a
   reviewer posts again.
2. **The tally store.** One row per settled round, `{round commit SHA,
raised count, cure-worthy count}` — the raised count is every finding
   in reviews bound to that commit (the sampler record); the cure-worthy
   count is the subset that cleared the PDR-140 worthiness bar, and it
   is the count `c[n]`, the terminal-zero test, and both step-back arms
   read (a round can settle at raised > 0, cure-worthy = 0: that IS the
   terminal success state under triage). In lanes PDR-140 excludes
   (code-class changesets; human and code findings of mixed ones)
   PDR-140's prose pricing does not apply; the bar is the specification
   the pull request carries — its tests and recorded fixtures: a
   verified-correct finding that a tested or recorded input exercises is
   cure-worthy while the declared settlement-push budget lasts; a
   verified-correct case no such input exercises, and every finding once
   the budget is spent, is a fixture at pickup — Phase 4's state 3,
   dispositioned below-bar with the reason and routed as that state
   routes, never a mechanism edit (PR #139, 2026-09-12: reading "verified correct" as
   "cure-worthy by definition" on an instrument over an open input space
   ran seven settlement pushes against a declared budget of two and 98
   comments, every finding correct, none exercised by a recorded input,
   until the owner stopped the loop — the out-of-band correction this
   block names as a defect against the skill). Rows are PERSISTED in the
   shepherd's working notes and built from the Phase 3 full harvest — each
   review thread's originating review carries its commit binding
   (`comments.nodes[0].pullRequestReview.commit.oid`). Findings are counted
   from BOTH harvest surfaces: review threads AND review bodies bound to
   the tip — a summary-only review carrying findings in its body (a shape
   claude[bot] posts) otherwise never enters the round count, and "settled,
   zero new findings" can read true against a disagreeing body (pair
   observation, 2026-07-16). For this to be reproducible the Phase 3
   harvest RETAINS each review's own `commit.oid` alongside its body
   (Phase 3 surface 2), so body findings bucket by commit exactly as
   thread findings do. ONE LOGICAL FINDING COUNTS ONCE: a body finding
   that restates a finding already represented by an inline thread of the
   same review does not add to the tally — dedupe within the review by
   anchor and substance, recording the dedup in the working notes where
   exercised. Under SHARED CREDENTIALS, the agent's own disposition replies
   register as reviews by the credential owner — sign every bot-visible
   reply with the agent identity tuple as the FINAL line, opening with an
   em-dash: `— <name> (<session_id_prefix>)`. The parenthesised field is
   the bare `session_id_prefix` (the join key), never the MCP-145
   visual-disambiguator display token — the detector tolerates a pasted
   token defensively, but the bare prefix is canonical. The auto-exclusion
   binds only for the standard six-lowercase-hex prefix shape; a seat
   whose prefix falls outside it (override values, a non-hex seed,
   `unknown`) still signs — its replies are not auto-excluded, costing at
   most a bounded settle delay. A leading `[Agent: …]` marker
   (identify-as-agent-under-shared-credentials) composes with, never
   replaces, the final signature line. EXCLUDE self-authored signed
   replies from the round tally (drive
   precedent 2026-07-20; an unsigned self-reply reads back as owner round
   activity and falsely re-opens the round). A finding whose review binds to an ALREADY-SETTLED round's
   tip AMENDS that round's row (the tally records truth, not the order of
   discovery); the settled round does not reopen — the late finding is
   worked as current-round work — and the trigger arms evaluate the
   amended history only from the CURRENT round forward, never
   retroactively re-firing over past rounds. NEVER derive the
   tally from `latestReviews` (item 1: rows vanish), and NEVER bucket by
   arrival order: reviews bind to the tip they reviewed, and a review bound
   to an older tip can land after a newer push (round-2 correction,
   2026-07-16 — on #390 a review for `861bb8924` arrived after `783c567af`
   was pushed; arrival-order tallying charges findings to the wrong round
   and can falsely trigger, or mask, non-convergence). Convergence is the
   per-round count strictly decreasing (under PDR-140 triage, read on
   the cure-worthy count per the firing-gate block above). The
   born-sketch plan-PR convergence cap (owner ruling 2026-07-25) is
   subsumed by PDR-140's intake contract. The cap's terms — after round 4,
   disposition to named homes unless a finding shows an actual falsehood;
   merge at any settle-green tip whose deltas are cap-dispositions or
   falsehood-cures; hard-stop only for new owner parameters — now read
   through the bar: for plan-class artefacts the verification point is
   pickup, so a falsehood earns a cure only if it would mislead before
   pickup (PR #32, 2026-08-31: reading every technical falsehood as
   cure-worthy ran the loop to eleven waves; the bar reading is what lets
   the loop terminate). The cap's four-round full-engagement grace is
   deliberately gone — triage binds from wave one. **The step-back trigger is
   mechanical, with the exact predicate `c[n] >= c[n-1] AND
c[n-1] >= c[n-2]` (two consecutive non-decreasing transitions across
   three settled counts) OR 4 total settled rounds in the epoch — and
   EITHER ARM FIRES ONLY WHILE the latest settled round's count is
   non-zero**: a zero-finding settled round is the terminal SUCCESS state
   and takes precedence (3→2→1→0 is convergence completing, not a
   step-back; without this precedence a fourth settled round could read
   merge-ready and step-back-mandatory at once) (owner correction,
   2026-07-16, PR #390: 8 rounds / ~38 findings ran
   unnoticed as non-convergence because nothing counted; predicate pinned
   2026-07-16 after one shepherd applied two different readings in one
   day). A CLASS FIX states, once, the invariant the findings were
   sampling and demotes the sampled cases to fixtures — a case the rounds
   did not name is then a fixture at pickup, never a mechanism edit; its
   sweep terms are the CHANGE's own before→after words, never the findings'
   vocabulary (a class fix that swept for the reviewers' words missed the
   word its own amendment had changed and cost a further round,
   2026-09-09); and before its push every surface carrying the changed
   vocabulary, order or bound — the touched files' siblings, the rules and
   skills they cite, the adapters and index rows — is read and cured in the
   same push (the read whose absence cost one records PR eight rounds,
   2026-09-08). The class-fix
   push that answers a step-back OPENS A NEW CONVERGENCE EPOCH: the tally
   re-baselines at that push — round counting and both trigger arms restart
   within the epoch, and prior-epoch rounds stay recorded as history. A
   second step-back firing on the same PR is terminal for fix-pushing: do
   not attempt another class fix by default — split the PR along the
   finding corpus's class boundaries, or route the corpus to the owner with
   a verdict (round-6 correction, 2026-07-16: "4 total rounds" is
   monotonic — without the epoch reset the trigger stays true after the
   mandated class-fix push and the machine has no executable next
   transition). The second step-back is an absolute binding, and its
   residue gets ONE named home before the next round arrives — otherwise
   every later finding re-opens the "is this one falsifiable" question
   (rounds eight and nine on one PR, eight findings dispositioned with
   falsifiers and homed as one bundle, 2026-09-05). **Ahead of these failure arms sits the round-budget
   expectation (PDR-132, which owns the budget value)**: the transition
   fires when an over-budget round OPENS — the first review activity
   binding a tip after the budgeted number of rounds has settled, NOT
   when that round's tally row settles — recording budget-exceeded in the
   working notes and running the generator question before the round's
   findings are cured. Past the budget, on a prose-class changeset or the
   prose findings of a mixed one (PDR-140 §Decision's scope), the ratchet
   binds: a finding earns a cure only over PDR-140's two-prong worthiness
   bar — it would mislead a consumer of the artefact before its next
   verification point, or it changes what gets built — evaluated on the
   surface where the defect lives; a broken link, a validator failure and
   a statement that would mislead a reader acting on the artefact are the
   common instances, never the whole test. A statement wrong under a rule
   today is NOT over-bar per se (PDR-140 clause 9, amended 2026-09-07: five
   records-class PRs ran seventeen rounds and fifty-three cures by reading
   every such statement as a mandatory cure and rebudgeting at every
   exhaustion, until the owner invoked `proportionality` and `pr-lifecycle`
   out of band with no words and the seat read the invocation as the
   clause-8 correction — the anti-pattern recurring). Under clause 9, on a RECORDS-CLASS PR
   (verification point merge; born-sketch plans and other prose classes
   keep clause 4 unchanged) the rebudget is granted ONCE, its push carries
   over-bar cures and queued ledger writes only, and a later over-bar
   finding still cures in a push carrying nothing beyond that cure and any
   queued ledger writes — the cure obligation survives every exhaustion;
   post-final-head route writes land together in at most one ledger push,
   and a later route's write goes to the seat's field notes (or a records PR of
   the lane already open), named in the reply — the reviewed PR never
   reopens for it;
   a routed residue's named home is an existing surface — a register row
   or a PR already open for its own story — never a PR opened to carry
   residue, and a residue PR that exists anyway is terminal: a settlement
   budget of one push, no rebudget, the late-cure path unchanged, no
   further residue PR. The terminal second step-back above and clause 9(b)
   compose rather than contradict: the terminal binding ends class fixes and
   rebudgets, and clause 9(b)'s late cure stays the one door — for an
   over-bar finding only, in a push carrying nothing else (Director ruling
   2026-09-08 when the two met on one tail). Everything below the bar is dispositioned without a diff (the
   lead's ratchet ruling on #961's round four and the owner's word on its
   wrap PR — "ignore bot comments … less than a P1 or equivalent" —
   2026-09-03). For broken code the owner's word holds whatever the budget
   (recorded in the Director's formation letter of 2026-09-17 as said the day
   before): "If you know there is broken code, fix it". On 2026-09-27 it
   carried one named fix push for a verified code defect past a spent round
   budget; it never means a pull request per true finding, a reading that fed
   twelve rounds on one pull request. A code-class finding is outside this prose pricing: a
   verified defect follows the code-review state machine's own transitions
   (PDR-132's round budget, the step-back arms above, and item 2's
   specification boundary), and its cures land inside the same declared
   settlement-push budget — a code loop with no cap ran seven pushes on
   PR #139 (2026-09-12). The budget is enforced at the push: the review
   cost gate (`agent-tools review-cost gate`, in the pre-push hook) prices
   every reviewed round and prints `warn` at half the declared budget and
   holds the push past it (BUDGET-EXHAUSTED) until the seat writes one line
   per push in `.agent/state/collaboration/review-rebudgets.md`. `warn` is this machine's
   re-pricing checkpoint, answered once in the round's disposition
   comment with one of three moves — stop and reject the rest, split
   along the finding classes, or rebudget by the seat's own decision,
   recorded as that line, never the owner's; pushing anyway is not a move. The tip of the LAST budgeted settlement push — the
   declared budget (two by default, PDR-140 clause 4) plus any rebudget
   recorded when exhaustion left a mandatory cure pending — is the FINAL
   HEAD, named on the PR when that push lands. Read with the owner's ruling of
   2026-09-14, verbatim "I don't want the number of rounds of PRs to go up": the
   rebudget licenses the one settlement push that carries the pending mandatory
   cure and the dispositions, never a further cure round after it; past the round
   budget each later below-bar finding is a disposition riding the settlement,
   and a later over-bar finding takes PDR-140's late-cure push (clause 4; 9(b)
   on records-class). A prose-class pull request took two rebudget pushes
   under clause 4 before the ruling reached its seat (2026-09-24). A binding
   worth declaring names its exception in advance (a
   statement a rule falsifies, cured with a sweep) or is owner-gated from
   the start: a "no further cure push" declared before reading what the
   next round could hold broke one round later, and on a sibling PR a
   binding with an unnamed exception clause broke at round six while the
   absolute one held (2026-09-05). On a SKETCH-class PR a post-budget
   finding is pickup-shaped by construction — it describes work not yet
   done — and gets a falsifier row rather than a cure push, unless it
   clears the bar's second prong (it would change what gets built at
   pickup) or names a defect on an already-served surface, which cure
   where the bar says; a sketch's loop
   converges only when someone names the final head, because a reviewer's
   supply of next-site findings on undone work is unbounded (eight rounds
   on a one-file sketch, 2026-09-05). The arms above stay the mechanical backstop, not
   the first alarm. **The arms fire on GENERATOR recurrence, not singleton
   noise**: before acting on a fired arm, classify the round's findings —
   a stream of distinct, unrelated mechanical singletons (each with a
   different generator) routes to a coverage-noise assessment rather than
   terminal escalation, while findings sharing one generator confirm the
   fire (worked instance 2026-07-20, one PR: five distinct mechanical
   singletons false-refired the count arm; the true guard fire came two
   rounds later — nine findings, one generator). The classification is
   recorded in the working notes; a real generator PRESENTING as
   singletons is the known residual risk, so the assessment must name the
   generator-absence evidence, not just assert it. **Reflexive loops may
   never go quiet — then the exit is a JUDGEMENT, capped on ROI and risk,
   never on round counts** (imported 2026-07-20 from a sibling estate's
   owner ruling; local worked instances the same day: nine rounds, eight
   real findings, risk mass falling each round). When each cure creates
   the surface the next round probes (gate-shaped code especially),
   validity is not the exit variable: triage each new finding on marginal
   expected value vs full cost (including permanent maintenance friction)
   AND a tail-risk veto that fixes any genuinely new severe class
   regardless of the curve, then exit by reasoned per-site disposition
   once findings restate a documented residual. Track findings-per-round
   and risk-mass trend as the crossing-point telemetry; record the round
   count as the observed crossing point, never as the rule.
   **Recovery for an over-scoped PR already in flight — the two-class
   disposition ruling (owner-ratified 2026-07-25, #529; precedent: the
   MCP-56 dispositions-only round):** a multi-story PR whose reviewers
   re-review the whole diff on every push cannot reach the zero-new-findings
   exit — the SURFACE, not diligence, generates the findings (#529 ran
   14→19 unresolved across nine push-per-cure pushes, three rounds, no
   convergence, checks green throughout). Batching one adjudicated round
   per push cures only the re-trigger half; the other half is
   dispositional. Classify every finding: **CLASS F** — the PR would LAND a
   false statement → cure in the PR; nothing false lands. **CLASS P** —
   true and valuable, but about how the named work is EXECUTED later →
   reply naming the owning ticket and resolve WITHOUT growing the diff. A
   Class P reply must name a real ticket — "later" with no home is
   ignoring, not dispositioning. The durable lesson sits upstream: a round
   budget is a SIZE constraint in disguise (PDR-132 binds it at authoring
   time; single-story PRs are the generator fix) — this ruling is the
   in-flight recovery, never a licence to open multi-story PRs. A cure
   that ADDS surface (a promoted module, a new file) is authoring, and
   the budget re-binds at that moment: budget the promotion as a new
   changeset, or expect the ratchet to run again over the new surface
   (2026-08-19: rounds 3–8 on one PR each found real holes in code born
   in round 3's cure).
3. **Reviewer-leg states**, computed per (reviewer, tip): **SATISFIED** —
   ANY harvested review by the reviewer binds to the current tip AND
   carries a SUBSTANTIVE body: non-empty after trimming, and not a skip
   marker (the
   Phase 3 harvest is the source; the compound read's `latestReviews` alone
   can hide this when overlapping review jobs complete out of order — an
   older-tip review landing after a current-tip one makes the author's
   "latest" point backwards, leaving the leg falsely OWED and untouchable
   by the timeout). A review BINDS the tip exactly (it names the tip
   commit) or by content: the commit it names carries the same patch as the
   tip against its merge base with the base branch as read now (`git
   patch-id --verbatim` of each commit's diff from GitHub's compare
   endpoint). A PURE SYNC is a merge of the base that leaves that patch
   unchanged; a clean merge is not always pure, since a base change inside
   a hunk's context lines changes the patch. `pr state` names the inference
   in the leg's evidence, and a commit whose content it cannot read binds
   exactly or not at all. A review bound only by content does not stand in
   for a round requested of its reviewer at or after it: a pending request,
   a review-request or ready-for-review event, or an `@codex review`
   comment (GitHub's pending requests never list a bot, so `pr state` reads
   the rounds from the pull request's history). The leg waits for that
   round. The door does not wait for a run nothing on the pull request shows, such as Codex's
   own review of a push: a result it lands after the merge is a post-merge
   finding, fixed forward. The limit is a decision: a base change outside
   the patch that alters what the pull request's code does still binds,
   and the synced head's checks cover it
   (OCE's `agent-tools/src/pr-watch/content-binding.ts`). An EMPTY body satisfies nothing: replying to a review
   thread through the API creates a review with an empty body under the
   REPLIER's identity, so a pull request whose author dispositioned
   findings carries tip-bound empty reviews of its own (seven on #142's
   tip 92018c1f1, 2026-09-12; seven on #147's tip 15de4bc69, 2026-09-15),
   and those must never read as a review. The pull request's own author is
   no reviewer of it either, whatever they write. The empties are COUNTED in the leg's detail, never
   dropped silently: a predicate over a filtered set says how many items
   it filtered and why, or an empty result set reads the same as a
   satisfied one. The leg's SATISFIED reads the LATEST LANDED review
   binding the current tip (exactly or by content) whose body is non-empty, unsigned and not a skip
   marker (a skip marker is no reviewer
   activity) — never the author's globally latest review and never an
   empty-bodied one: the leg measures REVIEWER activity, not the seat's own
   dispositioning (2026-09-15, #147: the quiet window
   anchored on the seat's own reply, seven minutes after the round's last
   real review; the signed-self-reply exclusion did not catch it, because an
   empty body carries no signature to detect). A reviewer's reported result has TWO
   transports, and the leg reads both: the review object, and a completion
   comment on the conversation — the Codex connector's transport for a
   zero-findings run ("Didn't find any major issues", naming the commit it
   read), which by the owner's ruling of 2026-09-16 is a positive result,
   not missing evidence (OCE's merge-door comment-evidence decision record of
   2026-09-16).
   The connector also keeps one summary comment per pull request, which it
   rewrites on every run; the completed Code Review row of its table names
   the commit a code review read, whatever it found (findings arrive as
   review objects and threads, which the leg reads first). Such a comment
   SATISFIES the leg when its author is an
   expected reviewer, it is unedited or last edited by its author (the
   author's rewrite is its report; an edit by any other account is not), and
   the commit prefix it names resolves to exactly one commit of the pull
   request, that commit binding the current tip (exactly or by content,
   above); the evidence names the
   transport. An expected reviewer's comment that fails a
   precondition, on a leg the tip does not otherwise satisfy, is never read
   as no comment: the verdict is `UNCLASSIFIED-EVIDENCE`, naming the
   precondition and quoting the comment (a near-miss that reads as silence
   puts the reader back where they started); the door refuses it by name,
   and the cure is a fresh result on the tip (an `@codex review` comment),
   never an edit; a summary whose Code Review row is still running is
   refused as such, and its cure is to run the door again when the row
   completes. The refusal decides the verdict when the round is
   otherwise settled or when it is the blocking reviewer's; a live run
   outranks it, and a refusal on another reviewer rides in the evidence
   beside the blocking leg's own state. A vendor asked for a round that
   cannot review leaves its leg to the timeout; the tool takes no declaration
   that a vendor is down.
   **SKIPPED** — via a tip-scoped marker, or via the timeout. The MARKER
   leg: an explicit skip marker in a review body satisfies SKIPPED only
   when its review binds to the current tip, OR when its body declares a
   terminal / until-re-enabled scope. The skip phrase counts only outside
   quotation: inside a double-quoted or code span it is a reviewer quoting
   it, and the body is a review. A reviewer QUOTA notice posted as a
   tip-bound review ("unable to review … quota limit") IS such a
   scope-declared marker (scope: quota restored) and NEVER counts as a
   zero-finding review — reading a bounce as settlement is the silent-wait
   class at the reviewer leg (worked instance 2026-07-21: quota bounces
   estate-wide were ruled SKIPPED by the owner). The door reads a quota
   skip as `QUOTA-SKIPPED` and a timeout skip as `SETTLED-NO-REVIEW`, and
   refuses both; the one action is a fresh round asked and answered. A vendor ERROR
   review (a body recorded in `pr-watch/vendor-error-reviews.ts`, such as
   Copilot's "encountered an error and was unable to review") is neither a
   review nor a marker: whatever its state it satisfies no leg, the leg's
   detail counts it, and its cure is a fresh request of that reviewer. A scope-declared marker is re-checked
   each round against OBSERVABLE state and holds until its stated condition
   ends (e.g. spend restored); each re-check RECORDS condition, observed
   state, and verdict in the shepherd's working record alongside the skip
   evidence below. A marker whose condition the shepherd CANNOT evaluate
   against observable state falls through to the timeout exactly as an
   unscoped marker does — an unevaluable scope re-checking to nothing each
   round would readmit the unmaintained-marker disease through the scope
   door (round-6 correction + pair fold, 2026-07-16: `latestReviews`
   retains each author's latest body, so an unscoped early marker would
   otherwise satisfy SKIPPED for every later tip forever). The TIMEOUT leg:
   no review bound to the tip after the checks-green timeout
   (>10 min from the tip's checks reaching green; a request still outstanding past it on an OWED leg is the
   leg nobody served, and the timeout ends the watch; a re-request on a leg
   already SATISFIED by a tip-bound review is item 4's round in flight,
   never a skip); record the skip with its
   evidence (reviewer, tip SHA, timeout bounds) in the shepherd's working
   notes (round-2 correction, 2026-07-16: without the timeout the gate goes
   permanently unsatisfiable the moment a reviewer stops reviewing — on
   #390, claude[bot] posted a spend-limit skip review on the first commit
   and nothing on any later tip, so every subsequent tip would read owed
   forever with no tip-specific marker obtainable). **UNOWED** — the reviewer has
   reviewed an earlier commit of this pull request, has said nothing with a
   body on this tip, and no round is asked of them since that review: one
   review of any commit meets the rule that a pull request is reviewed, the
   leg settles, and a request makes it OWED again. It holds for every
   reviewer, whatever the base branch is configured to review. **OWED** —
   otherwise. The gate never waits more than one timeout
   for any single reviewer.
   CRITICAL first-round rule: before anyone has reviewed and with no round
   asked of a bot, the EXPECTED reviewer set is empty, and an empty set
   never settles: the tool reads SILENT-WAIT-NO-REVIEWER and refuses. A
   review is owed where the change's complexity justifies one, and the
   judgement is the merging seat's: for a change simple enough to need
   none, `merge-bot merge --no-review-reason-file <path>` posts the reason
   on the pull request and merges. Checks, threads and draft state hold as
   before, and the tool refuses, saying why, while anything shows a review
   exists or can have started unseen: a review by another account (a
   notice that no review occurred is not one), a review-run listing not
   read in full, or a pull request marked ready or gone green within the
   last quiet window. A bot
   the repository reviews with automatically joins the set when its round
   is asked or its review lands, and is OWED from the request until it
   posts or the checks-green timeout fires. PDR-140's loop discipline
   governs each leg's rounds like any other's. How a reviewer's leg binds
   a tip, first-hand on 2026-09-09/10 across nine landings: Copilot
   reviews the FIRST push and any tip the bot explicitly requests it on
   (below); the Codex connector's own text lists its triggers as open,
   ready-for-review and an `@codex review` comment — a push is not among
   them, and #147's integration head (pushed 2026-09-15 ~15:3xZ) drew no
   review in the fourteen minutes before an `@codex review` comment, though
   rounds on #105, #106, #108 and #110 had arrived after pushes — so
   a seat that needs Codex on a new tip requests it with an `@codex review`
   comment on that tip rather than waiting on a push, posted as the bot (a
   bot-posted `@codex review` drew the connector's reaction in thirteen seconds
   and a clean review three minutes later, 2026-09-24; the owner's account is
   not needed for it); while its account
   has no credit it posts "Codex usage limits have been reached for code reviews" on
   the pull request instead of a review (first on #116, four seconds after
   its creation on 2026-09-10 06:53Z; on #117 at ready-for-review) — the
   owner named the outage at 08:3xZ (that outage ran to about
   2026-09-16). A reviewer's reported result has two transports, and the
   leg reads both: the review object, and a completion comment on the
   conversation. The Codex connector's completion comment for a
   zero-findings run ("Didn't find any major issues", naming the commit it
   read) is a positive result, not missing evidence (owner ruling,
   2026-09-16). **The front door reads the reviewers from the pull request
   and is told none: a review in progress is waited for, one review of any
   commit exists, and every review is dealt with.** A reviewer is a bot a
   round is asked of, or the author of a real review; a pending request of a
   person is not waited for. A reviewer whose review of an earlier commit is
   in owes nothing on a later tip until a round is asked of them. A
   subagent review of any kind,
   adversarial included, posted on the pull request with every finding
   dispositioned and reported back to the seat is a review leg, BOUND TO
   THE SHA IT REVIEWED exactly as the vendor leg is bound per tip: the
   posted review names the head it read; the landing premises record that
   sha and every push since; and those pushes may carry only cures of the
   posted findings, the tip sync (a pure one; a sync that changes the pull
   request's own diff is other content) and landing-defect cures (a red required
   check) — a push carrying any other content needs a fresh leg on the new
   head (#117 and #113 landed that way on 2026-09-10, each with a posted
   Opus review and Copilot; #116's adversarial leg read 39e9cc36f and the
   four pushes after it were its cures, the sync and one landing defect). The tool counts the reviews the pull
   request shows (`expected-reviewers.ts`), so the subagent leg is the
   MERGING SEAT's own recomputation — the posted review and its dispositions
   named on the landing premises, the same seat-side check item 5 names for
   the tally state. With no review the door refuses, and the seat requests
   one; a machine-checked subagent-leg input is the named
   follow-up on the agent-tools-watch-commands node. **A reviewer silent
   on EVERY pull request at once is that
   vendor's availability, never a pull-request shape**: read its own
   notice on the pull request or ask one question — did any pull request
   get that vendor's review after time T — then declare it once on the
   stream ("vendor unavailable, from, until") and shape nothing around it
   (the 2026-09-10 outage was on the board as the connector's own comment
   from 06:53Z; seats shaped pull requests around the silence until the
   owner named it at 08:3xZ). A fresh pull request, where one is opened
   for any reason, needs a NEW branch name because the platform refuses a
   second open pull request on a branch that already has one (`gh pr
create` on such a branch exits non-zero with "a pull request for branch …
   already exists" and the EXISTING pull request's address inside that error
   text, gh 2.97.0; a script that keeps the output and drops the exit status
   reads that address as a new pull request), and closes
   its predecessor with a pointer once it is open. The ruling's grounds,
   owner verbatim: "policy on PR reviews is that a codex or copilot or
   external claude review is desirable, and more vendors is better because
   that means more perspectives and more approaches, but sometimes those
   options are not available, and development still needs to happen. Note
   that you can always have a subagent perform any kind of review,
   including adversarial, and post findings both back to the calling agent
   and to the PR." A bot asked for a round that never reviewed settles by
   timeout to SETTLED-NO-REVIEW, which the tool refuses by name; that
   verdict has one exit, a round asked again and answered. The expected set's SOURCE is the
   pull request itself (`expected-reviewers.ts`): the bots a round is asked
   of, a review connector that has commented, and the authors of real
   reviews other than the pull request's own author. It is read from the
   full review harvest and the request history, never from `latestReviews`.
   An initial tip nobody has reviewed and no bot is reviewing has an empty
   set, which reads SILENT-WAIT-NO-REVIEWER and is merge-ready only on the
   seat's stated reason for no review (`--no-review-reason-file`).
4. **Round settled; merge-ready.** A round is SETTLED when every expected
   reviewer leg reads SATISFIED, UNOWED or SKIPPED for the current tip (a
   SKIPPED leg ends the round and lets a watch stop, and the door refuses
   it: the door merges only where every leg reads SATISFIED or UNOWED) AND the
   round's boundary reads closed from MEASURED state: no expected reviewer
   has an outstanding review request, and no live review run mapped to the
   PR is observed. The run leg's contract, exactly: an OBSERVED live run
   mapped to the PR is a measured guard and blocks settlement; an
   unavailable or truncated run surface is named on the settled verdict and
   does not block. The asymmetry is measured: `gh agent-task` lists
   coding-agent sessions and never carried a review round, so the review
   round's own signal is the request, read on every compound read, and
   blocking on an optional gh extension being installed and readable (a CI
   host has none) would be the SETTLED-NO-REVIEW deadlock in another coat
   (Director's verdict on #65, 2026-09-14) (round-3 correction, 2026-07-16: without the skip clause a
   timed-out reviewer stays bound to an older commit and the settled state
   is unreachable). After a pure sync, a leg SATISFIED before it stays
   SATISFIED by content, and the synced tip settles at its first green once
   the round reads closed, by intent. A pure sync opens no round: the tally
   (item 2), the round budget and both step-back arms bucket a review by the
   commit it names, never by content binding, so its findings count once,
   in their own round. The door also holds a QUIET WINDOW: a round whose
   legs are settled reads `SETTLING-QUIET-WINDOW` until more than ten
   minutes have passed since the latest tip-bound review (or since checks
   went green where no review binds the tip), and the door polls through
   it; the owner, who can see a review round start or finish, acts from
   that direct visibility (owner word
   2026-07-25; #518 and #534 were owner-merged inside the window,
   correctly). The measured state read beside the window (owner word, "nothing is happening on
   the PR ... the 'quiet window' could be replaced with measured state",
   2026-09-13, on #56): the platform clears the request when the review
   lands, the compound read brackets its thread read with a review harvest
   on each side that must agree, re-reading on a landing (so a review seen
   landed has its threads on the read, and one not yet landed shows as its
   request; a round opening after the bracket is the next poll's, or the
   post-merge harvest's), an OWED leg nobody serves is ended by item 3's
   timeout, and a re-request on a satisfied tip
   is bounded by the watcher's poll budget. MERGE-READY is a settled round that passes
   item 5's recomputed full gate (item 2's
   semantics under PDR-140: a round whose raised findings are all
   validly dispositioned-with-resolution is merge-ready without another
   push — the pre-triage "zero new findings" reading recreated the
   cycle PDR-140 retires).
5. **The merge boundary.** Merging takes exactly three sanctioned shapes,
   all issued at a freshly RECOMPUTED full gate. For BOT merges the front
   door is `pnpm agent-tools merge-bot merge --pr <n>`
   (MCP-508): it recomputes the LEG-DRIVEN settlement verdict itself,
   merges on SETTLE-READY (or, for a pull request nobody has reviewed, on
   the seat's stated reason) with the verdicted tip's sha pinned, and
   refuses by verdict name. The tool reads checks, threads and reviewer
   legs. The zero-undispositioned and cure-worthy-zero legs above are the
   MERGING SEAT'S own recomputation at the boundary: the seat reads each
   review body's findings, suppressed ones among them, each rejection's
   rationale, the cure SHA's presence on the branch, any thread resolved
   without a disposition, and prose findings a summary carries. SETTLED-NO-REVIEW, the timeout-settled round
   item 3 describes, is watch-endable but NEVER
   merge-eligible, on any pull request. The Copilot leg, when a review of the tip is wanted for a
   stated reason (Phase 2's review request policy; never by default), is
   obtained by a review request on the tip,
   `merge-bot pull-request request-review --pr <n>`, the bot's own call
   (`.agent/reference/merge-bot.md` records what it depends on and what
   was observed): the timeline shows `review_requested Copilot` in the
   bot's name within seconds. Verify on the
   timeline or the GraphQL `reviewRequests` connection, since gh's
   requested-reviewers list never shows a Bot request, and never through
   the draft/ready toggle, which fires nothing on a pull request already
   undrafted once. After a push, read `pr state` on the new tip: a leg it
   reads SATISFIED, exactly or by content (state machine item 3), needs
   nothing; a leg it reads UNOWED (the reviewer reviewed an earlier commit
   and no round is asked of them since) settles, and is requested only for a stated
   reason; a leg it reads OWED (a review of this tip is due and has not
   bound) waits for it. Every pull request, whatever paths it changes, lands
   only through the front door with every reviewer's leg as the tool reads
   it on the tip — SATISFIED or UNOWED, or the posted subagent review where
   a vendor is unavailable and a review was wanted (item 3's owner ruling of
   2026-09-10). `merge-bot merge` holds every pull request to one verdict:
   every reported check green, required by the base branch's rules or not
   (a review running as a check is waited for); on the bot's own pull
   request, every context those rules require green BY NAME, read from the
   rules at run time; zero unresolved threads; one review of any commit;
   the quiet window elapsed. The two
   non-bot shapes remain: the explicit
   `gh pr merge --merge` command, open only to a credential that cannot
   bypass the ruleset, or ARMING auto-merge — permitted
   exactly and only **at settled-READY under a Director grant**
   (PDR-131, 2026-07-20; arming before settlement remains forbidden —
   the old flat prohibition was born when arming happened at PR-open,
   pre-settlement). The arm moment carries this same recomputed gate;
   an armed intent is a standing merge command, so it inherits every
   leg below — AND its validity is bound to the settled state it was
   armed at: GitHub enforces only checks and threads, never the
   round-owed or body-tally legs, so a NEW review, review comment, or
   harvested finding arriving after arming invalidates the arm. On any
   such signal the arming seat DISARMS (or re-verifies the full gate
   and re-arms) — an armed intent is never fire-and-forget, and a seat
   that arms owns watching for exactly this staleness until the merge
   fires. The recomputed full gate:
   the round reads SETTLED per item 4 for the current tip; zero unresolved
   threads;
   zero UNDISPOSITIONED findings on BOTH tally surfaces (threads AND
   review bodies, item 2 — zero unresolved threads alone can coexist
   with an undispositioned body tally) and a cure-worthy count of ZERO
   (item 2's PDR-140 semantics: a finding validly
   dispositioned-with-resolution does not block the gate; an
   undispositioned or cure-worthy one always does) AND zero NEWLY
   HARVESTED undispositioned findings regardless of
   which round they bucket to (an out-of-order summary-only review bound
   to an older tip lands late: it buckets to its own prior round yet still
   blocks THIS merge moment until dispositioned); **every REQUIRED check from the base branch's
   ruleset PRESENT in the tip's check list BY NAME and green — an
   expected-but-never-created check is simply absent from `gh pr checks`,
   so an all-visible-terminal-green read looks settled while the merge
   405s** (worked instance #517, 2026-07-24: the CodeQL advanced-setup
   workflow landed on main after the PR opened, no `synchronize` event had
   fired since it existed, and its required aggregate was never created;
   any PR open across a required-workflow migration window inherits this
   state; cure — an empty-commit push fires `synchronize` and creates the
   missing run, and the 405 text itself names the missing check: read it);
   every Phase 7 gate leg green INCLUDING
   checks GitHub does not enforce; the Sonar gate passing. At settled-READY the seat
   merges as the bot and notifies the owner at the action moment; it never
   waits on the owner unless the owner has explicitly said to wait (owner
   ruling 2026-09-03, quoted in Phase 7).
   **In a coordinated drive, the settled-round predicate binds GRANTS,
   not just merges**: a routing seat (Director) grants MERGE-ELIGIBILITY
   — the predicate verdict, never a queue position (serial one-at-a-time
   slots and bump-gap waits retired 2026-07-20, PDR-131: merge concurrency
   between eligible PRs is free; quality binds at settled-READY, and the
   2026-07-20 cascade — eleven settled+green PRs landing in ~6 minutes,
   gate green, every Phase-8 clean — is the measured evidence; under a
   strict-currency ruleset the Phase 7 landing slot orders the syncs that
   policy forces, and the grant is still eligibility, never position) — only
   on the item-4 settled verdict and the recomputed full gate above, every
   expected reviewer leg SATISFIED or UNOWED —
   because a grant is read downstream as authorisation-to-act-now, and
   "the executing seat will recompute" is hope, not a gate, under grant
   momentum. The executing seat STILL recomputes at the boundary
   (two layers, both live; worked instance 2026-07-20: one moment-read
   grant raced a composing bot round by 21 seconds and only an unrelated
   third mechanism stopped a premature merge; six post-predicate
   landings, zero races).
   **When the base branch runs a merge queue**, `gh pr merge --merge`
   ENQUEUES rather than merging: the queue owns currency and re-runs CI
   on the merge group, which subsumes the update-branch treadmill — but
   it does NOT cover the composing-round race (the queue enforces
   GitHub's own conjunction, which excludes the round-owed leg), so the
   settled-round predicate gates the ENQUEUE exactly as it gated the
   merge. Verify the live ruleset before relying on either mechanics; a
   merge-group ejection is a real finding to harvest, never a retry loop.
   Queue quirk (worked instance 2026-07-20): a `gh pr merge` that returns
   the queue's strategy notice with a NULL queue entry may still ARM a
   when-ready auto-enqueue intent that fires later (e.g. once a required
   check lands on a fresh head) — after any refused/odd enqueue attempt,
   re-read `mergeQueueEntry` before assuming nothing is armed, and treat
   an unexpectedly-queued PR as an armed intent, not a mystery.
   **Rule-removal disarms first** (PDR-131 §6; worked instance
   2026-07-20: eleven queue-era armed intents survived the merge-queue
   rule's removal and fired as plain auto-merges within ~6 minutes —
   benign that day only because every one was settled+green): armed
   merge intents survive queue/protection-rule removal and fire
   silently, so before removing any queue or protection rule, enumerate
   and disarm every armed intent.

### Read mechanics the settled verdict depends on (consolidated 2026-07-30)

- **Read STATUSES alongside check-runs.** Vercel is a required commit
  STATUS that publishes NO check-run — a check-runs-only read shows green
  with a required context pending or failed. Derive the required list from
  `/rules/branches/<base>` and read each name across BOTH
  `/commits/{sha}/check-runs` AND `/commits/{sha}/status`.
- **A review-request 201 is not a registration.** The REST
  `requested_reviewers` POST's 201 response omits the Copilot handle and
  the roster read is ambiguous in both directions (Copilot leaves it the
  moment it starts). Verify via the issue TIMELINE's `review_requested`
  events, which fire within seconds of the call. Cap identical REST
  retries at two. Three mechanics of that read (2026-08-11/12): the
  review lands under `copilot-pull-request-reviewer[bot]`, so watch for
  landings by the observed-login SUBSTRING (`copilot`), never an exact
  login written from memory (an exact-match filter ran silent ten minutes
  past a landed review); the timeline WRITE can trail a read by up to a
  minute, so one short retry precedes any "dropped" verdict (a seat read
  "no fresh event" seconds after a fire, diagnosed a dead path and routed
  the leg away while the first fire had in fact bound); and re-requesting
  an already-pending reviewer is a silent no-op that mimics a drop, so
  check for a pending request before diagnosing one. There are no
  proven-requester seats and no seat-specific lore (owner, 2026-08-12:
  "it's a cli call, there is nothing special about you calling rather than
  someone else") — a fire with no timeline event gets an instance
  diagnosis, never a routed-away leg.
- **A review row is not a review.** Read the review BODY before counting
  it — a `COMMENTED` row on the exact head once contained only a
  spend-limit skip notice (the spend limit itself is never an agent
  concern; just do not count the notice as a review). And a review PRESENT
  on the PR is not a review OF the merge head — match its `commit_id` to
  the head at the merge moment.
- **Paginate reviews to exhaustion.** `/pulls/{n}/reviews` pages
  oldest-first (default 30): an unpaginated read on a busy PR is
  structurally guaranteed to hide the recent rows — the ones being asked
  about. Bot reviewers are visible only via the GraphQL `... on Bot`
  fragment; REST `requested_reviewers` and `gh pr view` omit them.
- **Run the merge-base deletion sweep before ANY merge**:
  `git diff "$(git merge-base origin/<base> HEAD)" -- <touched paths> |
grep -E "^-" | grep -v "^---"` and read every printed line — each is an
  intended deletion or a silent revert. A stale whole-file capture
  produces a clean, conflict-free overwrite that every gate in the chain
  is structurally blind to (worked instance 2026-07-28: a green docs PR
  one command from silently deleting a landed security clause; the
  stale-capture-wins class with the consequence sharpened).
