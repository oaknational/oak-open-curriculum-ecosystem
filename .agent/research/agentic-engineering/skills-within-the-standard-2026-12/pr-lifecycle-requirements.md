# pr-lifecycle: requirements inventory

Source: `.agent/skills/change-custody/pr-lifecycle/SKILL-CANONICAL.md` (2,267 lines), read in full in six chunks.

Conventions used below:

- Line numbers are the source file's own. A range `a-b` is inclusive.
- The long paragraphs (state machine items 2, 3 and 5 above all) mix requirement, history and mechanics on the same lines. A line may therefore sit in both table 1 and table 2. Coverage means the union of both tables.
- `anchor` is a short verbatim string from the cited lines (whitespace normalised across line wraps), so a row can be matched to the file by search.
- Class rule: `every-use` is kept strict: it applies at any point of any use of the skill, whatever the phase. `phase: X` applies at one phase or one state machine item. `conditional: X` applies only in the named situation.
- The `section` column uses short names: Applicability = "Applicability" (12-61); What a PR is = "What a PR is (the intent under every phase below)" (63-144); Phase 1 = "Phase 1 — Before opening" (146-232); Phase 2 = "Phase 2 — Open with a reviewer-facing description" (234-365); Phase 2 (title and description) = its subsection "Title and description are CLAIMS about the diff — derive them from it" (367-460); Phase 3 = "Phase 3 — Harvest EVERY feedback surface (the step most often botched)" (462-539); Phase 4 = "Phase 4 — TRIAGE every comment; fix at source" (541-737); Phase 5 = "Phase 5 — Wait without burning budget: the SUPERVISED terminal-condition watch" (739-857); State machine = "The review-round state machine (single definition)" (859-1595), with its unnumbered blocks "Response pricing" (865-900) and "Disposition format" (902-958) and its numbered items 1 (960-986), 2 (987-1223), 3 (1224-1434), 4 (1435-1473), 5 (1474-1595); Read mechanics = "Read mechanics the settled verdict depends on (consolidated 2026-07-30)" (1597-1641); Phase 6 = "Phase 6 — After EVERY push, re-fetch; resolve only what is settled" (1643-1757); Phase 7 = "Phase 7 — Merge-ready is a declaration with a gate" (1759-2192); Phase 8 = "Phase 8 — After merge" (2194-2236); Failure modes = "Failure modes this skill exists to prevent (all observed)" (2238-2267).
- "Merge exact repeats": a requirement stated more than once in the same sense is one row with every location listed. Near-repeats that differ in content are separate rows and are listed in section 3.

## 1. Requirements

| id | section | lines | requirement | class | anchor |
| --- | --- | --- | --- | --- | --- |
| R001 | Applicability | 23-24 | Hold every gate constraint to `never-disable-checks` and "all quality gates blocking, always". | every-use | Every gate constraint here inherits |
| R002 | Applicability | 26-28 | Treat a PR as done only when it is merged with every finding genuinely settled; opened, green or "ready for review" is not done. | every-use | a PR is done when it is live |
| R003 | Applicability | 28-32 | Do not stand down (closeout, claim-close, monitor-stop) while the work is unmerged; a merge gate is a gate, never a handoff of ownership. | every-use | is a gate, never a handoff of ownership |
| R004 | Applicability; State machine item 5; Phase 7 | 34-36, 1549-1553, 1798-1800, 1848-1851, 1931-1937 | Merge a green and clean PR (CI passing, no unresolved comments) without waiting for owner approval, a self-authored one included; treat a resulting problem as an immediate recurrence-prevention priority. | phase: merge (Phase 7) | merges without owner approval |
| R005 | Applicability | 37-40 | At genuinely-settled (required checks green by name across check-runs and commit statuses, zero unresolved threads) execute the merge yourself under bot identity by the REST merge-commit method. | phase: merge (Phase 7) | executes the merge itself under bot identity |
| R006 | Applicability; Phase 7 | 40-41, 1938-1940 | Hold a merge only when the owner has explicitly said to wait on a named PR, a freeze binds, or a rule reserves the surface to the owner. | conditional: freeze or owner-reserved surface | remain outside this grant |
| R007 | Applicability | 41-46 | Do not hold green work on a gate nobody can name; state the counter-consideration with any verdict that a gate exists, and send an owner-constitutive reading to the owner as a card. | phase: merge (Phase 7) | a gate nobody can NAME is an INVENTED gate |
| R008 | Applicability | 48-52 | After a base retarget on a stacked PR, push an empty commit on the head branch (`git commit-tree` against the same tree) touching no checkout, because required checks do not re-run. | conditional: stacked PR, base retargeted | The cure is an empty commit on the head branch |
| R009 | Applicability | 52-61 | If PRs are stacked, plan the merge boundary from the start as stack dissolution plus sequential bottom-up merges on the standard bot path; never use the vendor's CLI cascade under ambient credentials. | conditional: stacked PRs | plan the merge boundary from the start as stack dissolution |
| R010 | What a PR is | 75-77 | Treat every comment as a claim: verify, adjudicate, integrate or refute with evidence; never race to "resolved". | every-use | Every comment is a claim entitled to full epistemics |
| R011 | What a PR is; Phase 5 | 78-79, 838-841 | Treat a reviewer finding on an open PR as session priority one, ahead of new work or pre-authoring the next unit. | every-use | session priority #1, ahead of new work |
| R012 | What a PR is; Phase 3; Phase 6 | 79-81, 464-465, 1645-1648 | After every push, and at the instant of any ready or merge-ready declaration, re-harvest every surface and disposition before reporting anything. | phase: after every push (Phase 3, 6) | re-harvest and disposition before reporting anything |
| R013 | What a PR is | 84-85 | Gate every disposition reply on its own verification. | every-use | gate every reply on its own verification |
| R014 | What a PR is | 85-86 | Verify that a description edit actually stuck. | conditional: after editing the description | VERIFY description edits |
| R015 | What a PR is | 87-90 | Report readiness as a property of the conversation (threads dispositioned with evidence, checks green, description true of the current diff), never as "mergeable". | every-use | Report in those terms |
| R016 | What a PR is; Phase 6 | 91-93, 1713 | Own the convergence loop and never make the owner chase threads or state. | every-use | making the owner chase threads defeats the artefact |
| R017 | What a PR is | 94, 105-109 | Give a non-draft PR landing priority over starting the next unit; report the open-PR count at every checkpoint and act on it at every boundary (merge, close with reason, or own with a named seat and next step). | every-use | the count is reported at every checkpoint and acted |
| R018 | What a PR is | 110-114 | In a review lane, post the first typed, first-hand-verified finding on the PR as soon as it exists and say what follows; records are never the gate. | conditional: reviewing someone's PR | Post the first typed, first-hand-verified |
| R019 | What a PR is; Phase 2 | 116-118, 296-300 | Land a record about an open PR (review report, node, rows) on that PR's branch, pushed as the bot, never as a separate PR into the base; where the head cannot be pushed, land it as review comments and a signed premises comment; a separate record PR only at the owner's word. | conditional: reviewing someone's PR | never as a separate PR into the base |
| R020 | What a PR is | 123-124 | When the reviewed branch is behind the base, sync it in the same push. | conditional: reviewing a PR behind its base | sync it in the same push |
| R021 | What a PR is | 124-126 | Keep a review lane denominated in the review of the object's substance, not in the apparatus built to review it. | conditional: reviewing someone's PR | not in the apparatus |
| R022 | What a PR is | 128-135, 139-141 | Never close a PR as a preservation move or present "close, branch preserved", "parked" or "frozen for reference" as a disposition: worthwhile work stays open as an owned lane, worthless work closes with the reason and its branch goes. | every-use | Closing a PR is never a |
| R023 | What a PR is | 141-144 | At closeout put a checkpoint-mandated tracked artefact on an open draft PR, never local preservation; the draft still owes a merge-or-delete disposition. | conditional: seat closeout with unmerged tracked work | reaches its safety floor as an open DRAFT PR |
| R024 | Phase 1 | 148-153 | Fetch the default branch and merge it in if behind, taking the branch name from `origin/HEAD`, never hand-typed. | phase: 1 before opening | never a hand-typed name |
| R025 | Phase 1 | 153-155 | Merge anything coming in from the default branch; never rebase it, pushed or not, whatever a handoff or plan says. | every-use | never rebased, pushed or not |
| R026 | Phase 1 | 158-161 | When a branch that renamed files reads CONFLICTING, cure it by merging the default branch in. | conditional: CONFLICTING after renames | the cure is the merge |
| R027 | Phase 1 | 162-163 | When the update touches agent memory or state files, author the union by hand per the `semantic-merge` skill. | conditional: sync touches memory/state files | author the union by hand |
| R028 | Phase 1 | 164-166 | Stop the merge and route to the Director on any conflict beyond trivial union-append in `.agent` continuity, state or memory files. | conditional: non-trivial conflict in `.agent` state | STOPS the merge and routes to the Director |
| R029 | Phase 1 | 167 | Have a clean working tree before opening. | phase: 1 before opening | working tree clean |
| R030 | Phase 1 | 167-169 | Do not re-run gates to re-confirm a push whose pre-push hook ran. | phase: 1 before opening | do not re-run gates just to re-confirm it |
| R031 | Phase 1 | 174-183 | Push by the identity route: a detected Work cloud session as its routing reference says; otherwise by the transport the identity contract names, which where a bot is configured is `pnpm agent-tools merge-bot push --branch <name>` and never a plain `git push`. | every-use | and never a plain |
| R032 | Phase 1; Phase 6 | 183-185, 1727-1729 | Batch a branch's cures into one push: every finding from one round goes in one fix push. | phase: each cure round (Phase 4, 6) | batch a branch's cures into one push |
| R033 | Phase 1 | 186-187 | Take a worktree branch's existing draft PR (carried from its first commit) to ready with this skill. | conditional: worktree branch | should have carried a draft PR from |
| R034 | Phase 1 | 188-192 | Give an artefact that invites deep review in its own right (a forward-design plan, a doctrine rewrite) its own PR. | phase: 1 before opening | give such an artefact its own PR |
| R035 | Phase 1 | 193-199 | Size the PR to the bands (about 5 files normal, 10 acceptable, 20 a problem) and split a changeset heading past 10 files before opening. | phase: 1 before opening | splits BEFORE opening |
| R036 | Phase 1 | 200-209 | Run the PDR-132 changeset-health check; re-examine a changeset crossing its warning thresholds for hidden second stories at open, using the `proportionality` gate's SCOPE axis when size is in question. | phase: 1 before opening | hidden second stories NOW |
| R037 | Phase 1; Phase 4 | 210-216, 728-730 | State each invariant once, on the first push, with the cases as fixtures or worked instances, never as a case list. | conditional: records-class changeset or a recipe | never as a case list |
| R038 | Phase 1 | 224-225 | Check a record's status change against every condition the record itself states. | conditional: changeset changes a record's status | every condition the record itself states |
| R039 | Phase 1 | 227-230 | Hold work whose premise awaits the owner's word on its ticket with no commit on a worktree branch; open branch, first commit and draft together at ratification. | conditional: premise awaits ratification | No draft waits for a ratification |
| R040 | Phase 2 | 236-241, 244-245 | Where the PR label ledger defines a fleet-authorship label, apply it at creation to every PR created under the owner's identity or the fleet bot, and label at sight a PR found without it. | phase: 2 open | a PR found without it is labelled at sight |
| R041 | Phase 2 | 245-251 | After `merge-bot pull-request open`, check the result names the label on the new PR; where the clone's config states none, apply it by hand. | phase: 2 open | Check the result names the label on the new |
| R042 | Phase 2 | 253-261 | State the change's sign-off class (A, B, C or D) with its reason in one sentence in the description, read from the call sites; a class D change is a ticket, not a PR. | phase: 2 open | The description states the change's sign-off class |
| R043 | Phase 2 | 263-269 | Request no human reviewer, and tag no one in a Linear ticket, without the owner's express word; an owner-named exception binds for that instance only. | every-use | Request no HUMAN reviewer at open or at any later round |
| R044 | Phase 2 | 271-274 | Read `.github/pull_request_template.md` and fill it as a communication artefact for reviewers (what changed, why, where to focus, what was left out, the evidence), never a file list. | phase: 2 open | never a file list |
| R045 | Phase 2 | 274-275 | Update the description whenever the review story materially changes. | conditional: scope reshaped or a new commit class | Update the description whenever the review |
| R046 | Phase 2; State machine (response pricing) | 276-281, 865-872, 881-882 | On a prose- or records-class changeset put the intake declaration (artefact class, next verification point, worthiness-bar reading, settlement-push budget) in the description's §Scope at opening, before the first review wave, never reconstructed mid-loop. | conditional: prose- or records-class changeset | carries the intake declaration |
| R047 | Phase 2 | 284-289 | Push a records changeset at waypoints, never per event: commit at each state change, push after a landed merge or a shape change, request review at most once per settlement push and only for a stated reason. | conditional: records changeset | pushed at waypoints, never per event |
| R048 | Phase 2 | 290-294 | For a code-class changeset, state the closed contract in the writer's docblock before the first push and copy it into the description at PR-open. | conditional: code-class changeset | states the CLOSED contract |
| R049 | Phase 2 | 304-307 | Decide the docs-only class per path, never per directory. | conditional: classing a change as docs-only | decided per path, never per directory |
| R050 | Phase 2; State machine item 3 | 309-318, 335-336, 1343-1349, 1432-1434 | Ensure one review of any commit before merge where the change's complexity justifies one: the automatic review at open if it arrived, otherwise request one; for a change simple enough to need none, give the reason in a file via `merge-bot merge --no-review-reason-file`. | phase: 2 open and merge (Phase 7) | has one review before it merges |
| R051 | Phase 2; State machine item 5; Phase 6 | 318-322, 333-334, 1487-1488, 1678-1681 | Request any further review (Copilot, Codex, another vendor) only for a stated reason, stated where the request is made, never automatically; a cure push, a pure sync, a read-and-tested push and the passing of a round are never reasons. | every-use | is requested only for a stated reason, never |
| R052 | Phase 2 | 326-327 | Harvest the repository's automatic review at open like any other. | phase: 3 harvest | arrives unasked and is harvested like any other |
| R053 | Phase 2 | 340-348 | Reproduce a Copilot suppressed finding before curing it; give a non-reproducing one a reasoned decline with the falsifier recorded; read the suppressed block and disposition each finding in the Disposition format before calling `merge-bot merge`. | phase: 4 triage and merge (Phase 7) | REPRODUCTION before cure |
| R054 | Phase 2 | 348-354 | Read a missing Copilot review on unbound paths as configuration and a claude[bot] review skip as a spend-limit signature: note it, never wait on it. | conditional: reviewer absent or skipped | never a gate to wait on |
| R055 | Phase 2; State machine item 5; Read mechanics | 354-359, 1489-1496, 1604-1608 | Request a Copilot review with `merge-bot pull-request request-review --pr <n>` and verify it on the timeline's `review_requested` event (or the GraphQL `reviewRequests` connection), never on the response, the requested-reviewers list or the draft/ready toggle. | conditional: requesting a Copilot review | Verify on the timeline, never on the |
| R056 | Phase 2 | 359-365 | Key the size fallback to Copilot's explicit refusal on the PR, never to an assumed file count, and give a refused PR a different verification story. | conditional: Copilot refuses for size | Key the fallback to that explicit refusal |
| R057 | Phase 2 (title and description) | 375-377 | Before opening, and after any push that reshapes the diff, derive the change class mechanically from the diff and make the title name the most severe thing present. | phase: 2 open; conditional: diff reshaped | derive the change class mechanically |
| R058 | Phase 2 (title and description) | 379-382 | Compute the semver step per changed dependency from the diff, put any major bump in the title, and resolve pinned SHAs against the upstream tag. | conditional: version changes | Any major bump belongs in the |
| R059 | Phase 2 (title and description) | 383-386 | Check the title's framing against the files, workspaces and surfaces the diff touches and against anything it deletes. | phase: 2 open | anything the diff deletes |
| R060 | Phase 2 (title and description) | 387-391, 455-457 | Table each invariant ("counted", "never", "only") and each tool behaviour the description states against every code site that binds it and the assertion that holds it there. | phase: 2 open | table each invariant the description |
| R061 | Phase 2 (title and description) | 391-395 | Give a claim-bearing changeset one context-free verification pass against its sources and code before publication; skip it where the changeset states no claims. | conditional: claim-bearing changeset | context-free verification pass |
| R062 | Phase 2 (title and description) | 402-405, 410 | Sweep a text cure or an authored re-truing outward: the corrected claim across the whole branch, surviving sentences that teach the withdrawn model, and the governing texts of any act a new sentence prescribes. | conditional: text cure or re-truing | sweep reads outward, not only at the cited line |
| R063 | Phase 2 (title and description) | 413-418 | After amending a sentence, grep the same file and sister records for the old claim's nouns; check a claim about what a tool does at the tool's source, not its documentation. | conditional: amending a record or a mechanism claim | a mechanism claim is read against the code |
| R064 | Phase 2 (title and description) | 418-421 | Before amending one sentence a third time, stop and re-read the whole passage against the mechanism's source. | conditional: third amendment of one sentence | about to be amended a third time |
| R065 | Phase 2 (title and description) | 422-426 | Open the pass of a changeset that lands a corrected direction with the two-list sweep of `no-tombstones-for-removed-ideas` §Corrected Directions, estate-wide by the old name, before any verifier reads. | conditional: changeset lands a corrected direction | run estate-wide by the OLD name before any verifier reads |
| R066 | Phase 2 (title and description) | 432-433 | Check a cure at source, as a new claim, before its commit runs. | phase: 4 triage (each cure) | A cure is a new claim |
| R067 | Phase 2 (title and description) | 444-449 | As a reviewer, derive the change class from the diff first, read the description as a claim to check, and raise an underselling description as a finding. | conditional: reviewing someone's PR | Reviewers inherit the duty inverted |
| R068 | Phase 2 (title and description); Phase 4 | 451-453, 603-607 | Cure in the PR any defect its own change causes at a sibling site, whatever the declared scope. | phase: 4 triage | The scope a change causes is in scope |
| R069 | Phase 2 (title and description); Phase 7 | 459-460, 2117-2120 | Leave the ready-mark of a PR authored in a cloud or non-executing host to the owner, or act only after the owner's stated acceptance; gate such a PR locally on its head and take its list of what remains as the todo. | conditional: cloud-authored PR | is marked ready by the owner |
| R070 | Phase 3 | 465-472 | Where the PR is linked to a ticket, harvest the ticket's comments as a fifth surface, fold them into the round tally before any settle signal, and run a change monitor on the lane's live tickets. | conditional: PR linked to a ticket | the ticket's comments are a fifth surface |
| R071 | Phase 3 | 474-479 | Read review threads through GraphQL `pullRequest.reviewThreads`, per thread `isResolved`, `path`, the comments and the originating review's commit oid. | phase: 3 harvest | the authoritative comment surface |
| R072 | Phase 3 | 480-481 | Paginate `reviewThreads` past 100. | phase: 3 harvest | is the API MAXIMUM |
| R073 | Phase 3 | 481-483 | Never conclude "no comments" from a REST-only read. | phase: 3 harvest | REST issue |
| R074 | Phase 3; State machine item 2 | 486-492, 1015-1017 | Read issue comments and reviews with full bodies, never truncated, retaining each review's own `commit.oid`; compare the full oid to the tip, and never read silence from a wait as "no review". | phase: 3 harvest | full bodies, never truncated skims |
| R075 | Phase 3 | 493-500, 510-514 | Read the reviews surface unfiltered every time (no login, state or tip filter); a narrow read is lawful only after an unfiltered read in the same breath. | every-use | no login filter, no state filter, no tip filter |
| R076 | Phase 3 | 501-508 | Harvest the suppressed block as if it were the review body, every round; never harvest review threads alone. | phase: 3 harvest | the suppressed block is harvested as if it were the review body |
| R077 | Phase 3 | 508-510 | When a fix lands in a different file from the thread's anchored line, reply with the actual fix location and resolve the thread manually. | conditional: fix lands in another file | reply with the actual fix |
| R078 | Phase 3 | 515-518 | Read all checks, external ones included, and chase a failed check's first failure, not its echoes. | phase: 3 harvest | fix the root, not the echoes |
| R079 | Phase 3 | 518-522 | Read CodeQL alerts with `?ref=refs/pull/N/merge` and name the ref in the same sentence as any recorded verdict. | conditional: reading CodeQL alerts | names the ref it was |
| R080 | Phase 3; Read mechanics | 522-524, 1599-1603 | Read commit statuses alongside check-runs: derive the required list from `/rules/branches/<base>` and read each name across both the check-runs and the status endpoints. | phase: 3 harvest and merge (Phase 7) | Read STATUSES alongside check-runs |
| R081 | Phase 3 | 525-528 | When the Sonar gate fails, pull the actual issues (`search_sonar_issues_in_projects` with `pullRequestId`) and read each flagged site. | conditional: Sonar gate fails | pull the ACTUAL issues |
| R082 | Phase 3 | 533-537 | Make a settle watch check both that no check is pending and that Sonar's public API reports a verdict for the PR (a status other than NONE); never read Sonar's absence as not-applicable. | phase: 5 watch | checks BOTH that no check |
| R083 | Phase 3 | 538-539 | Cure a dropped Sonar trigger with an empty commit pushed to re-fire the webhook. | conditional: required Sonar check absent | re-fire the |
| R084 | Phase 4 | 543-547 | On a records-class PR, write the reader-harm test per finding (reader, act, harm, class, verb) before choosing cure or reject. | conditional: records-class PR | write the reader-harm test per finding |
| R085 | Phase 4 | 548-551 | Get one confirming line from a live seat before signing a below-bar call on your own record. | conditional: below-bar call on own record | one confirming line |
| R086 | Phase 4 | 552-556 | At a third edge case in one procedure paragraph, stop adding clauses: point the paragraph at one home and propose a tested tool that carries the procedure. | conditional: third edge case in one paragraph | ends the clause-adding |
| R087 | Phase 4 | 558-563 | Triage every comment at the moment it is read, as a seat-level duty: reject it if incorrect, address it if correct, relevant and proportionate, otherwise raise a ticket and close the comment. | phase: 4 triage | to TRIAGE every comment |
| R088 | Phase 4 | 564-568 | Tell the Director through the ticket, and send a finding that raises a question or a request to the Director as its own message. | phase: 4 triage | the ticket is how the |
| R089 | Phase 4 | 569-574 | Treat a reviewer's finding as information, never authority: decide and own each disposition, and verify a finding that cites a directive against the owner's standing word. | phase: 4 triage | The seat decides |
| R090 | Phase 4 | 574-578 | Ask the owner before any cure that would remove or weaken something the owner put there deliberately. | conditional: remedy weakens owner-placed material | is a question to the owner before any cure lands |
| R091 | Phase 4 | 583-599 | Separate the observation from the remedy and test the remedy against §Scope first; then verify the observation and price it on the bar, and derive any cure from the story, never from the remedy. | phase: 4 triage | test scope before correctness |
| R092 | Phase 4 | 608-616 | Give each finding exactly one terminal state; reject an incorrect one with verified reasoning in the reply, and name the evidence class (READ or RUN) in every disposition. | phase: 4 triage | names its EVIDENCE CLASS |
| R093 | Phase 4 | 617-624 | Address a finding only when it is correct and relevant and proportionate, fixed at source; one whose cure widens the PR beyond its ticket's story, or (on code) that no tested or recorded input exercises, goes to state 3. | phase: 4 triage | ALL THREE conjuncts are required |
| R094 | Phase 4 | 624-632 | Once the declared settlement-push budget is spent, send every finding to state 3, and before a push past the budget write one line in `.agent/state/collaboration/review-rebudgets.md`. | conditional: settlement-push budget spent | every finding goes to |
| R095 | Phase 4 | 633-639 | For anything else, raise a pointer ticket (never a spec), reply with the ticket reference and resolve the thread. | phase: 4 triage | and RESOLVE the thread |
| R096 | Phase 4 | 640-643 | Make a cure not required by the ticket's story a ticket, not a commit; build no unrequested hardening mid-review. | phase: 4 triage | a ticket, not a commit |
| R097 | Phase 4 | 648-657 | When a finder lands one instance per round of the same shape, stop curing instances and close the family in one move. | conditional: recurring finding shape | The class-kill |
| R098 | Phase 4 | 658-662 | At about four settled rounds, tally and step back with the materiality line stated: cure correctness-class findings, disposition polish with a verified failure scenario, make every item visibly adjudicated on the PR and give routed residue a named carrier. | conditional: about four settled rounds | Tally-then-step-back |
| R099 | Phase 4 | 663-668 | When the surface under review grows between rounds, freeze the text and route the additions. | conditional: review surface growing | freeze the text and |
| R100 | Phase 4 | 669-670 | Order findings by blocking force and risk, root causes before echoes. | phase: 4 triage | Order by blocking force and risk |
| R101 | Phase 4 | 671-672, 680-683 | Cure analyser findings (Sonar and CodeQL) at source; outside the two recorded exceptions never dismiss, gate-narrow, warning-downgrade or suppress them. | phase: 4 triage | are cured at source |
| R102 | Phase 4 | 684-694 | Fix the class, not the instance: sweep the class, re-run every counted and classified property after each cure, grep every other mention of a changed fact in the same commit, and record the grep patterns and hit counts on the PR. | phase: 4 triage | Fix the class, not the instance |
| R103 | Phase 4 | 695-702 | Give a cure the same verification tier as the finding it cures and the paired test that would have caught the finding. | phase: 4 triage | it carries its paired test |
| R104 | Phase 4 | 702-704 | After absorbing cures from multiple reviews, run a pass over their composition. | conditional: cures from several reviews | COMPOSITION needs its own pass |
| R105 | Phase 4 | 705-708 | Disposition on content, never on timestamp; treat a finding introduced by the fix commit as an open finding. | phase: 4 triage | Disposition is content-based and binary |
| R106 | Phase 4 | 709-718 | On a prose-class changeset, read bot-lane triage through PDR-140 as well (worthiness bar, batched settlement pushes, the ledger write); both triage layers bind. | conditional: prose-class changeset, bot lane | Two distinct triage layers exist and both bind |
| R107 | Phase 4 | 719-720 | Verify fixes with local gates at source; never poll Sonar immediately after an edit. | conditional: Sonar finding cured | never poll Sonar immediately after an edit |
| R108 | Phase 4 | 721-726 | Diagnose a failed CI run from the failed step name, never from the `--log-failed` tail. | conditional: CI run failed | Diagnose a failed CI run from the failed |
| R109 | Phase 4 | 730-734 | Read a patch to one region against the untouched text and sibling files before it opens; cure where cure is cheaper than the argument; treat a second raising by an independent reviewer as tipping to a cure. | phase: 4 triage | a second raising by an independent reviewer |
| R110 | Phase 4 | 734-737 | Read section by section through each touched file in the merged tree, never the diff alone. | conditional: prose patch under review | never the diff alone |
| R111 | Phase 5 | 741-747, 773-779 | Read the tip's own run list (`gh run list` per head) and the mergeable state before reading any check as satisfied, and cure a conflict before requesting a review. | phase: 5 watch | cure the conflict before requesting a |
| R112 | Phase 5 | 749-754 | Start a wait with a full harvest (every review's body and threads, every comment, every check on the tip) before arming any watch. | phase: 5 watch | starts with a full harvest |
| R113 | Phase 5 | 756-766 | Start every PR-state read from the compound read in one call; never read a single field in isolation to answer a question. | every-use | Every PR-state read STARTS from the compound read |
| R114 | Phase 5; Phase 7 | 765-772, 1828-1831 | Read the composite and the components: verify `required_review_thread_resolution` against the branch-rules API, never read CLEAN with an OWED reviewer leg as merge-ready, and chase a composite/component disagreement as a finding. | every-use | Read the composite AND the |
| R115 | Phase 5; Phase 6 | 780-792, 813-815, 818-819, 1719-1722 | Watch with a seat-written background loop under a Monitor from first push: one compound GraphQL read per 60-second tick, one line only on change, a heartbeat every tenth tick, a line on any other exit, ending only on MERGED or CLOSED. | phase: 5 watch | ending only on MERGED or CLOSED |
| R116 | Phase 5 | 795-801 | Do not use `pnpm agent-tools:pr-watch <n> --watch --interval 60` as the watch. | phase: 5 watch | Do NOT use |
| R117 | Phase 5 | 801-802, 806-808 | Treat any watcher's events as wake signals only; run the Phase 3 harvest as the authoritative read on every wake, and never read passing checks alone as green. | phase: 5 watch | as wake signals only |
| R118 | Phase 5 | 826-830 | Make the watch emit on every state that means "stuck" (BEHIND, ejected from a merge group), not only failure and success. | phase: 5 watch | The watch must emit on every state that means |
| R119 | Phase 5 | 835-837 | Never hand-roll tight `gh` polling loops; between events continue other work or hold. | phase: 5 watch | Never hand-roll tight |
| R120 | Phase 5 | 842-847 | Count gate-satisfying repetitions (a monitor re-arm, a hook re-run, an empty-commit re-trigger); before the fourth of any, name the goal the gate serves and ask whether the move advanced it. | every-use | before the fourth repetition of any of them |
| R121 | Phase 5 | 848-857 | Answer a red required check that has an external cause with a re-run after the cause settles, never a code change; re-run the job as the bot where it has Actions write, otherwise push an empty commit by the checkout's own route. | conditional: red check with external cause | is never answered with a change to the code |
| R122 | State machine | 861-863 | Land amendments to the round contract in the state machine section, never as phase-local restatements. | conditional: amending this skill | Amendments land in this section |
| R123 | State machine (response pricing) | 872-881 | After the declaration, triage per PDR-140: disposition-and-route (with the durable ledger write) or reject-with-rationale is the default, cures batch into settlement pushes, and bot lanes batch while human reviewers keep the small/large ask dispositions. | conditional: prose-class changeset | cures batch into settlement |
| R124 | State machine (response pricing) | 882-889 | Count raised findings per settled round, read the cure-worthy count for the step-back arms and terminal success, and classify generators over each settlement round's full raised set. | phase: state machine item 2 (tally) | Tally semantics |
| R125 | State machine (response pricing) | 890-892 | Keep pushes that change no reviewed content (a CI cure, a sync) outside the budget and never carry cures in them. | conditional: CI-cure or sync push | never carry cures |
| R126 | State machine (response pricing) | 892-895 | File as a defect against this skill any need for an out-of-band cognitive-skill invocation to correct a running loop. | conditional: out-of-band correction needed | file it as one |
| R127 | State machine (response pricing) | 895-898 | Make a rebudget by editing the intake `budget — N` line in the PR body, never by appending a second. | conditional: rebudget | never appends a second |
| R128 | State machine (disposition format; item 2) | 902-908, 1022-1034 | Sign every reply or comment that dispositions a finding: the final line begins with an em dash and ends with the seat's `(<six lowercase hex>)` prefix (or token form), nothing after it; a leading `[Agent: …]` marker composes with it, never replaces it. | every-use | its final line begins with an em dash |
| R129 | State machine (disposition format) | 908-913 | Open the disposition with the bar marker: a bold span holding only an optional `In scope,` or `Out of scope,`, then `Over-bar` or `Below-bar`, an optional `on prong one` or `on prong two`, and an optional full stop. | phase: 4 triage (each disposition) | OPENS with the bar marker |
| R130 | State machine (disposition format) | 916-920 | State the prong and the scope reading, where they apply, before any cure is written. | phase: 4 triage (each disposition) | BEFORE any cure is written |
| R131 | State machine (disposition format) | 920-927 | Follow the marker with the disposition sentence: `Cured in SHA:<sha>`, `Routed to <home>`, or `Rejected` with the rationale. | phase: 4 triage (each disposition) | After the marker comes the disposition |
| R132 | State machine (disposition format) | 928-939 | Disposition a finding that lives only in a review body as an issue comment with one line per finding: the marker, the reference `head SHA:<sha> · review <id> · <path>:<line> · <item> ·`, then the disposition sentence; never batch findings under prose headings. | conditional: body-only finding (suppressed or Codex body item) | ONE LINE PER FINDING |
| R133 | State machine (disposition format) | 941-952 | Test finding prose under a "no findings" heading as a finding; count a body as boilerplate only on the reviewer's own marker parse yielding no item, and a Copilot body only when its suppressed block is absent or empty. | phase: 3 harvest | is a finding to test, never prose |
| R134 | State machine (disposition format) | 957-958 | Record the estate's own format corpus at its first tallied PR. | conditional: estate's first tallied PR | corpus is recorded at its first tallied pull request |
| R135 | State machine item 1 | 960-973 | Take the compound read as one GraphQL selection (`headRefOid`, `mergeStateStatus`, unresolved `reviewThreads` count, `statusCheckRollup`, `latestReviews(first:20)` with author, commit, state, time and body) and add the reviewer-leg verdict and the expected reviewer set from the harvest. | phase: state machine item 1 (every state read) | One GraphQL selection is the BASELINE compound |
| R136 | State machine item 1 | 973-979 | Never use a bounded `reviews(last:20)` read here; treat `totalCount > 20` as truncation and page until `hasNextPage` is false before concluding a reviewer is absent. | phase: state machine item 1 | as truncation and page before |
| R137 | State machine item 1 | 979-982 | Base a merge verdict on the paginated connection, never on the `pr view --json` projection. | phase: merge (Phase 7) | a merge verdict reads the paginated connection |
| R138 | State machine item 1; item 2; item 3 | 982-986, 1042-1043, 1431 | Use `latestReviews` only for the reviewer-leg and settled checks; never derive the tally or the expected reviewer set from it. | phase: state machine items 1-3 | never the tally (item 2) |
| R139 | State machine item 2; Phase 6 | 987-993, 1007-1010, 1729-1730, 1742-1744 | Keep the tally store: one row per settled round `{round commit SHA, raised count, cure-worthy count}`, persisted in the shepherd's working notes and built from the Phase 3 full harvest. | phase: state machine item 2 (each settled round) | One row per settled round |
| R140 | State machine item 2 | 993-1002 | In code-class lanes read the bar as the PR's specification: a verified-correct finding a tested or recorded input exercises is cure-worthy while the budget lasts; any other is a fixture at pickup, dispositioned below-bar with the reason, never a mechanism edit. | conditional: code-class finding | is a fixture at pickup — Phase 4's state 3 |
| R141 | State machine item 2 | 1010-1015 | Count findings from both harvest surfaces: review threads and review bodies bound to the tip. | phase: state machine item 2 | Findings are counted |
| R142 | State machine item 2 | 1018-1022 | Count one logical finding once: dedupe within the review by anchor and substance and record the dedup in the working notes. | phase: state machine item 2 | ONE LOGICAL FINDING COUNTS ONCE |
| R143 | State machine item 2 | 1034-1037 | Exclude self-authored signed replies from the round tally. | phase: state machine item 2 | EXCLUDE self-authored signed |
| R144 | State machine item 2 | 1037-1042 | Amend the settled round's row when a finding's review binds to that round's tip, without reopening it; work the finding as current-round work and evaluate the arms from the current round forward only. | conditional: late review bound to an older tip | AMENDS that round's row |
| R145 | State machine item 2 | 1043-1045 | Never bucket findings by arrival order; bucket by the tip the review bound to. | phase: state machine item 2 | NEVER bucket by |
| R146 | State machine item 2 | 1052-1061 | On a plan-class artefact give a falsehood a cure only if it would mislead before pickup; triage binds from wave one. | conditional: plan-class (born-sketch) PR | triage binds from wave one |
| R147 | State machine item 2 | 1061-1069 | Fire the step-back when `c[n] >= c[n-1] AND c[n-1] >= c[n-2]` or at 4 total settled rounds in the epoch, and only while the latest settled round's count is non-zero; a zero-finding settled round is terminal success. | phase: state machine item 2 (each settled round) | The step-back trigger is |
| R148 | State machine item 2 | 1073-1083 | In a class fix, state the invariant once and demote the sampled cases to fixtures; sweep by the change's own before-and-after words; read and cure every surface carrying the changed vocabulary, order or bound in the same push. | conditional: class fix | A CLASS FIX states, once, the invariant |
| R149 | State machine item 2 | 1083-1086 | Re-baseline the tally at the class-fix push that answers a step-back (a new convergence epoch), keeping prior rounds as history. | conditional: class-fix push after step-back | OPENS A NEW CONVERGENCE EPOCH |
| R150 | State machine item 2 | 1086-1095 | At a second step-back on the same PR stop fix-pushing: split the PR along the finding classes or route the corpus to the owner with a verdict, and give the residue one named home before the next round. | conditional: second step-back on one PR | is terminal for fix-pushing |
| R151 | State machine item 2 | 1097-1103 | When an over-budget round opens (PDR-132), record budget-exceeded in the working notes and run the generator question before curing that round's findings. | conditional: over-budget round opens | recording budget-exceeded in the |
| R152 | State machine item 2 | 1103-1111 | Past the budget on a prose-class changeset, cure a finding only over PDR-140's two-prong bar; a statement wrong under a rule today is not over-bar per se. | conditional: prose-class, past budget | a finding earns a cure only over PDR-140's two-prong worthiness |
| R153 | State machine item 2 | 1116-1125 | On a records-class PR take the rebudget once; its push carries over-bar cures and queued ledger writes only; a later over-bar finding cures in a push carrying nothing else; route writes after the final head land in at most one ledger push, later ones in the seat's field notes, named in the reply. | conditional: records-class PR, budget exhausted | the rebudget is granted ONCE |
| R154 | State machine item 2 | 1126-1130 | Home routed residue on an existing surface, never a PR opened to carry it; treat an existing residue PR as terminal (one push, no rebudget, no further residue PR). | conditional: routing residue | never a PR opened to carry |
| R155 | State machine item 2 | 1134-1137 | Disposition everything below the bar without a diff. | conditional: below-bar finding, prose-class | is dispositioned without a diff |
| R156 | State machine item 2 | 1137-1142 | Fix known broken code whatever the budget, in one named fix push; never a PR per true finding. | conditional: verified code defect past budget | If you know there is broken code, fix it |
| R157 | State machine item 2 | 1142-1147 | Land a code-class finding's cures inside the same declared settlement-push budget, by the code-review transitions. | conditional: code-class finding | inside the same declared |
| R158 | State machine item 2 | 1147-1154 | Answer the review cost gate's `warn` once, in the round's disposition comment, with one of three moves: stop and reject the rest, split along the finding classes, or ask the owner for a rebudget recorded on the description; never push anyway. | conditional: review cost gate prints `warn` | pushing anyway is not a move |
| R159 | State machine item 2 | 1154-1157 | Name the final head on the PR when the last budgeted settlement push lands. | conditional: last budgeted settlement push | named on the PR when that push lands |
| R160 | State machine item 2; Phase 7 | 1157-1163, 2165-2168 | Never let review rounds go up: a rebudget licenses one settlement push, never a further cure round; after round two every remaining finding is dispositioned in the last push, cured or rejected with its reason. | phase: state machine item 2 (past the round budget) | never a further cure round after it |
| R161 | State machine item 2 | 1164-1167 | Name a declared binding's exception in advance, or make it owner-gated from the start. | conditional: declaring a binding (for example "no further cure push") | names its exception in advance |
| R162 | State machine item 2 | 1170-1176 | On a sketch-class PR give a post-budget finding a falsifier row, not a cure push, unless it changes what gets built at pickup or names a defect on an already-served surface; name the final head. | conditional: sketch-class PR, past budget | gets a falsifier row rather than a cure push |
| R163 | State machine item 2 | 1179-1189 | Before acting on a fired arm, classify the round's findings by generator, record the classification in the working notes, and name the generator-absence evidence in any coverage-noise assessment. | conditional: step-back arm fired | classify the round's findings |
| R164 | State machine item 2 | 1189-1201 | In a reflexive loop exit by judgement capped on ROI and risk: triage each new finding on marginal value against full cost with a tail-risk veto, track findings-per-round and risk-mass, and exit by reasoned per-site disposition once findings restate a documented residual. | conditional: reflexive loop (each cure creates the next surface) | never on round counts |
| R165 | State machine item 2 | 1202-1215 | On an over-scoped PR in flight classify every finding: Class F (the PR would land a false statement) is cured in the PR; Class P gets a reply naming a real owning ticket and is resolved without growing the diff. | conditional: multi-story PR in flight | Classify every finding |
| R166 | State machine item 2 | 1218-1221 | Budget a cure that adds surface (a promoted module, a new file) as a new changeset. | conditional: cure adds surface | budget the promotion as a new |
| R167 | State machine item 3 | 1224-1227, 1250-1259 | Compute reviewer-leg states per (reviewer, tip) from the Phase 3 harvest: an empty body satisfies nothing, the PR's own author is no reviewer, and filtered empties are counted in the leg's detail, never dropped silently. | phase: state machine item 3 (leg read) | An EMPTY body satisfies nothing |
| R168 | State machine item 3 | 1244-1247 | Do not wait for an unrequested review run; fix forward a result it lands after the merge. | phase: merge (Phase 7) | The door does not wait for an unrequested run |
| R169 | State machine item 3 | 1267-1273, 1375-1380 | Read both transports of a reviewer's result (the review object and a completion comment); read the Codex connector's zero-findings completion comment as a positive result. | phase: state machine item 3 (leg read) | transports, and the leg reads both |
| R170 | State machine item 3 | 1284-1292 | Cure an `UNCLASSIFIED-EVIDENCE` verdict with a fresh result on the tip (an `@codex review` comment), never an edit; run the door again when a still-running summary row completes. | conditional: door reads UNCLASSIFIED-EVIDENCE | never an edit |
| R171 | State machine item 3; Read mechanics | 1303-1306, 1623-1626 | Never count a reviewer quota or spend-limit notice as a zero-finding review. | phase: state machine item 3 (leg read) | NEVER counts as a |
| R172 | State machine item 3 | 1309-1313 | Treat a vendor error review as satisfying no leg; cure it with a fresh request of that reviewer. | conditional: vendor error review | its cure is a fresh request of that reviewer |
| R173 | State machine item 3 | 1313-1320 | Re-check a scope-declared skip marker each round against observable state and record condition, observed state and verdict in the working record; an unevaluable one falls through to the timeout. | conditional: scope-declared skip marker | is re-checked |
| R174 | State machine item 3 | 1323-1331, 1341-1342 | Settle a leg as SKIPPED when no review binds the tip more than 10 minutes after its checks reach green, recording reviewer, tip SHA and timeout bounds in the working notes; never wait more than one timeout for any reviewer. | conditional: reviewer silent on the tip | record the skip with its |
| R175 | State machine item 3 | 1365-1370 | When Codex is needed on a new tip, request it with an `@codex review` comment on that tip, posted as the bot, rather than waiting on a push. | conditional: Codex review wanted on a new tip | requests it with an |
| R176 | State machine item 3 | 1386-1397 | Use a subagent review as a leg only when it is posted on the PR naming the head it read, with every finding dispositioned; record that sha and every push since on the landing premises; later pushes may carry only cures of its findings, a pure sync and landing-defect cures, else get a fresh leg. | conditional: subagent review used as the review leg | BOUND TO |
| R177 | State machine item 3 | 1397-1403 | Recompute the subagent leg yourself and name the posted review and its dispositions on the landing premises; where the door refuses for no review, request one. | conditional: subagent review used as the review leg | MERGING SEAT's own recomputation |
| R178 | State machine item 3 | 1403-1411 | When a vendor is silent on every PR at once, read its notice or ask whether any PR got its review after time T, declare it once on the stream ("vendor unavailable, from, until") and shape nothing around it. | conditional: vendor outage | shape nothing around it |
| R179 | State machine item 3 | 1411-1418 | Open a fresh PR on a new branch name and close its predecessor with a pointer once it is open; check `gh pr create`'s exit status, not only its output. | conditional: replacing a PR with a fresh one | needs a NEW branch name |
| R180 | State machine item 4; Phase 6 | 1435-1442, 1725-1727 | Declare a round settled only when every expected reviewer leg reads SATISFIED or SKIPPED for the current tip, no expected reviewer has an outstanding request and no live review run mapped to the PR is observed; name an unavailable run surface on the verdict. | phase: state machine item 4 (settle) | A round is SETTLED when every expected |
| R181 | State machine item 4 | 1468-1473 | Declare merge-ready only on a settled round with zero undispositioned findings, a cure-worthy count of zero and every Phase 7 gate leg; do not push again when every raised finding is validly dispositioned. | phase: state machine item 4 (settle) | MERGE-READY is a settled round with zero |
| R182 | State machine item 5; Phase 7 | 1474-1481, 1838-1840 | Merge only through the three sanctioned shapes, each at a freshly recomputed full gate; a bot merge goes through `pnpm agent-tools merge-bot merge --pr <n>`. | phase: merge (Phase 7) | Merging takes exactly three sanctioned shapes |
| R183 | State machine item 5 | 1481-1487 | Recompute the zero-undispositioned and cure-worthy-zero legs yourself at the boundary: read each review body's findings (suppressed included), each rejection's rationale, the cure SHA's presence on the branch, any thread resolved without a disposition and prose findings in a summary; never merge on SETTLED-NO-REVIEW. | phase: merge (Phase 7) | MERGING SEAT'S own recomputation |
| R184 | State machine item 5; Phase 6 | 1497-1502, 1675-1684 | After a push read `pr state` on the new tip: a SATISFIED leg needs nothing, an UNOWED leg settles and is requested only for a stated reason, an OWED leg is waited for; a push does not re-request. | phase: after every push (Phase 6) | read `pr state` on the new tip |
| R185 | State machine item 5 | 1502-1506 | Land every PR, whatever paths it changes, only through the front door with every reviewer's leg SATISFIED or UNOWED, or the posted subagent review where a vendor is unavailable. | phase: merge (Phase 7) | only through the front door |
| R186 | State machine item 5; Phase 7 | 1511-1517, 1838-1840 | Use the non-bot shapes only as stated: the explicit `gh pr merge --merge`, or auto-merge armed exactly and only at settled-READY under a Director grant; never arm before settlement. | phase: merge (Phase 7) | arming before settlement remains forbidden |
| R187 | State machine item 5 | 1517-1526 | After arming, disarm (or re-verify the full gate and re-arm) on any new review, review comment or harvested finding, and watch for that staleness until the merge fires. | conditional: auto-merge armed | never fire-and-forget |
| R188 | State machine item 5 | 1526-1540, 1548-1549 | Recompute the full gate before merging: round settled for the current tip; zero unresolved threads; zero undispositioned findings on both surfaces, including newly harvested ones whatever round they bucket to; cure-worthy count zero; every required check from the base ruleset present by name and green; every Phase 7 leg; the Sonar gate passing. | phase: merge (Phase 7) | The recomputed full gate |
| R189 | State machine item 5; Phase 7 | 1546-1547, 1865-1870 | Cure a required check that was never created with an empty-commit push that fires `synchronize`, and read the 405 text for the missing check's name. | conditional: required check absent from the tip | the 405 text itself names the missing check |
| R190 | State machine item 5; Phase 7 | 1551, 1889-1891, 1937-1938 | Notify the owner at the merge action moment; never suppress the notification on inferred presence. | phase: merge (Phase 7) | notifies the owner at the action moment |
| R191 | State machine item 5 | 1554-1570 | As a routing seat, grant merge-eligibility only on the item-4 settled verdict, never as a queue position. | conditional: coordinated drive, routing seat | binds GRANTS |
| R192 | State machine item 5 | 1570-1571 | As the executing seat, still recompute at the boundary after a grant. | conditional: merging under a grant | The executing seat STILL recomputes at the boundary |
| R193 | State machine item 5 | 1575-1582 | Where the base runs a merge queue, gate the enqueue on the settled-round predicate, verify the live ruleset before relying on either mechanic, and harvest a merge-group ejection as a finding, never a retry loop. | conditional: merge queue on the base | gates the ENQUEUE exactly as it gated the |
| R194 | State machine item 5 | 1583-1588 | After any refused or odd enqueue attempt re-read `mergeQueueEntry`, and treat an unexpectedly queued PR as an armed intent. | conditional: merge queue on the base | before assuming nothing is armed |
| R195 | State machine item 5 | 1589-1595 | Before removing any queue or protection rule, enumerate and disarm every armed merge intent. | conditional: removing a queue or protection rule | enumerate and disarm every armed intent |
| R196 | Read mechanics | 1608-1609 | Cap identical REST retries at two. | conditional: retrying a REST call | Cap identical REST |
| R197 | Read mechanics | 1609-1618 | Watch for a Copilot review landing by the login substring `copilot`, retry the timeline read once before any "dropped" verdict, and check for a pending request before diagnosing a drop. | conditional: Copilot review requested | never an exact |
| R198 | Read mechanics | 1618-1622 | Give a request with no timeline event an instance diagnosis, never a routed-away leg; there are no proven-requester seats. | conditional: review request appears dropped | never a routed-away leg |
| R199 | Read mechanics | 1623-1628 | Read a review's body before counting it, and match its `commit_id` to the head at the merge moment. | phase: merge (Phase 7) | A review row is not a review |
| R200 | Read mechanics | 1629-1633 | Paginate `/pulls/{n}/reviews` to exhaustion, and read bot reviewers through the GraphQL `... on Bot` fragment. | phase: 3 harvest | Paginate reviews to exhaustion |
| R201 | Read mechanics | 1634-1637 | Run the merge-base deletion sweep before any merge and read every printed line as an intended deletion or a silent revert. | phase: merge (Phase 7) | Run the merge-base deletion sweep before ANY merge |
| R202 | Phase 6 | 1648-1653 | Immediately after marking a draft ready, re-harvest the timeline, requested reviewers, review rows, threads and checks. | conditional: draft marked ready | Marking a draft READY is itself a |
| R203 | Phase 6 | 1654-1661 | Where a surface reserves an approval to the owner, land the complete batch (disposition edits and description true-ups included) before asking for it, and read the live ruleset for the dismiss-stale setting. | conditional: owner approval reserved | land the complete batch |
| R204 | Phase 6 | 1662-1664 | Reply to each thread with the fix evidence (commit SHA and what changed), then resolve it; never resolve to clear `mergeStateStatus`. | phase: 6 after every push | Reply to each thread with the fix evidence |
| R205 | Phase 6 | 1665-1674 | On an owner-authored branch re-fetch the tip immediately before the commit window; on a non-fast-forward rejection stop external writes, read the incoming commits' authorship and reconcile owner commits by a carded owner-version-wins merge; hold thread replies until the push lands. | conditional: owner-authored branch | STOP external writes |
| R206 | Phase 6 | 1684-1687 | Once a review request is made, do not attempt the merge until the request is read back on the `reviewRequests` surface. | conditional: review requested before merge | the merge is not attempted until the request is read |
| R207 | Phase 6; Phase 7 | 1687-1693, 2175-2178 | Request Copilot only on the tip the front door will verdict and only when that tip's leg reads OWED: push the complete batch first, then request. | conditional: requesting a Copilot review | The request is |
| R208 | Phase 6 | 1693-1694 | Name a shepherd for every open PR. | phase: 6 after every push | The same sweep names a shepherd for every open PR |
| R209 | Phase 6 | 1695-1712 | Read review-round liveness from the GraphQL `reviewRequests` connection; let an observed live `gh agent-task` session mapped to the PR block settlement, never infer absence from that surface, and do not wait on a review nobody requested. | phase: 6 after every push | review-round liveness |
| R210 | Phase 6 | 1730-1739 | When the step-back trigger fires, stop fix-pushing: run concept exploration over the full finding corpus paired with the `proportionality` gate over the PR, fix the class in one pass and consider splitting. | conditional: step-back trigger fired | run concept exploration over the FULL finding |
| R211 | Phase 6 | 1747-1749 | At owner-active tempo recompute the compound state at every binding moment. | conditional: owner active on the PR | EVERY binding moment recomputes the compound state |
| R212 | Phase 6 | 1750-1757 | Confirm in the same re-fetch that the PR is still open; if it is merged, verify tip ancestry before treating later work as landed, and rescue a stranded commit by cherry-pick to a follow-up branch, never a branch delete. | phase: 6 after every push | Confirm the PR is still OPEN in the same re-fetch |
| R213 | Phase 7 | 1761-1770 | For a class C change obtain a specialist review and the owner's explicit go-ahead, asked by question prompt and recorded on the PR, before starting `merge-bot merge`; stop a run already polling and say on the PR that the change is held and why. | conditional: sign-off class C | The sign-off class comes first |
| R214 | Phase 7 | 1773-1781 | Re-verify merge-ready at the declaration instant: all checks green, zero unresolved threads, the Sonar gate passing, any genuinely required review landed, and the round settled with no reviewer leg OWED; never merge on an OWED leg. | phase: merge (Phase 7) | re-verified at the declaration instant |
| R215 | Phase 7 | 1781-1785 | After arming an auto-merge intent, verify the checks are green or progressing. | conditional: auto-merge armed | verify the checks are green-or-progressing |
| R216 | Phase 7 | 1785-1790 | Release a hold on a merge-ready PR on its event, never on a timer; a hold for a composing review covers only substantive changes. | conditional: holding a merge-ready PR | EVENT-released, never timer-released |
| R217 | Phase 7 | 1791-1796 | Post every premise the merge decision rests on as a PR comment before the merge fires. | phase: merge (Phase 7) | must be ON THE PR RECORD before |
| R218 | Phase 7 | 1800-1803 | Never write "merge at the owner's word" in a plan, record or report; never cite a PR the owner named as his alone to merge as precedent. | every-use | has invented a |
| R219 | Phase 7 | 1805-1808 | Before merging a PR the owner named as the last carrier, enumerate every in-flight output that needs the remote and hold until each has ridden or been released by name. | conditional: owner-named last carrier | is not merge-at-green |
| R220 | Phase 7 | 1811-1824 | Review and, where earned, approve a colleague's PR (or their agents'), never merge it; state in the review body that it is an agent review on the owner's behalf; report a remaining owner click, and stop and surface if the author asks for the owner personally. | conditional: PR authored by a colleague | never merged by us |
| R221 | Phase 7 | 1825-1834 | Query `mergeStateStatus` for every readiness read, never `mergeable`. | phase: merge (Phase 7) | does NOT mean READY to merge |
| R222 | Phase 7 | 1852-1855 | If a merge attempt bundled with other actions is harness-denied, retry the bare `gh pr merge <n> --merge` alone before concluding the capability is gated. | conditional: merge attempt harness-denied | before concluding the capability is gated |
| R223 | Phase 7 | 1856-1865 | Recognise a BLOCKED that can never clear by a required context missing from the tip's statuses, verify on main's commits whether it posts anywhere, and surface it to the owner; never bypass. | conditional: BLOCKED at green-everything | never the shepherd's bypass |
| R224 | Phase 7 | 1872-1879 | Merge a truly-green PR by a normal non-admin merge (or the merge-bot front door), issued by the shepherding seat itself; never use `--admin`. | phase: merge (Phase 7) | is FORBIDDEN |
| R225 | Phase 7 | 1880-1889 | Never issue a merge call under the owner's admin credential against a blocked state; only fresh, explicit, per-instance owner authorisation naming the bypass is the exception. | phase: merge (Phase 7) | never past them |
| R226 | Phase 7 | 1892-1899 | Check the head sha before reading any CI result, never diagnose a cancelled run on a superseded head, and land no push on a branch whose merge-deciding run is in flight. | phase: 6 after every push and merge (Phase 7) | A cancelled run is not a conclusion |
| R227 | Phase 7 | 1906-1907, 1916-1922 | Read the live ruleset before asserting the review gate to anyone; never relay a paragraph's memory of it. | conditional: asserting a gate to someone | Read the live ruleset before |
| R228 | Phase 7 | 1923-1930 | Write one signed paragraph on the landing premises comment giving your first-hand read that the change is what it says, is safe where it touches configuration and belongs where it lands. | phase: merge (Phase 7) | one signed paragraph on the landing |
| R229 | Phase 7 | 1940-1942 | When two clauses of one doctrine file disagree, follow the later owner-verbatim one and cure the file at the site; never route the disagreement to the owner as a question. | conditional: doctrine clauses disagree | the later, owner-verbatim one governs |
| R230 | Phase 7 | 1948-1954 | Never run `gh pr merge --delete-branch` while the local checkout has uncommitted changes; commit or relocate first, or merge without the flag. | conditional: dirty local checkout at merge | while the local checkout carries |
| R231 | Phase 7 | 1954-1958 | Delete the merged branch with `merge-bot retire`, never `git push --delete`. | phase: 8 after merge | never `git push --delete` |
| R232 | Phase 7 | 1962-1969 | Keep the harvest loop running after a deferred or denied merge until the merge lands; hand over a state, never a standing claim. | conditional: merge deferred, denied or handed to the owner | does not end shepherding |
| R233 | Applicability; Phase 7 | 40, 1970-1975 | Merge with a merge commit, never squash; verify the allowed merge methods first, and if merge commits are disabled surface it to the owner. | phase: merge (Phase 7) | never fall back to squash |
| R234 | Phase 7 | 1976-1986 | After `gh pr update-branch`, fetch or pull immediately before pushing anything else to that branch; the merge then remains the explicit command at a freshly recomputed gate. | conditional: PR reads BEHIND and is updated server-side | always fetch/pull immediately after |
| R235 | Phase 7 | 1990, 1998-2004 | Under a require-up-to-date ruleset (read from the rules API), let one non-draft PR hold the landing slot: the holder syncs once, pushes, settles and merges; no other seat syncs or merges until the merge-landed event. | conditional: strict-currency ruleset | holds the landing slot at a time |
| R236 | Phase 7 | 2004-2009 | Sync at the slot word, never at readiness; while waiting prepare what does not depend on the tip (dispositions, sweeps, the merge message). | conditional: strict-currency ruleset | AT THE SLOT WORD |
| R237 | Phase 7 | 2009-2021 | Order the slot by the Director's call (default: changed-file count, smallest first, read at the ordering moment); give the slot a named keeper and any hold a named receiver; run a re-run off the slot. | conditional: strict-currency ruleset | Slot order is the Director's call |
| R238 | Phase 7 | 2024-2030 | Land nothing while a synced holder waits for a per-tip leg; take the slot only when legs are green and nothing remaining needs a push. | conditional: strict-currency ruleset | is NOT an empty slot |
| R239 | Phase 7 | 2030-2034 | Open and close a slot turn on the coordination stream: "slot taken" with the PR number, one sync push, legs bound to the synced head, the merge-bot front door, "slot released", then the remote branch deleted as the bot with read-back, then yield. | conditional: strict-currency ruleset | A turn opens |
| R240 | Phase 7 | 2034-2046 | Leave the slot by landing and releasing, by yielding when a cure push is needed, or by lapse (twenty minutes without heartbeat and state lines plus an unanswered ping); before going unattended hand the slot over or name the takeover condition on the stream. | conditional: holding the landing slot | hands the slot over first |
| R241 | Phase 7 | 2046-2048, 2158-2159 | While the owner lands by hand, hold every sync push until the owner says done. | conditional: owner landing by hand | until the owner says done |
| R242 | Phase 7 | 2048-2051 | Run any auto-sync babysitter for the slot-holder only; never auto-sync a waiting PR. | conditional: strict-currency ruleset | runs for the |
| R243 | Phase 7 | 2054-2079 | Keep within the work-in-progress limit (non-coordination PRs no more than the number of implementer agents across the team's repositories; one for a seat named alone; own PRs only on a shared repository), pass the limit itself to `--wip-limit`, and use a merge wait for closing work, sending nothing new to the forge. | every-use | Nothing new reaches the forge in a merge wait |
| R244 | Phase 7 | 2080-2106 | Before opening a PR that starts new work, post `WIP slot reserved: <owner>/<name> <branch>` on the coordination stream, read the open count first-hand from the forge per repository (and per own author on a shared one), read the streams for earlier reservations, and open only while count plus earlier reservations is under the limit; otherwise withdraw. | phase: 2 open | The reservation comes |
| R245 | Phase 7 | 2107-2113 | Follow a branch's first push that carries a commit with its PR at once; open a draft PR at once for a wanted branch found with none and have the Director route it. | phase: 2 open | A branch's first push that carries a commit |
| R246 | Phase 7 | 2114-2116 | As Director, route each external PR into the slot order to a named seat; land a green dependency bump at its size turn; assess a red one, then cure it or close it with a card to the owner. | conditional: external or Dependabot PR | routes each external PR into the slot order |
| R247 | Phase 7 | 2125-2135, 2140-2143 | While the count is full, prepare the next slice as local commits on an unpublished branch and open no PR until a slot is free; open the next PR only after the earlier one merges. | conditional: WIP count at the limit | as local commits on an unpublished branch |
| R248 | Phase 7 | 2148-2153 | Treat a PR held at its door for the owner's reading as a review surface that leaves the in-progress slot free; re-read a guard against the current ruling before waiting on it. | conditional: PR held for the owner's reading | is re-read |
| R249 | Phase 7 | 2154-2164 | Never hold a small green PR for the owner; keep a ready list with links ordered by changed-file count; cure forward what a hand landing breaks, the red run on the last owner-landed tip first. | conditional: owner landing by hand | Never hold a |
| R250 | Phase 7 | 2169-2174 | When a main landing reds a tracked parity copy, cure it in one push that folds main and refreshes the copy byte-identically. | conditional: lane carries a tracked parity copy | refreshes the copy byte-identically |
| R251 | Phase 7 | 2180-2183 | Run your own review and pre-merge checks before the ready declaration and before the door. | phase: merge (Phase 7) | run before the ready declaration and before the door |
| R252 | Phase 7 | 2189-2191 | Rest no merge on an authority the PR's own diff grants; wait for the authority the unedited rule names. | conditional: diff edits the rule that permits its merge | No merge rests on an authority |
| R253 | Phase 7 | 2191-2192 | Give no approval without re-reading the open threads first. | conditional: approving a PR | no approval is given without re-reading the open threads first |
| R254 | Phase 8 | 2196-2201 | Give every merge its own fleet broadcast; in a cascade name in the broadcast who owns each merged PR's post-merge harvest. | phase: 8 after merge | Every merge gets its own fleet broadcast |
| R255 | Phase 8 | 2205-2208 | Never keep a branch past its PR's merge: continue work on a new branch with its own PR. | phase: 8 after merge | A branch never |
| R256 | Phase 8; Failure modes | 2210-2217, 2253-2255 | Run one final full harvest after MERGED, once no expected reviewer has an outstanding request and no live run is observed, before stand-down. | phase: 8 after merge | One post-merge harvest before stand-down |
| R257 | Phase 8 | 2200-2201, 2216-2217 | Route a post-merge finding to a follow-up branch, never to the merged PR's branch. | phase: 8 after merge | never to the merged PR's branch |
| R258 | Phase 8 | 2217-2219 | Accept the owner's word that the PR is settled over the post-merge read. | conditional: owner says it is settled | it is settled, it is settled |
| R259 | Phase 8 | 2221-2223 | Clean up per `worktree-hygiene` §3/§6: remove the worktree, delete the branch (content-verified, owner-authorisation-gated for destructive ops), update continuity surfaces, close claims. | phase: 8 after merge | owns the cleanup |
| R260 | Phase 8 | 2225-2229 | Mirror a follow-up pointer named at lane close into a tracked home (the plan node's dispositions table or the thread record) before the lane closes, and point the lane-closed comms event at that home. | phase: 8 after merge | is mirrored into a TRACKED home |
| R261 | Phase 8 | 2234-2236 | Close a superseded PR only when every surviving delta is in a merged successor or has an evidenced supersession; matching commit ids are not the test. | conditional: closing a superseded PR | closes only when every surviving delta has a successor |

## 2. Passages that are not requirements

Kinds: `structure` (front matter, headings, blank lines), `definition`, `rationale`, `history` (dated incident, quoted ruling, how a requirement arrived), `example` (worked instance), `mechanics` (how a tool or the platform behaves).

| lines | kind | description | supports |
| --- | --- | --- | --- |
| 1-8 | structure | Front matter (name, classification, description) and title. | - |
| 9-11 | definition | The skill is an operating procedure reached by instruction, not chosen from the listing. | - |
| 12-14 | definition | One-paragraph statement of what the skill covers, open to honest truly-green merge. | R012, R087, R115, R224 |
| 15-25 | definition | Governance: the plan it executes and the rules and skills it composes with (commit, worktree-hygiene, triage rule). | R001 |
| 33-34 | history | Standing merge doctrine attributed to owner words of 2026-07-26/29. | R004 |
| 44-46 | history | Owner ruling of 2026-07-30 on invented gates. | R007 |
| 47-58 | mechanics | A base retarget fires no `synchronize`; native stack members answer 403 on the REST merge and 422 on base edits (measured 2026-08-11). | R008, R009 |
| 62-69 | definition | What a PR is: the airlock between one seat's view and shared truth, and the durable record. | R010-R016 |
| 70-74 | history | Owner correction of 2026-07-08: "MERGEABLE" reported as progress, then an unverified disposition reply. | R013, R015 |
| 82-84 | rationale | The record outlives the merge; a false disposition poisons it. | R013, R014 |
| 95-105 | history | Owner words on the open-PR count (2026-09-03, 09-06, 09-25, 09-26), including a clause the text itself marks superseded. | R017, R244 |
| 114-116 | history | Owner, 2026-09-06: no review on the PR after ninety minutes of apparatus. | R018 |
| 118-123 | history | Owner, 2026-09-07: the review was never wanted in a separate PR; "never push to the reviewed PR's branch" was borrowed etiquette. | R019 |
| 126-127 | history | Owner, 2026-09-07: "Your one job was to review PR 66". | R021 |
| 129-131 | history | Owner, 2026-09-04: a remote branch without a PR is not safe. | R022 |
| 136-139 | history | Owner, 2026-07-26: merged work is preserved; a "preservation draft" went stale in a day. | R022 |
| 145-147 | structure | Phase 1 heading. | - |
| 155-158 | history | Owner, 2026-10-02, on merging not rebasing, and why a rebase harms shared history. | R025 |
| 158-160 | mechanics | The host's mergeability reading does not follow renames across the merge base. | R026 |
| 169-174 | mechanics | A `HUSKY=0` push runs no local gate; which cloud profiles push that way. | R030, R031 |
| 190-192 | example | A bundled closeout PR ran five or more rounds before it was split. | R034 |
| 195-197 | rationale | Why the sizing bands exist: to keep reviewer comments simple. | R035 |
| 212-215 | example | Rounds on #87, #88, #89 (2026-09-08) ended only when the invariant was stated. | R037 |
| 217-224 | history | Expert passes before opening: three instances and one counter-instance (2026-09-27 to 10-01). | R038 |
| 226 | structure | Blank. | - |
| 230-232 | rationale | A waiting draft holds a slot and ages its base; the owner retired one. | R039 |
| 233-235 | structure | Phase 2 heading. | - |
| 241-244 | history | Owner, 2026-08-11, on PRs created without the label; what the label is for. | R040 |
| 245-250 | mechanics | `merge-bot pull-request open` adds the labels in the clone's `.github/merge-bot.json`; owner 2026-11-23. | R041 |
| 265-267 | history | Owner standing rule of 2026-08-13 on reviewer requests and ticket mentions. | R043 |
| 281-284 | example | PR #135 opened with no scope or intake and ran five rounds and thirty-eight findings. | R046 |
| 288-289 | example | A records PR pushed per event drew five rounds (2026-09-13). | R047 |
| 294-296 | example | Rounds two to four of a containment-writer review were one contract found case by case (2026-09-06). | R048 |
| 300-303 | history | Owner, 2026-09-07, quoted again on the separate review PR. | R019 |
| 310-312 | history | Owner, 2026-11-22: only one review is mandatory. | R050 |
| 320-326 | history | Owner, 2026-10-27 and 10-28: vendor reviews are expensive; subagents are not PR reviewers. | R051 |
| 328-333 | definition | What counts as a reason to request a further review. | R051 |
| 337-340 | definition | When a reviewer's leg reads UNOWED or OWED on a later tip. | R184 |
| 348-354 | mechanics | Paths the Copilot ruleset does not bind; a claude[bot] skip is a spend-limit signature. | R054 |
| 359-363 | mechanics | Copilot has a changed-file ceiling and says so (544 files, 2026-08-08). | R056 |
| 366-374 | rationale | Heading; a description cannot check the artefact it describes because both come from one pass. | R057 |
| 378 | structure | Blank. | - |
| 395-402 | example | #149 and pre-publication passes (2026-09-16); prediction and falsifier for the pass. | R061 |
| 405-409 | example | #152's first run of the pass: 31 claim errors caught, five over-bar findings still raised. | R062 |
| 410-413 | example | #153: five surviving sentences taught the withdrawn model. | R062 |
| 416-417 | example | Nine of #155's fifteen findings were unchanged siblings of amended text. | R063 |
| 420-421 | example | Four of #155's eight findings were on one sentence. | R064 |
| 427-431 | example | The no-IO invariant landing (2026-09-20): 22 of 34 findings were residue; falsifier. | R065 |
| 433-435 | example | Three cure sentences on that fold were wrong when first written. | R066 |
| 436-443 | example | PR #557 (2026-07-26): "action pin bumps" carried two major versions. | R057, R058 |
| 448-450 | rationale | An underselling description is how an unreviewed major reaches main. | R067 |
| 453-455 | example | 2026-09-16: a regression called "outside the declared scope" was the PR's to cure. | R068 |
| 458 | structure | Blank. | - |
| 461-463 | structure | Phase 3 heading. | - |
| 467-469 | history | Owner, 2026-08-11: a colleague's bots comment on Linear tickets. | R070 |
| 473 | structure | Blank. | - |
| 483-485 | example | 2026-07-02: two REST comments triaged as noise over four unresolved threads and a failed Sonar gate. | R073 |
| 494-499 | history | Owner, 2026-08-12, "never ever filter reviews"; four changes-requested reviews had been invisible. | R075 |
| 502-508 | example | Two suppressed findings left silent came back on the merged PR (2026-09-02); suppressed findings live only in review bodies. | R076 |
| 528-533 | mechanics | Sonar is automatic analysis fired by the push webhook; the required check can stay absent (PR #465). | R082, R083 |
| 540-542 | structure | Phase 4 heading. | - |
| 545-547 | example | A finding labelled below the bar then cured was dispositioned twice (2026-09-27). | R084 |
| 557 | structure | Blank. | - |
| 564-566 | history | Owner, 2026-09-23: do not update the Director without a question or request. | R088 |
| 569-572 | history | Owner, 2026-10-08: Copilot reviews are information, never authority. | R089 |
| 578-582 | example | 2026-10-08: a fold stripped pointers to the owner's private material on a reviewer's reading; restored. | R090 |
| 599-603 | example | 2026-09-11/12: a nested-fence parser nobody asked for; a marker contract cured by narrowing. | R091 |
| 614-616 | example | #570: every finding dispositioned READ-NOT-RUN. | R092 |
| 624-632 | mechanics | How the cost gate holds the push until the rebudget note is written (owner, 2026-10-24). | R094 |
| 637-639 | rationale | The closure is deliberate: an unresolved ticketed finding re-creates the loop. | R095 |
| 643-647 | example | One PR reached ten rounds (2026-07-26/27); pointers to `concept-exploration` and `proportionality`. | R096 |
| 648-653 | rationale | A sampling bot reviewer has no fixed point (suppressed counts 5, 5, 2, 4, 3, 3). | R097, R098 |
| 665-668 | example | A design plan ran 98, 112, 113 findings while its text doubled. | R099 |
| 672-679 | definition | The two analyser exceptions recorded in the sonar disposition policy (`js/missing-rate-limiting`; S4036). | R101 |
| 689-694 | example | Stale mirrors of a previous cure (2026-09-05); rounds five to eight on one class (2026-09-04). | R102 |
| 697-704 | example | Cures as the next round's defect surface; two correct cures composing a third defect (2026-07-28). | R103, R104 |
| 724-727 | example | 2026-06-24: the log tail blamed a drift check; the failure was format-check. | R108 |
| 731-733 | example | Five of eight rounds on one records PR contradicted untouched text. | R109 |
| 738-740 | structure | Phase 5 heading. | - |
| 742-743 | mechanics | GitHub skips `pull_request` workflows on a conflicted PR; the rollup can read green from an earlier tip. | R111 |
| 748 | structure | Blank. | - |
| 751-755 | rationale | A watch filtered to "newer than my start" reports only the future; a comment-only review makes no thread. | R112 |
| 761-765 | history | Owner correction, PR #329 (2026-07-08): a seat answered "BEHIND" with only that signal's fields. | R113 |
| 773-776 | mechanics | A CONFLICTING PR silently stops workflow runs (MCP-373). | R111 |
| 792-795 | mechanics | `pnpm agent-tools pr state <n>` computes the front door's reading once and never merges. | R184 |
| 797-801 | history | Why pr-watch is not the watch: buffered output, silent at three seats, early exit at a fourth (F-164). | R116 |
| 802-805 | history | Extending pr-watch is tracked as `ws6-pr-watch-compound-floor`. | R116 |
| 809-813 | mechanics | Watches that end on all-green leave a window; comments post up to about 10 minutes after a push. | R115 |
| 815-818 | history | The earlier re-arm shape, proven on PR #330 (2026-07-08). | R115 |
| 819-826 | example | A re-arm loop spun when the merge waited on an authorisation gate (2026-07-15). | R115 |
| 829-830 | example | A BEHIND stall sat silent through four update cycles (2026-07-20). | R118 |
| 831-835 | mechanics | No push-event transport exists; 60-second GraphQL polling is the strongest primitive. | R115, R119 |
| 839-841 | example | A round sat twenty-five minutes while its seat drafted the next PR (2026-09-08). | R011 |
| 850-852 | example | An apt mirror "Hash Sum mismatch" failed three runs in sixteen minutes (2026-09-09). | R121 |
| 858-860 | structure | State machine heading. | - |
| 861-862 | definition | Phases 5 to 7 drive one loop; its contract lives in this section. | R122 |
| 864 | structure | Blank. | - |
| 898-901 | mechanics | The gate reads the first `budget — N` match and trips a round late; rounds are attributed by comment time. | R127 |
| 913-916 | example | Marker spans that read and that do not. | R129 |
| 917-920 | example | Stating the prong stopped cure-reflex rounds at one seat (#136, #138). | R130 |
| 923-927 | mechanics | The raised count reads the marker only; `pr tally` keys a body-only line by its reference. | R131, R132 |
| 937-941 | definition | A body-only disposition without the reference reads as "manual tally required". | R132 |
| 952-957 | definition | The cure-worthy count reads the marker only; signed replies are excluded; the format's recorded corpus. | R143, R134 |
| 959 | structure | Blank. | - |
| 963-967 | definition | Two inputs sit on top of the compound read; `latestReviews` can point backwards. | R135 |
| 973-977 | example | #390 exceeded 20 review records; `latestReviews` verified live on #391. | R136 |
| 1002-1007 | example | PR #139 (2026-09-12): seven settlement pushes against a budget of two until the owner stopped it. | R140 |
| 1011-1015 | example | A summary-only review (claude[bot]) never entered the round count (2026-07-16). | R141 |
| 1025-1032 | mechanics | The signature's parenthesised field is the bare session prefix; auto-exclusion binds only for six-hex prefixes. | R128 |
| 1035-1037 | example | An unsigned self-reply read back as owner round activity (2026-07-20). | R143 |
| 1045-1048 | example | #390: a review for an older tip arrived after a newer push. | R145 |
| 1048-1052 | definition | Convergence is the per-round count strictly decreasing; the born-sketch cap is subsumed by PDR-140. | R146, R147 |
| 1052-1055 | history | The retired cap's terms (after round 4, disposition to named homes). | R146 |
| 1058-1060 | example | PR #32 ran to eleven waves reading every falsehood as cure-worthy. | R146 |
| 1069-1073 | history | Owner correction on #390 (8 rounds, about 38 findings); the predicate was pinned 2026-07-16. | R147 |
| 1077-1079 | example | A class fix swept for reviewers' words and missed its own (2026-09-09). | R148 |
| 1082-1083 | example | The missing read cost one records PR eight rounds (2026-09-08). | R148 |
| 1090-1093 | history | Round-6 correction: without the epoch reset the trigger stays true. | R149 |
| 1095-1097 | example | Eight findings homed as one bundle (2026-09-05). | R150 |
| 1111-1116 | history | Clause 9 amendment (2026-09-07): five records PRs ran seventeen rounds and fifty-three cures. | R152 |
| 1130-1134 | definition | How the terminal second step-back and clause 9(b)'s late cure compose (Director, 2026-09-08). | R150, R153 |
| 1135-1137 | history | The lead's ratchet ruling on #961 and the owner's word on bot comments below P1. | R155 |
| 1138-1142 | history | Where the owner's "fix it" word was recorded and how it was applied on 2026-09-27. | R156 |
| 1146-1150 | mechanics | The review cost gate prices each round, warns at half the budget and refuses past it. | R158 |
| 1154-1156 | definition | The final head: the tip of the last budgeted settlement push (default budget two). | R159 |
| 1157-1158 | history | Owner, 2026-09-14: "I don't want the number of rounds of PRs to go up". | R160 |
| 1163-1164 | example | A prose PR took two rebudget pushes before the ruling reached its seat. | R160 |
| 1167-1170 | example | A "no further cure push" binding broke one round later (2026-09-05). | R161 |
| 1175-1178 | rationale | A reviewer's supply of next-site findings on undone work is unbounded; the arms are a backstop. | R162 |
| 1184-1186 | example | Five distinct singletons false-refired the count arm (2026-07-20). | R163 |
| 1191-1193 | history | The reflexive-loop exit was imported from an owner ruling in another Practice repo. | R164 |
| 1202-1210 | history | The two-class ruling (owner-ratified 2026-07-25, #529) and why the surface generates findings. | R165 |
| 1215-1218 | rationale | A round budget is a size constraint in disguise; the ruling is recovery, not licence. | R165, R035 |
| 1221-1223 | example | Rounds 3 to 8 on one PR found holes in code born in round 3's cure (2026-08-19). | R166 |
| 1224-1226 | definition | SATISFIED: a harvested review binding the current tip with a substantive body. | R167 |
| 1227-1244 | definition | How a review binds a tip exactly or by content; what a pure sync is; when a content binding does not stand in for a requested round. | R167, R184 |
| 1247-1250 | definition | The limit of content binding: a base change outside the patch still binds. | R167 |
| 1252-1254 | example | Tip-bound empty reviews created by thread replies (#142, #147). | R167 |
| 1259-1267 | definition | SATISFIED reads the latest landed non-empty, unsigned review binding the tip; the #147 instance. | R167 |
| 1274-1284 | definition | When a connector's summary or completion comment satisfies the leg. | R169 |
| 1292-1298 | definition | When an UNCLASSIFIED-EVIDENCE refusal decides the verdict; a vendor that cannot review is left to the timeout. | R170, R174 |
| 1298-1303 | definition | SKIPPED by marker: tip-bound or scope-declared; the phrase counts only outside quotation. | R173 |
| 1306-1309 | example | Quota bounces estate-wide were ruled SKIPPED by the owner (2026-07-21). | R171 |
| 1320-1323 | history | Round-6 correction: an unscoped early marker would satisfy SKIPPED forever. | R173 |
| 1326-1329 | definition | What the timeout ends and what it is not (a re-request on a satisfied leg). | R174 |
| 1331-1335 | history | Round-2 correction: on #390 a spend-limit skip left every later tip owed. | R174 |
| 1335-1341 | definition | UNOWED and OWED. | R184 |
| 1349-1358 | mechanics | What the merge tool refuses while a review may exist unseen; when an automatic bot joins the expected set. | R050 |
| 1358-1365 | history | How Copilot and Codex bind a tip, first-hand across nine landings (2026-09-09/10). | R175 |
| 1367-1370 | example | A bot-posted `@codex review` drew a clean review in three minutes (2026-09-24). | R175 |
| 1370-1375 | history | Codex's usage-limit notice and the 2026-09-10 outage. | R178 |
| 1380-1386 | definition | The front door reads reviewers from the PR; who counts as a reviewer. | R185 |
| 1395-1397 | example | #117, #113 and #116 landed with posted subagent reviews (2026-09-10). | R176 |
| 1409-1411 | example | Seats shaped PRs around the 2026-09-10 silence until the owner named it. | R178 |
| 1413-1417 | mechanics | `gh pr create` on a branch with an open PR exits non-zero and prints the existing PR's address. | R179 |
| 1418-1425 | history | Owner's words on vendor reviews being desirable and subagent reviews always available. | R176 |
| 1425-1431 | definition | SETTLED-NO-REVIEW; the source of the expected reviewer set. | R183, R138 |
| 1442-1447 | mechanics | `gh agent-task` lists coding-agent sessions and never carried a review round (Director, #65). | R180, R209 |
| 1447-1449 | history | Round-3 correction on the skip clause. | R180 |
| 1449-1454 | definition | After a pure sync a satisfied leg stays satisfied and no round opens. | R184 |
| 1454-1468 | history | The quiet-window proxy and its replacement by measured state (owner, 2026-09-13). | R180 |
| 1506-1511 | mechanics | The one verdict `merge-bot merge` holds every PR to. | R182 |
| 1514-1517 | history | PDR-131 (2026-07-20) re-permitted arming; the old flat prohibition. | R186 |
| 1520-1522 | mechanics | GitHub enforces only checks and threads on an armed intent. | R187 |
| 1540-1546 | example | #517 (2026-07-24): a required workflow landed on main after the PR opened. | R189 |
| 1556-1562 | history | Serial slots retired by PDR-131; the eleven-PR cascade as evidence. | R191 |
| 1568-1574 | example | A moment-read grant raced a composing bot round by 21 seconds. | R191, R192 |
| 1575-1579 | mechanics | With a merge queue `gh pr merge --merge` enqueues; the queue does not cover the composing-round race. | R193 |
| 1583-1586 | example | Queue quirk of 2026-07-20: a null queue entry that still armed an intent. | R194 |
| 1589-1594 | example | Eleven armed intents survived the queue rule's removal and fired. | R195 |
| 1596-1598 | structure | Read mechanics heading. | - |
| 1599-1601 | mechanics | Vercel is a required commit status with no check-run. | R080 |
| 1604-1607 | mechanics | The request POST's 201 omits Copilot; the roster read is ambiguous. | R055 |
| 1610-1617 | example | An exact-match login filter ran silent; a seat diagnosed a dead path seconds after a fire. | R197 |
| 1619-1621 | history | Owner, 2026-08-12: nothing is special about which seat calls. | R198 |
| 1629-1633 | mechanics | The reviews endpoint pages oldest-first, 30 a page; REST omits bot reviewers. | R200 |
| 1637-1641 | example | 2026-07-28: a green docs PR one command from deleting a landed security clause. | R201 |
| 1642-1644 | structure | Phase 6 heading. | - |
| 1652-1653 | example | A late review arrived after a ready-marking on another repository (2026-08-09). | R202 |
| 1654-1657 | mechanics | `dismiss_stale_reviews_on_push` dismisses an approval on every push (PR #950). | R203 |
| 1666-1667 | example | Two collisions in one lane on #515 (2026-07-24). | R205 |
| 1698-1706 | mechanics | Which surfaces list a Bot review request; the `gh agent-task` shapes verified 2026-07-21. | R209 |
| 1713-1719 | history | Owner corrections on #317 and #324: nap-probes feel like diligence. | R016, R115 |
| 1722-1724 | rationale | Event monitors give awareness, not convergence ownership. | R115 |
| 1739-1741 | example | #390's generator was authored restatement of derivable state. | R210 |
| 1741-1746 | rationale | The tally is the trigger's only input; #570 ran ten rounds uncounted. | R139 |
| 1752-1754 | example | 2026-07-06: a fix landed on #310's branch minutes after it merged. | R212 |
| 1758-1760 | structure | Phase 7 heading. | - |
| 1766-1767 | mechanics | The merge tool cannot read the sign-off class. | R213 |
| 1770-1772 | definition | Marking a PR ready is not a request to merge it. | R213 |
| 1777-1779 | history | Owner correction on #390: the merge raced a composing Copilot round. | R214 |
| 1783-1785 | example | An armed docs PR sat about two hours behind a lint failure (2026-07-20). | R215 |
| 1794-1797 | example | 2026-08-07: a grant withheld until the adjudication was posted. | R217 |
| 1798-1800 | history | Owner's words: merge has never been at his word. | R004, R218 |
| 1804 | structure | Blank. | - |
| 1808-1810 | history | Owner correction at the MCP-673 wrap: #961 merged with a wrap output still owed. | R219 |
| 1813-1816 | history | Owner's standing word of 2026-08-03/04 on a colleague's PRs. | R220 |
| 1826-1828 | definition | `mergeable: MERGEABLE` asserts only conflict-freeness. | R221 |
| 1834-1837 | example | PR #325: `mergeable` recomputed three times, `mergeStateStatus` never read. | R221 |
| 1840-1848 | rationale | The explicit merge is check-then-act; the residual race is accepted and covered by Phase 8. | R182, R256 |
| 1853-1855 | example | On #325 a denied composite was over-generalised to the command. | R222 |
| 1856-1860 | example | PR #391: a required context nothing posts held BLOCKED. | R223 |
| 1871 | structure | Blank. | - |
| 1879-1886 | example | #306 and #305 merged cleanly; a merge under admin credentials bypassed fifteen threads (2026-08-31). | R224, R225 |
| 1898-1899 | history | Owner-corrected 2026-08-31 after eight cancelled runs. | R226 |
| 1900-1916 | definition | What BLOCKED means; the author-dependent required-review leg and ruleset 19395183's bot exemption. | R227, R004 |
| 1917-1922 | example | 2026-09-02: two seats relayed a stale version of the gate to the owner. | R227 |
| 1923-1926 | definition | Owner, 2026-09-07: green, clean and sensible, each defined. | R228 |
| 1929-1930 | example | First instance: PR 66, landed by the Director as the bot. | R228 |
| 1931-1934 | history | Owner ruling of 2026-09-03, restating the standing doctrine. | R004 |
| 1943-1947 | definition | An owner grant to a team seat is a per-session routing grant, not a precondition for merging. | R004, R191 |
| 1949-1953 | mechanics | `--delete-branch` switches the local checkout; with a dirty tree the fast-forward aborts. | R230 |
| 1956-1961 | rationale | A push-based delete goes out under the checkout owner's sign-in; it once ran the whole gate. | R231 |
| 1963-1964 | rationale | "Truly green" has a shelf life. | R232 |
| 1968-1969 | example | #312's handover accrued three bot threads (2026-07-06). | R232 |
| 1976-1980 | mechanics | `gh pr update-branch` is a server-side merge commit with no local gate. | R234 |
| 1987-1989 | history | Provenance of the landing-slot clause (Director routing, moved from a retired rule). | R235 |
| 1990-1998 | rationale | Under strict currency every merge knocks other PRs BEHIND; PDR-131 names the policy an owner-owned cost; the clause lapses with it. | R235 |
| 2006-2007 | example | A sync redone four times on one carrier (2026-09-09). | R236 |
| 2016-2020 | example | An unkept slot (2026-09-24); the Director on a hold with no receiver (2026-09-26). | R237 |
| 2021-2024 | definition | Settle-ready needs a binding round; Copilot never approves; the door's refusal is the system working. | R238 |
| 2029-2030 | definition | "Clean" in a slot ruling means green legs and zero unresolved threads. | R238 |
| 2038-2040 | example | 2026-09-10: two PRs landed while the holder cured a red check. | R240 |
| 2042-2046 | rationale | A loop-written heartbeat proves the process, not the attention (2026-09-27). | R240 |
| 2048 | definition | A coordination fold takes the slot at its time. | R235 |
| 2051-2053 | example | One PR knocked BEHIND twice in an evening (2026-09-06). | R242 |
| 2054-2066 | history | The owner's words on the work-in-progress limit (2026-09-26/27). | R243 |
| 2070-2074 | mechanics | How `--wip-limit` counts: `laneAuthors` or the clone's own identities. | R243 |
| 2100-2106 | definition | The stream's order is the serialiser; when a reservation lapses; a coordination PR takes none. | R244 |
| 2121-2125 | history | Owner, 2026-10-02: work is not safe until merged; the limit counts open PRs. | R247 |
| 2127-2135 | history | The reading that forbade local commits; what this reading supersedes in two other rules. | R247 |
| 2135-2140 | history | Owner, 2026-09-29: no new PRs while waiting for old ones. | R247 |
| 2143-2148 | history | The rule recurred twice with the bullet loaded; the cure is a check at first push. | R247 |
| 2155-2156 | history | Owner, 2026-09-26: he merges small PRs many times faster. | R249 |
| 2159-2164 | history | The owner weighed the breakage from rapid merging. | R249 |
| 2168 | definition | About eight claims per slice settles in two rounds. | R160 |
| 2169-2172 | mechanics | CI runs the test-merge with current main; a moved mirrored asset reds a parity test. | R250 |
| 2175-2177 | mechanics | A bot re-review binds about 5 to 10 minutes after the request, to the pre-push tip. | R207 |
| 2179 | structure | Blank. | - |
| 2181-2183 | history | A seat's lesson of 2026-09-21: four correction signals shared one generator. | R251 |
| 2184-2188 | rationale | The yield in the landing slot is a throughput rule (seat's reading, 2026-09-10). | R240 |
| 2193-2195 | structure | Phase 8 heading. | - |
| 2196-2198 | history | A bot merge went unbroadcast for 40 minutes. | R254 |
| 2202-2205 | example | A merge auto-deleted a coordination branch despite a "branch lives on" disposition. | R255 |
| 2208 | mechanics | No disposition text binds GitHub's delete-on-merge setting. | R255 |
| 2209 | structure | Blank. | - |
| 2210-2212 | rationale | MERGED ends the merge-state question, not the feedback stream. | R256 |
| 2220 | structure | Blank. | - |
| 2224 | structure | Blank. | - |
| 2229-2233 | history | Comms events rotate; fourteen pointers were recovered on 2026-09-06. | R260 |
| 2237-2239 | structure | Failure modes heading. | - |
| 2240-2242 | history | Failure modes: REST-only comment reads; truncated skims. | R073, R074 |
| 2243 | history | Failure mode: ready declared without re-fetching after the latest push. | R012 |
| 2244-2245 | history | Failure mode: findings dismissed by timestamp. | R105 |
| 2246 | history | Failure mode: echoes debugged before the root cause. | R078 |
| 2247-2248 | history | Failure mode: Sonar gate treated as an opaque badge. | R081 |
| 2249 | history | Failure mode: tight `gh` polling in place of "the budgeted watcher". | R119 |
| 2250-2252 | history | Failure mode: a merge fired before a composing bot round bound (PR #390). | R180, R256 |
| 2256-2258 | history | Failure mode: eight fix rounds with no tally (PR #390). | R139, R147 |
| 252 | structure | Blank. | - |
| 262 | structure | Blank. | - |
| 270 | structure | Blank. | - |
| 308 | structure | Blank. | - |
| 2259-2267 | history | Failure mode: an armed auto-merge waiting on a context nothing posts (PR #391); arming later re-permitted. | R223, R187 |

Coverage: table 1 has 261 rows and table 2 has 264 rows. Their union covers lines 1-2267, all 2,267 lines of the file (checked by program: every line number falls in at least one cited range, and every table 1 anchor is found in its cited lines). No range was left unclassified. Where a table 1 range contains history or examples, table 2 gives the sub-range.

## 3. Contradictions, duplicates and dead-looking requirements

Not resolved here. C = the texts appear to disagree; D = the same requirement is stated more than once; X = names something the text elsewhere says is gone or superseded.

1. **C. Which instrument merges.** Line 39-40 says the seat merges by the "REST merge-commit method" (R005). Lines 1474-1481 say there are three sanctioned shapes and the bot's is `merge-bot merge` (R182). Lines 1502-1503 say every PR "lands only through the front door" (R185). Lines 1512-1513 and 1874-1875 sanction `gh pr merge --merge` (R186, R224), line 1853 tells the seat to retry the bare `gh pr merge` (R222), and lines 1985-1986 say the merge is "issued by hand" (R234).
2. **C. Which leg states let a PR land.** Line 1436: every leg SATISFIED or SKIPPED (R180). Line 1504: SATISFIED or UNOWED (R185). Lines 1566 and 1776-1777: SATISFIED/SKIPPED, and "no reviewer leg OWED" (R214). Lines 1335-1340 define UNOWED as settling.
3. **X. The quiet window.** Lines 1454-1468 say the quiet-window proxy was superseded by measured state on 2026-09-13. Lines 1353-1354 ("within the last quiet window") and 1511 ("the quiet window elapsed") still use it as a live condition of the tool's verdict.
4. **X. Dangling cross-references.** Lines 1426-1427 say item 5 "names that verdict's two exits" for SETTLED-NO-REVIEW; item 5 (1485-1487) names none and says it is never merge-eligible. Lines 1485-1486 cite "this SKILL's item 4 anchor" for SETTLED-NO-REVIEW; item 4 (1435-1473) does not name it. Lines 1847-1848 say the command "inherits the merge boundary below unchanged" and 1550 says "Phase 7's merge boundary", while 1838-1840 say item 5 holds the single definition. Line 1823 refers to "the bot-merges-at-settled practice below".
5. **C. When a review is requested.** Lines 318-322 and 1679-1681: only for a stated reason, never to fill a leg (R051). Lines 1688-1690: request Copilot "only when that tip's Copilot leg reads OWED" (R207), yet 1501-1502 say an OWED leg "waits for it" and a push does not re-request (R184). Lines 315-317 and 1401-1402: where no review has arrived the seat requests one (R050, R177), against 1346-1349, where the seat may instead give a no-review reason.
6. **C. Where a review request is verified.** Line 358-359: on the timeline, "never on the response or the requested-reviewers list". Lines 1493-1495: the timeline or the GraphQL `reviewRequests` connection. Lines 1685-1687 and 1697-1700: read back on the `reviewRequests` surface. Lines 1604-1608: the issue timeline (R055, R206, R209).
7. **C. Round limits.** Four different numbers govern when to stop curing: the PDR-132 round budget (1097-1100, value held elsewhere), "4 total settled rounds" (1064, R147), "about 4 settled rounds" (658, R098), and "after round two every remaining finding is dispositioned" (2165-2168, R160); the default settlement-push budget is two (1155). Lines 1060-1061 also say the old four-round grace "is deliberately gone".
8. **C. The rebudget.** Lines 626-632: past the budget the cost gate holds the push "for seconds" until the seat writes a line in a local note, costing "never the owner's word" (R094). Lines 1149-1154: the gate "refuses the push past it", and a rebudget is asked of the owner and recorded on the description (R158). Lines 896-898: a rebudget edits the intake line in the PR body (R127). Line 1118: on records-class it is granted once (R153). Lines 1159-1160: it licenses one push only (R160).
9. **C. Telling the Director.** Lines 563 and 633 say "tell the Director" for every state-3 finding (R087, R095); lines 564-568 say the ticket is how the Director is told and only a question or request is sent (R088).
10. **C. When a PR may open.** Lines 96-99 quote "this never prevents PRs from being created", and lines 99-101 in the same sentence say that clause is superseded by the work-in-progress limit. Lines 186-187 (a worktree branch carries a draft from its first commit, R033) and 2107-2108 (first push followed at once by its PR, R245) sit against 2125-2135 (no PR opens while the count is full; the push waits; this "supersedes" `worktree-hygiene` §1, R247) and 227-232 (no draft before ratification, R039).
11. **C. When a merge is held.** Lines 1938-1940 say the seat "holds only when" the owner said to wait, a freeze binds, or a rule reserves the surface (R006). Other holds are required elsewhere: sign-off class C (1764-1770, R213), the last carrier (1805-1808, R219), the owner landing by hand (2046-2047, R241), the landing slot (2000-2004, R235), a diff that edits its own permitting rule (2189-2191, R252).
12. **C. The settled gate's legs.** Lines 37-39 give "genuinely-settled" as checks green by name plus zero unresolved threads (R005). The full gate at 1526-1549 adds the settled round, body-finding dispositions, the cure-worthy count and Sonar (R188). Lines 1925-1926 define "clean" with GitHub's CLEAN; lines 2029-2030 say "clean" in a slot ruling is "never GitHub's `mergeStateStatus`".
13. **X. pr-watch.** Lines 795-801 forbid `agent-tools:pr-watch` as the watch (R116) and 788-789 say "No tool provides that loop yet". Line 14 still says "budgeted watching", line 2249 "the budgeted watcher", and line 810 describes pr-watch's behaviour as a live option. Lines 791 and 803-805 point at a `ws6-pr-watch-compound-floor` item in a plan file.
14. **X. `gh agent-task`.** Lines 1442-1447 say it lists coding-agent sessions and "never carried a review round". Lines 1438-1439 and 1701-1709 still make an observed live session a guard that blocks settlement (R180, R209), and 2214 repeats "no live run is observed" (R256).
15. **X. The fleet-authorship label.** Lines 236-237 say this repository's ledger defines no such label and the step "has nothing to apply"; lines 237-251 then give the full labelling duty and the `pullRequestLabels` mechanics (R040, R041).
16. **X. Auto-merge arming.** Lines 1513-1517 permit arming at settled-READY under a Director grant and call the older flat prohibition superseded (R186); lines 2263-2267 say arming "was struck in that era and later RE-PERMITTED". The summary at line 14 still describes only a "normal non-admin merge".
17. **X. Dated facts stated as current.** Line 768-769 (`required_review_thread_resolution` "true here when last verified, 2026-07-08"); line 1374-1375 (Codex out of credit "until about 2026-09-16"); lines 1908-1910 (ruleset 19395183); line 1655 (`dismiss_stale_reviews_on_push`). The text itself says to read the live value (1661, 1916).
18. **D. The same requirement at two or more sites.** Reviews read unfiltered: 493-500 and 510-514 (R075). Review records land on the reviewed PR's branch, with the same owner quote: 116-123 and 296-302 (R019). Two transports of a reviewer's result: 1267-1273 and 1375-1380 (R169). Green and clean merges without the owner: 34-36, 1798-1800, 1931-1937 (R004). CLEAN is not merge-ready with an OWED leg: 766-772, 1828-1831, 1903-1905 (R114). The never-created required check: 1538-1547 and 1865-1870 (R189). Cloud-authored ready-mark: 459-460 and 2117-2120 (R069). Hold syncs while the owner lands: 2046-2047 and 2158-2159 (R241). Runs exist for the current head: 741-747 and 773-779 (R111). Post-merge findings go to a follow-up branch: 2200-2201 and 2216-2217 (R257). One fix push per round: 183-185 and 1727-1729 (R032). Priority one: 78-79 and 838-841 (R011). Invariant, not enumeration: 210-216 and 728-730 (R037). Invariants tabled against assertions: 387-391 and 455-457 (R060). Intake declaration at open: 276-281 and 865-872 (R046). Sign replies: 902-908 and 1022-1026 (R128).
19. **D. Near-repeats kept as separate rows.** The merge-ready gate is defined four times with different leg lists: 1468-1473 (R181), 1526-1549 (R188), 1563-1567 (R191) and 1773-1781 (R214). The code-class "exercised by a recorded input" test: 620-624 (R093) and 993-1002 (R140). A cure is a claim: 432-433 (R066) and 695-696 (R103). Cure the class: 648-657 (R097), 684-694 (R102) and 1073-1083 (R148). Step back and stop fix-pushing: 658-662 (R098), 1061-1069 (R147) and 1730-1739 (R210). Read the review body before counting it: 1250-1256 (R167), 1303-1306 (R171) and 1623-1626 (R199). The supervised watch: 780-792, 813-818 and 1719-1721 (R115). Statuses beside check-runs: 522-524 and 1599-1603 (R080).

20. **C. Whether a skip marker satisfies a leg.** Lines 1225-1227: SATISFIED needs a substantive body, "not a skip marker". Lines 1259-1262: SATISFIED reads the latest landed non-empty review and "a skip marker still counts" (R167).
21. **C. Whether the door waits for a run.** Lines 1245-1246: "The door does not wait for an unrequested run" (R168). Lines 1380-1381: "a review in progress is waited for"; line 1508: "a review running as a check is waited for".
22. **C. Who may delete the branch.** Lines 2221-2223: branch deletion is "owner-authorisation-gated for destructive ops" (R259). Lines 1954-1957 and 2033: the branch is deleted as the bot by `merge-bot retire` with read-back, in the ordinary slot turn (R231, R239).
23. **C. How a finding is assigned to a round.** Lines 898-900: the cost gate attributes rounds "by comment time, never by commit id". Lines 1043-1045 and 1451-1453: the tally never buckets by arrival order and buckets a review "by the commit it names" (R145).

## 4. Provisional split

Core estimate: about 14,900 characters at the wording of table 1, which is over the 14,000 target by about 900. Derivation: the 21 `every-use` rows total 3,474 characters; 48 order-of-work and gate rows classed `phase` (R012, R024, R029, R032, R035, R036, R042, R044, R050, R057, R071, R074, R076, R078, R080, R087, R092, R093, R095, R103, R112, R115, R117, R129, R131, R135, R139, R147, R180-R184, R188, R190, R201, R204, R213, R214, R217, R224, R228, R233, R244, R254, R256, R257, R259) total 8,328; seven merge gates classed `conditional` (R006, R185, R186, R219, R220, R235, R252) total 1,240; front matter, headings and a one-line pointer to each reference file add about 1,900. To fit, the core has to state the gate once (R181, R188 and R214 as one checklist saves about 600) and state the conditional gates as one line each that names the condition and points at the reference file (saves about 500 more). Sections 3.1, 3.2 and 3.12 have to be settled first, because they are disagreements about that gate.

| block (source lines) | stays in core as | moves to |
| --- | --- | --- |
| Front matter, operating-procedure note (1-11) | as is | - |
| Applicability, contract, standing merge doctrine (12-46) | contract in three sentences; R001-R007 | history placed beside R004 in `references/merge-boundary.md` |
| Stacked-PR mechanics (48-61) | one pointer line | `references/merge-boundary.md` |
| What a PR is (63-144) | R010-R017, R022 as a short list | review-lane rows (R018-R021), R023 and all quotes to `references/reviewing-a-pr.md` |
| Phase 1 (146-232) | ordered steps: sync by merge, clean tree, push route, size bands, health check (R024, R025, R029, R031, R035, R036) | R026-R028, R033, R034, R037-R039 to `references/opening-and-description.md` |
| Phase 2 open, description, sign-off class (234-307) | R042-R044, R057, R244 (reservation step), one line on intake declaration | label, intake, records waypoints, closed contract, docs-only to `references/opening-and-description.md` |
| Review request policy (309-365) | R050, R051 | request mechanics, suppressed findings, scope facts to `references/review-requests-and-reviewer-legs.md` |
| Title and description as claims (367-460) | R057 and one pointer line | verification pass, sweeps, lenses, examples to `references/opening-and-description.md` |
| Phase 3 harvest (462-539) | the surfaces as a five-item list; R012, R075 | per-surface read detail, Sonar and CodeQL mechanics to `references/harvest-and-read-mechanics.md` |
| Phase 4 triage (541-737) | the three-way test, evidence class, resolve-after-ticket, paired test (R087, R092, R093, R095, R103) | pricing, class-kill, analyser exceptions, prose-class reading, examples to `references/triage-and-dispositions.md` |
| Phase 5 watch (739-857) | compound read first, full harvest before watch, the watch's shape in two lines (R112, R113, R115, R117, R120) | loop detail, pr-watch history, re-run rule to `references/watch.md` |
| State machine: response pricing, disposition format (859-958) | signature and bar marker in three lines (R128, R129, R131) | format detail and pricing to `references/triage-and-dispositions.md` and `references/round-accounting.md` |
| State machine item 1, compound read (960-986) | the selection named in one line (R135) | `references/harvest-and-read-mechanics.md` |
| State machine item 2, tally, step-back, budgets (987-1223) | keep a tally; the step-back predicate (R139, R147) | `references/round-accounting.md` |
| State machine item 3, reviewer legs (1224-1434) | the four leg states named in one line | `references/review-requests-and-reviewer-legs.md` |
| State machine items 4-5, settled, merge boundary (1435-1595) | settled, merge-ready and the recomputed gate as one checklist (R180-R183, R188, R190) | arming, grants, merge queue, rule removal to `references/merge-boundary.md` |
| Read mechanics (1597-1641) | deletion sweep before any merge (R201) | `references/harvest-and-read-mechanics.md` |
| Phase 6 after every push (1643-1757) | re-fetch, reply then resolve, leg read on the new tip, PR still open (R012, R184, R204, R212) | owner-authored branch, liveness, step-back procedure to `references/round-accounting.md` and `references/review-requests-and-reviewer-legs.md` |
| Phase 7 gate and merge (1759-1986, 2180-2192) | sign-off class first, the gate, premises on the record, non-admin merge, merge commit, notify owner (R213, R214, R217, R224, R228, R233, R190, R218) | colleague PRs, BLOCKED cases, update-branch, delete-branch, last carrier to `references/merge-boundary.md` |
| Landing slot and work-in-progress limit (1987-2178) | R243 and one pointer line each | `references/landing-slot-and-wip.md` |
| Phase 8 after merge (2194-2236) | broadcast, one harvest, follow-up branch, cleanup (R254, R256, R257, R259) | R255, R258, R260, R261 to `references/merge-boundary.md` (after-merge section) |
| Failure modes (2238-2267) | - | each bullet beside the requirement it names, in that requirement's reference file |

Proposed reference files (nine). Six are opened at one step; three are opened at two (`opening-and-description.md`, `merge-boundary.md`, `landing-slot-and-wip.md`) and would need a further cut, or the work-in-progress reservation moved into the opening file, to meet a strict one-step rule:

| file | responsibility | opened at |
| --- | --- | --- |
| `references/opening-and-description.md` | Phase 1 detail, labels, intake declaration, claim derivation and the verification pass | before opening and when the diff is reshaped |
| `references/reviewing-a-pr.md` | duties when the seat reviews someone else's PR, colleague PRs included | when the seat is the reviewer |
| `references/review-requests-and-reviewer-legs.md` | request policy mechanics, leg states, binding, skips, vendor outages, subagent legs | when requesting a review or reading a leg |
| `references/harvest-and-read-mechanics.md` | per-surface reads, the compound selection, pagination, statuses, Sonar and CodeQL reads | at each harvest |
| `references/triage-and-dispositions.md` | triage tests, scope and bar pricing, the disposition format, analyser policy | when dispositioning findings |
| `references/round-accounting.md` | tally store, epochs, step-back, budgets, PDR-140 clause 9, reflexive loops, the two-class ruling | when a round settles or a budget or arm trips |
| `references/watch.md` | the watch loop, its emit states, what not to use, external-cause re-runs | when arming a wait |
| `references/merge-boundary.md` | the gate legs in full, auto-merge, grants, merge queue, BLOCKED cases, stacked PRs, branch deletion, after-merge duties | at the merge boundary and after the merge |
| `references/landing-slot-and-wip.md` | landing slot turn, slot order, work-in-progress limit and reservation | before opening and before syncing to land |

Dated rulings and incidents (table 2) get no file of their own: each goes beside the requirement it supports, in the reference file that carries that requirement.

## 5. Ten requirements most contrary to ordinary GitHub habits

| id | ordinary default | what this skill requires |
| --- | --- | --- |
| R025 | Rebase the feature branch on main to keep history linear. | Merge the default branch in; never rebase, whatever a handoff says (153-155). |
| R031 | `git push` under the developer's own sign-in. | Push by the estate's identity route: `pnpm agent-tools merge-bot push --branch <name>` where a bot is configured, never a plain `git push` (174-183). |
| R043 | Add a teammate as reviewer when opening the PR. | Request no human reviewer and tag no one on a ticket without the owner's express word (263-269). |
| R051 | Re-request review after each push of fixes. | Request a further vendor review only for a stated reason; a cure push or the passing of a round is never a reason (318-322, 333-334). |
| R075 | Filter reviews to the relevant bot, to the latest commit or to "changes requested". | Read every review unfiltered every time; a narrow read only after an unfiltered one in the same breath (493-500). |
| R233 | Squash and merge to keep main tidy. | Merge commit only, never squash; if merge commits are disabled, surface it to the owner (1970-1975). |
| R004 | Wait for the repository owner or a human approval before merging your own PR. | Merge a green and clean PR yourself as the bot, self-authored included, and notify the owner at that moment (34-36, 1931-1937). |
| R032 | Push each fix as it is made. | Bundle every finding from one round into one fix push; each push mints a round (183-185, 1727-1729). |
| R095 | Leave a thread open when the point is deferred to a follow-up issue. | Raise a pointer ticket, reply with its reference and resolve the thread (633-639). |
| R182 | Run `gh pr merge` (or press the button) once checks are green. | Merge through the bot front door, `pnpm agent-tools merge-bot merge --pr <n>`, at a freshly recomputed gate that also reads review bodies and reviewer legs (1474-1487). The file is not consistent on whether `gh pr merge --merge` remains open to a bot seat: see section 3, item 1. |

Spare seeds, unambiguous in the file: R224 (`--admin` forbidden), R231 (`merge-bot retire`, never `git push --delete`), R022 (never "close, branch preserved"), R256 (a harvest after the merge), R121 (an external-cause red check is re-run, never answered with a code change), R221 (`mergeStateStatus`, never `mergeable`).
