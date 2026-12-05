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
