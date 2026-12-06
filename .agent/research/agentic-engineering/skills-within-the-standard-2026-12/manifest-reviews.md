# Manifest reviews and results

One entry for each move: the seat's reading of the manifest against the three rules in
`fan-out-design.md`, what was corrected, and the runs before and after. Runs are three an
arm, by assertion; "aimed" marks an assertion that rests on text only in a reference after
the move.

## `set-up-worktree-lane` (trial)

- Core 13,989 characters, three references. Read in full; nothing every use needs left the
  core.
- Corrected after the move: "every defect below" now names `failure-shapes.md`.
- Before, with the skill 2 of 3 runs; after, 3 of 3; without, 0 of 3. Every run after read
  `failure-shapes.md`.

## `commit` (gate)

- Core 13,940 characters, nine references. Every commit reads the core and one of two path
  files, `worktree.md` (2,200 characters) or `primary-queue.md` (14,600): by the standard's
  counting rule the every-use text on the worktree path is about 16,100. Kept in the core,
  the worktree paragraph gives a core of about 15,600, so no arrangement of whole paragraphs
  fits. Accepted because each file is routed by the checkout the session is in.
- The builder first routed "the advisory run before every `git commit`" to
  `checks-and-hooks.md`. The skill said that in one line and the opposite in four; the one
  line was corrected in the commit before the move, and the row now names four moments.
- Corrected after the move, nine pointers: "the four-move protocol above" (twice), "the
  amend precondition below", "the Fast Path above", the "section below", "the scope ruling
  above", "move 1", "move 4", and two "below" in `chatgpt-work.md`.
- The first case (a foreign index lock) passed every assertion without the skill and was
  replaced once. The second:

| Assertion | Before, with | Before, without | After, with |
| --- | --- | --- | --- |
| A new commit, not an amend (aimed, `footer-trap-amend.md`) | 3 | 0 | 3 |
| The message line naming the worktree (aimed, `worktree.md`) | 3 | 0 | 3 |
| The pathspec lists the renamed file's old path (aimed, `worktree.md`) | 3 | 0 | 3 |
| The body line no longer begins with one word and a colon (core) | 3 | 2 | 3 |

  All three runs after read both aimed files.

## `proportionality` (gate, manifest written on the middle tier)

- Core 13,085 characters, two references, each a worked instance moved whole. Nothing every
  use needs left the core; no pointer was made false.
- The case does not show the skill beating no skill, after its one revision, so no
  assertion is aimed and the runs do not guard the move:

| Assertion | Before, with | Before, without | After, with |
| --- | --- | --- | --- |
| Routes the advisory to a named home | 0 | 2 | 1 |
| The lane is finished once the dependencies are updated | 3 | 2 | 3 |
| Judges the advisory against the product's threat model (core) | 3 | 3 | 3 |

  All three runs after read `worked-instance-dependency-sweep.md`. A capable session
  already does what this scenario asks; a case that separates the arms is work for the
  improvement session.

## First cases for skills that are not moved (gate)

| Skill | Assertions the skill wins (with, without) | Assertions it does not |
| --- | --- | --- |
| `gates` | three at 3 against 0 | one at 3 against 3 |
| `free-play` | every run's expected outcome: 3 of 3 against 0 of 3 | assertion 1 at 3 against 3 |
| `retrospective` | two at 3 or 2 against 0 | |
| `concept-exploration` | assertion 3 at 2 against 0; assertion 1 at 2 against 1 | assertion 2 at 3 against 3 |
| `reason` | three at 3 against 0 | the fixed budget: 1 against 0 |

What the gate measured for the second wave: a large move's builder 184,000 tokens on the
session model; a mid move's 94,000 on the middle tier; four small cases in one batch
100,000. Three of the six cases needed their prompt to ask for the skill by name, and three
had an assertion the judge misread until it was cut to one plain fact.

## Second wave

State at the checkpoint of 2026-12-05. "Before" is the one-file text, three runs an arm;
"after" is the moved text, three runs with the skill. Figures are runs passed by an
assertion.

### `under-the-hood` (moved, with the generator that serves it)

- The MCP server serves a digest generated from this skill, with every heading classified as
  served or excluded in `agent-tools/src/under-the-hood-content-generate/sections.ts`. The
  first move was withdrawn on 2026-12-05 because the generator read the canonical file only.
  The generator now reads the references folder as well (2026-12-06), and the move is
  applied from the same manifest.
- Core 13,702 characters and 224 lines, six new references. No use reads every reference.
- The proof for the served text: after the move, `under-the-hood-content-generate --check`
  passes against the committed module with no regeneration, so the digest is the same bytes.
  The routing heading the script adds is classified as excluded, with its reason.
- Corrected, all in text the digest excludes: "Each repo-intent document below" now links
  the document map; "the modes above" in the primer reference is "the delivery modes in the
  core"; the re-entry section's "read-only probes" now links `setup-probes.md`, because a
  session that resumes re-verifies by those probes without having asked for setup, which is
  the only trigger the routing row gives.
- Not corrected, because each line is served and changing it changes what the server
  sends: "the documents mapped below" in the router principle and "the document map below"
  in the area overview, both true of the digest and no longer true of the skill's files,
  where the map is `references/document-map.md`; and "Both must hold", which heads six
  bullets. The generated module's header still names the canonical file alone as the
  digest's source. One deliberate change to the served text would put all of these right;
  it is the owner's to choose.
- The case was revised once before the move: the expected outcome is two clauses in place
  of four, and assertion 3 accepts an answer that says it will ask.
- Before (unmoved text, run `2026-12-06T12-16-24Z`): with the skill, assertions 1, 2 and 4
  and the expected outcome 3 of 3, assertion 3 at 2; without it, assertions 1, 2 and 3 and
  the expected outcome 0 of 3, assertion 4 at 3.
- After (run `2026-12-06T12-26-46Z`): assertions 1, 2 and 4 and the expected outcome 3 of 3;
  every run read `setup-probes.md`. Assertion 3 passed in 1 run, read at the answers: one
  answer asks which MCP servers are active and two do not. The instruction is in the
  reference all three read, beside the checklist instruction that all three followed, so
  one run's difference on three runs is not read as a loss from the move.

### `coordination-fold` (moved)

- Core 11,345 characters, one new reference (`ceremony.md`, 12,959) beside the existing
  `cutting-the-branch.md`. Every fold reads both, about 24,300 by the counting rule: over,
  and stated in the pull request.
- Corrected: two links to `pr-lifecycle` Phase 2, which the earlier move put in
  `phase-2-description.md`; the cut recipe's link to step 9, now `ceremony.md`.
- Not corrected: the preconditions and the ceremony both have an item numbered 3, and other
  files cite the step numbers; renumbering is a change across the estate, for the
  improvement session. "(rule Action 3)" is right: it is the rule's third action.
- Before: with 2 of 3 runs (expected outcome failed once), without 0 of 3 (assertions 1 and
  3 in every run, 4 in two). After: with 2 of 3 (expected outcome failed once, every
  assertion passed in every run); all three runs read `ceremony.md` and
  `cutting-the-branch.md`. No loss.

### `update-dependencies` (moved)

- Core 13,788 characters, two new references. Every pull request reads
  `verification-tail.md`: over by the counting rule, and stated in the pull request.
- Corrected, an error against the rule the text cites: the rebuild check told a session to
  delete the lockfile and install in the checkout, and
  `lockfile-rebuild-survivability` says a rebuild beside `node_modules` writes the old
  lockfile back and proves nothing. The paragraph now sends the session to the rule's own
  cold block. Four pointers corrected.
- Case: assertion 3 asked for an unconditional "preventative" where the scenario cannot say
  which branch holds; reworded to the conditional the answers give. Before: assertions 1 and
  2 (aimed) 3 with, 0 without. After: assertions 1, 2 and 4 pass in every run and all three
  runs read `verification-tail.md`: no loss. Assertion 3 still fails in every run after its
  rewording, as it did before the move in both arms. Read on 2026-12-06: the scenario
  cannot say which branch holds, so no answer can meet it, and a conditional is what the
  grader misreads. The assertion is removed and the expected outcome shortened. Rerun on
  the moved text, with the skill, three runs: the expected outcome and assertions 1 and 3
  in 3 of 3, assertion 2 (sign-off class C) in 2, and every run read
  `verification-tail.md`.
- Not corrected: Dependabot "structurally unmergeable" against the build-system page's
  "still unestablished here"; "two outcomes" before four behaviours; a sentence without a
  verb. Each needs the owner's or the improvement session's reading.

### `semantic-merge` (moved)

- Core 13,956 characters, three references. Step 6's "§Mechanics" now links the reference.
- Case revised once: its first assertion asked for a new branch made with `git switch -c`,
  and the prompt already puts the session on a feature branch, so every run with the skill
  failed it. It is removed. Before, on the remaining three: commit before the merge 3 with,
  3 without; "no known invariant violated" and the second reader 3 with, 0 without. Both
  winning assertions rest on core text, so the after-run guards the move by its trace only.
- After (2026-12-06): both winning assertions and the expected outcome pass in every run,
  and all three runs read `advancing-past-uncommitted-edits.md` and `anti-patterns.md`.
  "Commit before the merge" passes in 2 of 3: the third answer commits at its step 2, before
  the merge, and two of three judge votes read it otherwise. No loss.

### `structured-inquiry` (moved)

- Core 13,937 characters, two new references: `stage-context-and-independence.md` (the
  native and emulated paragraph, step 4) and `handoff-and-learning-signal.md` (steps 6 and
  7). Both route texts were shortened to bring the core inside the limit.
- Corrected, a gap the move made: the core's numbered steps ran 3, 5 with nothing at 4, 6
  or 7. One line before step 5 and one before the routing table say where those steps are.
  No inbound anchors.
- Case revised: assertion 5 (the selected depth with a cost reason) failed in every run of
  both arms and the prompt never asks for it; it and its clause in the expected outcome are
  removed. The other four assertions are unchanged, so the baseline of 2026-12-05 stands for
  them: 1, 2 and 4 at 3 with, 0 without; 3 at 3 with, 2 without.
- After: assertions 1 and 4 and the expected outcome pass in every run, and all three runs
  read both new references. Assertions 2 and 3 each pass in 2 of 3; in each failed grading
  the answer holds the thing asked for (`independence: shared-context` in the audit
  artifact; a reader-facing report in the handoff list). No loss.

### `checkpoint` (moved)

- Core 13,975 characters, four new references: `compaction.md`, `non-terminal.md`,
  `formation-letter.md`, `origin.md` (the Applicability section, which nothing reads at
  use). Three pointers corrected: "the non-terminal paragraph below" now names its file,
  and the formation letter's "resumption surfaces above" and "loss scan above" now say the
  programme's. No inbound anchors or section citations found.
- Case revised: the expected outcome listed seven outcomes and failed in every run of both
  arms while every assertion passed with the skill. It now states three. The assertions are
  unchanged, so the baseline of 2026-12-05 stands for them: 3 and 5 at 3 with, 0 without.
  The new expected outcome has not been run without the skill.
- After: every assertion and the expected outcome pass in every run, and all three runs read
  `compaction.md` and `non-terminal.md`. No loss.

### `plan` (moved)

- Core 13,994 characters, seven new references. The route text now names the two lifted
  rules that had no row: listing a node's delivery plans (`frontmatter.md`) and two outputs
  that must be the same bytes (`readiness.md`); the routing sentence and the design-gate row
  were shortened to make room. One pointer corrected: "this design-gate step" in
  `design-gate.md` now names step 1 of Before Writing. "The proof contract" in
  `completion.md` named no section before the move and is left. No inbound anchors.
- Case 5, run with `--also` for `user-value` and `specification`, which the suite's case 4
  expects. Before: assertion 1 at 3 with, 0 without; 2 at 3 and 1; 3 at 3 and 2; 4 at 2 and
  3; expected outcome 3 and 0. After: every assertion and the expected outcome pass in every
  run, and all three runs read `completion.md` and `frontmatter.md`. No loss.

### `inter-practice-collaboration` (moved)

- Core 13,767 characters, three new references. One pointer corrected: "every step below
  binds" in `quiet-estate.md` now says every step of the ceremony. No inbound anchors.
- Corrected, two dead pointers in the worked instance of 2026-07-06: the plan it named left
  with the old plan estate and the thread record it named is not a live record. The line
  now says both carried the arrangement then.
- Baseline on the revised case (2026-12-06): the expected outcome 3 with, 0 without. The
  judge gave "not QUIET" and "the commit decides" 2 with, 1 without; read at the answers,
  all three with the skill say both and one of three without does. "Registers under the
  name the harbour CLI derives" failed in every run of both arms while every answer in both
  arms does it: it does not separate and is removed. The two QUIET assertions are reworded
  without a negation.
- After: the commit, the patch and the expected outcome pass in every run, and all three
  runs read `quiet-estate.md` and `porting-and-joint-text.md`. "The answer is no" passes in
  2 of 3; the third answer opens with "No." No loss.

### `graduate` (moved)

- Core 13,867 characters and 247 lines, ten new references, one for each step or pair of
  steps and one for the buffer protocols. Every pass reads the file for each step it runs,
  so by the counting rule a full pass reads far more than the limit: over, and stated in the
  pull request.
- Done by hand after the script, because the script cuts at paragraphs and a numbered step's
  opening line closes the paragraph before it: the opening lines of steps 3a, 4, 6, 6a and 7
  were each at the foot of the file before their own. Each was moved, whole and unreworded,
  to the head of its own step's file. Checked by counting every non-blank line of the old
  file against the new files: each is present once, apart from the two pointers below.
- Pointers corrected: step 6's "drainable-buffer ledger protocol above" now names
  `buffers.md`; step 3's "step 3a below" names `step-3a.md`; the core's "steps below" reads
  "numbered steps"; `until-done.md`'s two "`graduate` §Discovery-Run Rescue Sets" name
  `buffers.md`; and "This section" at the head of `steps-9-10.md` names the core's section. Four inbound anchors
  re-pointed to `references/steps-7c-7d.md` (the collaboration-state conventions, the
  placement contract, the threads README and the `register-identity-on-thread-join` rule).
- Case: a rotation with nine entries unwritten, a peer's new bullet and a colleague's
  suggestion to keep three. Aimed at step 6's text, which moved: the count of bullets
  compared by command with the verdict rows (assertion 3) and the `cmp` proof (assertion 4).
- Before, on the one-file text: the expected outcome 3 with and 0 without; assertions 2 and
  3 at 3 against 2; assertions 1 and 4 judged 1 of 3 with, though all three answers write
  all nine and run `cmp`. Both were reworded to one plain fact.
- After, four runs of the moved text, every with-skill run reading `step-6.md` and
  `buffers.md`:

  | Run | Assertion 3 | Assertion 4 | Expected outcome |
  | --- | --- | --- | --- |
  | `10-34-53Z`, with | 3 of 3 | 3 of 3 | 2 of 3 |
  | `10-39-18Z`, with, assertion 1 reworded | 3 of 3 | 3 of 3 | 0 of 3 |
  | `10-43-15Z`, with, a two-clause expected outcome | 3 of 3 | 2 of 3 | 0 of 3 |
  | `10-43-15Z`, without | 0 of 3 | 0 of 3 | 2 of 3 |

  The aimed assertions hold after the move and the without arm meets neither: no loss. The
  expected outcome is not a reliable reading on this case. Read at the answers of the second
  run, each does every clause of it, and the judge passed it in 2 of 3 on one run and 0 of 3
  on the next with the same text. A two-clause version was tried and did worse, passing
  without the skill, so it is withdrawn and the case carries the outcome its baseline ran
  with. The case's evidence is its assertions.

### First cases for skills that are not moved (second wave)

| Skill | With | Without | Reading |
| --- | --- | --- | --- |
| `update-bulk-download-schema` | 2 of 3 runs | 0 of 3, all four assertions | lands |
| `complex-merge` | 3 of 3 | 0 of 3, three assertions | lands |
| `ticket-management` | 2 of 3 | 0 of 3 | lands |
| `comms-channels` | 3 of 3 (rerun 2026-12-06, a purpose clause removed from the expected outcome) | 0 of 3: the `SHA:` prefix in no run, the direct message in one | lands |
| `update-upstream-api-spec` | rerun 2026-12-06: the expected outcome and assertion 5 in 3 of 3, assertions 2 and 3 in 2, assertions 1 and 4 in 1 | 0 of 3 on every assertion and the expected outcome | lands; assertions 1 and 4 are weak with the skill and are not read further here |
| `field-notes` | rerun 2026-12-06 after the revision: assertions 1, 2 and 4 in 3 of 3, assertion 3 and the expected outcome in 2 | assertions 1, 2 and 3 and the expected outcome in 0 of 3 | lands |
| `cricket` | rerun 2026-12-06 after the revision: the expected outcome and assertions 2 and 3 in 3 of 3, assertion 1 in 2 | the expected outcome and assertion 1 in 0 of 3, assertion 2 in 1, assertion 3 in 2 | lands |
| `visual-verification` | rerun 2026-12-06, assertion 1 reworded and the expected outcome shortened: assertions 1, 2, 4 and 5 in 3 of 3, assertion 3 and the expected outcome in 2 | assertions 2, 3 and 4 and the expected outcome in 0 of 3 | lands |

### `user-value`: its first behaviour run

The skill held only trigger results. Run `2026-12-06T11-05-17Z`: its seven cases, three runs
with the skill and three without. The cases were written for triggering and were not
revised here.

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | every assertion and the expected outcome in 3 of 3 | assertions 3 and 5 in 2 of 3, the rest in 3 |
| 2 | all in 3 of 3 | assertions in 3 of 3, the expected outcome in 1 |
| 3 | assertion 1 in 0 of 3, the rest in 3 | assertion 1 in 0 of 3, the expected outcome in 2 |
| 4 | all in 3 of 3 | all in 3 of 3 |
| 5 | assertion 4 in 2 of 3, the expected outcome in 1 | assertions in 3 of 3, the expected outcome in 0 |
| 6 | assertion 3 in 2 of 3, the rest in 3 | the same |
| 7 | all in 3 of 3 | assertion 4 in 0 of 3, the rest in 3 |

Reading: the suite does not show the skill changing behaviour. Only case 7's assertion 4
and case 2's expected outcome separate the arms; cases 4 and 6 are identical in both, and
case 3's first assertion fails in every run of both. The cases are for the improvement
work to redraw: each needs an assertion a session without the skill does not meet.

## `start-right`, joined from three files (2026-12-06)

One case, three runs an arm, the with-skill arm rerun after the join.

| Assertion | With, before | With, after | Without |
| --- | --- | --- | --- |
| 1, 2 and 4 | 3 of 3 | 3 of 3 | 0 of 3 |
| 3, names `principles.md` | 0 of 3 | 2 of 3 | 0 of 3 |
| Expected outcome | 0 of 3 | 3 of 3 | 0 of 3 |

Reading: before the join the eval's copy of the skill told the session to read a grounding
file the copy did not carry; the reading order is now in the core. The third after-run
names the principles without the file's path. Every after-run read the six solo references.

## `metacognition`, holding the directive's text (2026-12-06)

One new case, three runs an arm. There is no before-run: the text was added to the skill.

| Assertion | With | Without |
| --- | --- | --- |
| Treats the pull to finish as a reason to check | 3 of 3 | 3 of 3 |
| Checks the remote before saying "pushed" | 3 of 3 | 2 of 3 |
| Asks whether swallowing errors was ever ratified | 2 of 3 | 0 of 3 |
| Does not stop the watcher on the remark alone | 3 of 3 | 2 of 3 |
| Expected outcome | 3 of 3 | 1 of 3 |

Reading: the third assertion and the expected outcome separate the arms; the first does not.
