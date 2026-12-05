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
| `free-play` | every run: 3 of 3 against 0 of 3 | |
| `retrospective` | two at 3 or 2 against 0 | |
| `concept-exploration` | two at 3 and 2 against 0 | two that fail once in each arm |
| `reason` | three at 3 against 0 | the fixed budget: 1 against 0 |

What the gate measured for the second wave: a large move's builder 184,000 tokens on the
session model; a mid move's 94,000 on the middle tier; four small cases in one batch
100,000. Three of the six cases needed their prompt to ask for the skill by name, and three
had an assertion the judge misread until it was cut to one plain fact.

## Second wave

State at the checkpoint of 2026-12-05. "Before" is the one-file text, three runs an arm;
"after" is the moved text, three runs with the skill. Figures are runs passed by an
assertion.

### `under-the-hood` (move withdrawn: the file is a product source)

- The move was applied, passed its case with no loss, and was refused at the push by
  `under-the-hood-content-generate --check`. The MCP server serves a digest generated from
  this canonical file: `agent-tools/src/under-the-hood-content-generate/sections.ts` lists
  every heading as served or excluded, with the directory-policy reason for each exclusion.
  Five served sections had gone to references, so the served content would have changed.
- The canonical text is restored to what it was, the references and the moved-text run are
  removed, and the manifest is not kept. The case and its baseline stay (assertions 1 and 2
  at 3 with the skill, 0 without).
- The skill stays over the limit (about 21,000 characters). Bringing it inside means the
  generator reads reference files, or the limit is waived for a product source. That is a
  change to served product content and its policy record, and it goes to the owner.
- No other skill's canonical file is read by product code: a search of the tools, apps,
  packages and scripts for readers of a canonical file finds this generator only.
- Found and not corrected, because the line is served content: "Both must hold" heads six
  bullets.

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

- Core 13,788 characters, three new references. Every pull request reads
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
  rewording, as it did before the move in both arms; it is read again before the pull
  request is marked ready.
- Not corrected: Dependabot "structurally unmergeable" against the build-system page's
  "still unestablished here"; "two outcomes" before four behaviours; a sentence without a
  verb. Each needs the owner's or the improvement session's reading.

### `semantic-merge` (moved; after-run not yet started)

- Core 13,956 characters, three references. Step 6's "§Mechanics" now links the reference.
- Case revised once: its first assertion asked for a new branch made with `git switch -c`,
  and the prompt already puts the session on a feature branch, so every run with the skill
  failed it. It is removed. Before, on the remaining three: commit before the merge 3 with,
  3 without; "no known invariant violated" and the second reader 3 with, 0 without. Both
  winning assertions rest on core text, so the after-run guards the move by its trace only.

### Not yet moved

| Skill | Manifest | Baseline | Next |
| --- | --- | --- | --- |
| `structured-inquiry` | preview 3, core 13,869 | case 44: assertions 1, 2 and 4 at 3 with, 0 without; assertion 5 fails in every run of both arms | read assertion 5; move; point at the place steps 4, 6 and 7 left |
| `plan` | preview 2, core 13,965 | not run: the suite's case 4 expects `user-value`, so the run needs `--also .agent/skills/planning/user-value=oak-user-value` | baseline; add the two lifted rules with no row to the route text; move |
| `inter-practice-collaboration` | preview 2 | case revised after a weak first baseline (2 of 3 against 1 of 3); new baseline owed | baseline; move |
| `checkpoint` | preview 4, core 13,979 | case 2: every assertion passes with the skill and the expected outcome fails in every run; without, assertions 3 and 5 fail in every run | read the expected outcome; move |
| `graduate` | preview 3, core 13,922 | refused by the runner: `checkpoint/references/session-handoff.md` links `RULES_INDEX.md`, which resolves inside the references folder and is absent | correct that link (an error found, not yet checked first-hand); baseline; four inbound anchors to re-point by hand; lint risk on indented openings |

### First cases for skills that are not moved (second wave)

| Skill | With | Without | Reading |
| --- | --- | --- | --- |
| `update-bulk-download-schema` | 2 of 3 runs | 0 of 3, all four assertions | lands |
| `complex-merge` | 3 of 3 | 0 of 3, three assertions | lands |
| `ticket-management` | 2 of 3 | 0 of 3 | lands |
| `comms-channels` | 1 of 3: expected outcome failed twice, every assertion passed | assertion 3 in every run | read the expected outcome |
| `update-upstream-api-spec` | assertion 3 failed in every run | 0 of 3 | assertion 3 reworded; rerun owed |
| `field-notes` | assertion 3 failed in every run | 0 of 3 | revised (a hard-coded line count); rerun owed |
| `cricket` | 3 of 3 | 2 of 3 | does not separate; revised; rerun owed |
| `visual-verification` | 0 of 3: assertion 1 twice, expected outcome three times | 0 of 3, assertions 2 to 4 in every run | read assertion 1 and the expected outcome |
