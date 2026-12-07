---
id: skills-within-the-standard
node_type: delivery
name: "Every skill inside the standard's limits, on the template, with evals"
overview: "Each Practice skill over the size limits is brought inside them by moving its text, unreworded, into its own references folder; every skill has at least one eval case with a retained run; build checks hold both. Improving what any skill says is later work."
status: ratified
ratified_by: "Jim Cresswell"
ratified_date: 2026-12-04
ratified_where: >-
  In session with the seat that wrote the node (Jackal seeks Dreamscape,
  3c800c), 2026-12-04, after reading it on main: "good, the plan is
  ratified". The bound on a body was his the same day, by question card.
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: skills-estate-organisation
    kind: blocking
  - plan: rules-and-skills-system-design
    kind: beneficial
last_updated: 2026-12-06
---

# Every skill inside the standard's limits, on the template, with evals

The owner, 2026-12-04, in session: "Please create an additional plan to reduce the size of all
of or skills to be inside the new limits, but restructuring them with the internal folders and
the shared resources as necessary. All of our skills MUST have evals and meet our standards,
and they must use our templates". The same day, on platforms: "We should reduce the target
platforms to cover Claude and Codex, and in both cases we should use the full text not
pointers."

This node replaces the sketch `skill-standard-remaining-checks` (2026-11-30, never ratified,
now archived). That sketch planned the 500-line limit alone and put evals out of scope; the
owner's word above widens both. Its method for splitting one file, its constraints and its
first-principles check are carried here.

Two other nodes hold parts of this. `skills-estate-organisation` holds the owner's word of
2026-08-17 that every Practice skill has evals (its workstream 8) and the adapters that carry a
skill's body; this node is where that evals work is now sequenced. `rules-and-skills-system-design`
holds the design's budget for a body, B6. The first is a blocking dependency: criterion 7 needs
the adapters that carry the body, which that node builds. The second is beneficial, and without
it this node's minimum shape is the same work against the bound the owner set here.

## Goal

A session that loads any Practice skill, on Claude Code or Codex, receives a core it can hold
whole, before and after a compaction, and is sent to each part of the detail at the step that
needs it. Every skill follows the canonical template, has evals that have been run, and the
build refuses a skill that leaves any of the three.

## The problem

- **The limits.** The Agent Skills specification
  (<https://agentskills.io/specification>), which both platforms follow: "Keep your main
  `SKILL.md` under 500 lines", instructions "< 5000 tokens recommended", detail in
  `references/`, and "Keep file references one level deep". Claude Code, after a compaction,
  re-attaches each invoked skill and keeps its first 5,000 tokens, with 25,000 shared across
  all of them (its skills page, read 2026-12-04; that passage reached the seat as a summary,
  and the implementer reads it first-hand at pickup).
- **A tighter budget is already accepted.** The design's B6 sets one body at 5,000
  characters, for the projection in which the adapter carries the body. The owner accepted the
  budgets on 2026-11-13. B6 took 5,000 tokens as about 10,000 characters and halved it. The
  owner set it aside for this work on 2026-12-04 (mechanism 1).
- **The limits now bind.** Adapters on both platforms are to carry each skill's full text
  (`skills-estate-organisation`, amendment of 2026-12-03, fourth piece). From then the
  canonical's size is what a session is handed, and what survives a compaction is its head.
  The design node holds changes to adapters for a spike that starts at the owner's word; his
  word of 2026-12-04 above is taken as that word for the adapters, and the design's other
  parts stay where they are.
- **The estate, measured 2026-12-04, 31 skills.** Body sizes are in characters, frontmatter
  left out.

  | Measure | Outside it |
  | --- | --- |
  | Under 500 lines | 4: `pr-lifecycle` 2,267, `start-right-team` 1,189, `commit` 1,090, `graduate` 1,065 |
  | A body of at most 14,000 characters (5,000 tokens at the counted 2.85 to a token) | 14: the nine below and `update-dependencies` 19, `set-up-worktree-lane` 17, `structured-inquiry` 15, `semantic-merge` 15, `proportionality` 14 |
  | A body of at most 20,000 characters (5,000 tokens at four to a token, the estimate before the count) | 9: those four (158, 68, 62 and 90 thousand) and `under-the-hood` 26, `plan` 26, `coordination-fold` 24, `checkpoint` 22, `inter-practice-collaboration` 21 |
  | A body of at most 10,000 characters (5,000 tokens at two to a token) | 19 |
  | A body of at most 5,000 characters (B6) | 24. The seven inside it: `metacognition`, `start-right-thorough`, `complex-merge`, `visual-verification`, `gates`, `update-upstream-api-spec`, `update-bulk-download-schema` |
  | A reference every use must read in full | 1: the shared `start-right.md`, 660 lines, read whole by both start-right skills |
  | Evals | 25 have none. Six have them: `plan`, `under-the-hood`, `user-value`, `structured-inquiry`, `specification`, and `checkpoint`, whose suite has one case |
  | The template's components | None has `## Done When`; 3 have `## Related`; 3 do not open with `## Applicability` (`metacognition`, `structured-inquiry`, `under-the-hood`) |
  | A method that lives outside the skill | `metacognition`, 32 lines, points at a directive |

- **Who it costs.** A session following a long skill acts on a prefix nobody chose: one read
  returns at most 2,000 lines, and after a compaction only the head of the skill is put back.
  And the owner, who corrects what the unread part would have said.
- **A check cannot land first.** A new gate that arrives with an allowlist is refused
  (`never-disable-checks`, PDR-126), so each check is the last step of content work.

## User groups and value

- **A session following a skill** holds a chosen core, whole, and finds each detail named at
  the step that needs it.
- **A session writing or changing a skill** is told by the build when a file leaves a limit,
  the template or its evals.
- **The owner** gets skills whose value is measured: each has a with-and-without result, and
  each restructure is shown by a script to have kept every line. Claim boundary: size and form are measured;
  better work from a shorter core is what the evals and the use log are there to show, and
  is not assumed.

## Mechanism

1. **The standard is written down once**, in `.agent/skills/skill-canonical-template.md`: the
   two limits, what counts towards them, and what "has evals" means. The rule
   `skill-naming-and-description-quality` points there.
   - **Lines:** `SKILL-CANONICAL.md` has fewer than 500 lines, frontmatter included.
   - **Body:** at most 14,000 characters, the owner's ruling. His first choice, 20,000, is
     superseded: he chose it on 2026-12-04, by question card, over 10,000 and over B6's 5,000, as 5,000 tokens at about four characters a token
     with the number corrected once from a real count. Characters are counted because a check
     must be deterministic. The count was made the same day: the nine largest bodies ran
     at 2.85 characters a token on average (2.71 to 2.94), so 5,000 tokens is 14,000
     characters. Fourteen bodies are over it, where nine were over 20,000: the five more are
     `update-dependencies`, `set-up-worktree-lane`, `structured-inquiry`, `semantic-merge`
     and `proportionality`. They join the group of ten in todo 4. The owner confirmed 14,000 the same
     day, by question card, over keeping 20,000 and over 13,500 (the lowest counted ratio).
     The vendor's pages say Claude Code keeps the first 5,000 tokens of a skill after a
     compaction and do not say how it counts them.
   - **What counts:** a reference that a skill tells every use to read in full is part of the
     core and counts towards both limits.
   - **Has evals,** as this node's position (open question 2): a behaviour suite with at least
     one case in which the skill does better than no skill, and a retained result of it. The
     build checks that the suite and a result exist. It does not check that the result is of
     the present text: that would make every wording fix wait on a paid run, about 2.40 US
     dollars a skill. A result of the present text is required before and after the move of
     each moved skill (mechanism 2), and the pass in `graduate` reruns the evals of a skill it changes. A skill reached by its description also has a trigger suite. A
     skill reached by a directive, a rule or a workflow has one only for the owner's own words
     that ask for it without naming it, as
     `.agent/skills/references/skill-use-evidence.md` says.
2. **Restructure by moving text and never rewording it, with a run before and after.** The
   owner, 2026-12-04: "Prioritise the restructures and the machinery for evals, the actual
   interactive improvement of the skills can be a later session, currently most have no evals
   so better structure and the machinery of iteration is a huge improvement." This node then
   said that a restructure which rewords nothing needs no eval, because a script shows that
   nothing was lost. The first restructure showed that to be false: on `pr-lifecycle` every
   line was kept and the score still fell from 13 to 8 of 18 runs, because a session opens
   the reference for the point it is at and a requirement had landed in another file. So
   each moved skill has one eval case aimed at text that moves, run three times with and
   without the skill on the one-file text, and three times with the skill after the move.
   Each retained run records the text it ran against. This is the standard's own rule ("a
   result of the present text is required before and after a restructure") applied to every
   moved skill, where this node had applied it to the four largest.
3. **The method for one skill**, proved on `pr-lifecycle` on 2026-12-04.
   1. A manifest names, for each block of the canonical file, where it goes: the core, or a
      named file in the skill's own `references/`. A block is a section, a subsection or a
      run of whole paragraphs.
   2. A script applies the manifest. Each block is copied line for line; only link targets
      change, to stay valid from the new directory. The script then checks that every line
      of the old file is in the core or a reference, and prints the core's size. The script
      and the first manifest are in
      `.agent/research/agentic-engineering/skills-within-the-standard-2026-12/`.
   3. The only new text is a table in the core that names each reference and when to read
      it, and a heading on each reference that names the skill and that same moment.
   4. The core keeps what applies at every use. History, worked instances and the detail of
      one phase or one situation go to references. History is moved, not rehomed to a
      decision record: that needs judgement about each passage, and is later work.
   5. Where what applies at every use is itself over the bound, the skill is not reworded to
      fit. It is listed for the owner with its measured size.
   6. On `pr-lifecycle` this gave a core of 192 lines and 12,560 characters with nine
      references, 2,200 of 2,200 lines kept, 31 new lines, and no broken link.
   7. **`pr-lifecycle` alone also takes its worked-out fixes.** The owner, 2026-12-04:
      "please keep those improvements". The 17 contradictions already resolved against the
      tool's code, the owning record or the text are applied as a second commit after the
      move, and the requirement to tell the owner at the merge moves into the core, since
      the evals showed it missed at every run. No other skill's text is changed.
4. **The checks land last**, in `validate-skill-form`, in the pull request that brings the
   last skill inside: the two limits, the evals, and the template's components for the
   skill's layout.
5. **The estimate is re-made after the first skill**, from its rate. If the method does not
   hold there, the node returns to the owner before the second.

## Acceptance criteria (each with a proof)

1. No `SKILL-CANONICAL.md` has 500 lines or more, or a body over the bound, and the build
   refuses one that has. `repo-safe`: unit tests of the validator at each edge, and
   `pnpm repo-validators:check` over the estate.
2. Every skill has a suite and a retained result as mechanism 1 defines them, and the build
   refuses a skill without. `repo-safe`: the validator's test, and the estate check.
3. Every skill's body holds its layout's components in order, and the build refuses one that
   does not. `repo-safe`: the validator's test, and the estate check.
4. For each restructured skill, every line of the canonical file before the change is in
   the core or a named reference after it, apart from link targets. `repo-safe`: the
   script's conservation check, its output in the pull request.
5. For each moved skill, its aimed eval case does not lose two or more of three runs
   after the move. `repo-safe`: the two retained results under the skill's `evals/results/`.
6. Every reference is one link from the core, and the core says when to read it.
   `repo-safe`: the script writes the table from the manifest, and the link check passes.
7. Each skill, loaded through its adapter on Claude Code and on Codex, is delivered whole.
   `owner-held`, because it is the behaviour of a running harness: a seat loads each and
   records what arrived, dated, on the last pull request.

## Todos

The owner, 2026-12-05, in session: "plan to bring all skills inside the limits, and add at
least one eval case to each skill ... I think we can do it in fewer PRs". On 2026-12-04:
"strike a balance between smallness or PR (smaller is good) and number of PRs (fewer is
good)". The ten pull requests this section held are two. The figure of three or more cases
a skill was this node's and is gone; the standard's "at least one case" stands.

Amended 2026-12-06 at the owner's word: "For under the hood take the generator route so that
we can apply a single, consistent standard to all skills". `under-the-hood` leaves todo 1 and
has its own pull request between todos 1 and 2: the generator in
`agent-tools/src/under-the-hood-content-generate/` reads the skill's reference files, the
served digest stays the same bytes, and the skill is moved by the script in the same change.
It is its own pull request because the move cannot pass the content check without the
generator change, and that change is tool code written test-first. The two pull requests are
three.

Done: the standard (pull request 1191); the eval runner's judge for each assertion (pull
request 1193); the method on `pr-lifecycle`, with its 17 fixes, six cases and retained runs
(pull request 1195); todo 1 below without `under-the-hood`, eleven skills and a first case
for 21 (pull request 1196, merged 2026-12-06); the generator that reads reference files, with
`under-the-hood` moved and its served text the same bytes (pull request 1197, merged
2026-12-06). Measured at the second merge, 30 of 31 skill cores
are inside both limits; by this node's "what counts" clause, a reference every use reads, five of
the eleven moved skills are still over (`commit`, `coordination-fold`, `update-dependencies`,
`plan`, `graduate`). What 1196 leaves for later work is in its description and in
`manifest-reviews.md` in the research folder: `proportionality`'s move has no aimed
assertion, `user-value`'s cases do not separate the arms, and many first cases carry an
assertion both arms pass.
The third pull request, 1198, merged on 2026-12-06 after the owner read the diff and approved
it: `start-right` joined, `metacognition` holding its directive's text, and the size and evals
checks in `validate-skill-form`. Every canonical file is inside both limits as the build counts
them, and the build refuses one that is not. All three pull requests of this node are merged.

Read on 2026-12-07 at the lane's close-out: `validate-skill-form` passes over 30 skills, each
with an evals folder holding at least one case; the largest body is 13,994 characters against
the bound of 14,000, and five bodies are within 60 characters of it. The `start-right` eval
was rerun after the review cures: two of three runs pass every assertion, and one fails
assertion 3 (naming `.agent/directives/principles.md` among the files read) and the
expected-outcome grader, each by two judge votes to one. The earlier retained result failed
assertion 3 in one run of three as well. Criteria 1 and 2 were read on this date. Criteria 3
to 6 stand as the merged pull requests recorded them, with what 1196 left named above:
`proportionality`'s move has no aimed assertion and `user-value`'s cases do not separate the
arms, which bears on criterion 5. Criterion 7 is proven on Claude Code and not observed on
Codex. This node is not complete by its own proof contract and stays live.

Counted on 2026-12-05: 31 skills. Fourteen need work: twelve are moved by the script, and
two are structured by hand. Seven have a suite and 24 have none.

1. **Twelve skills inside the limits, and a first case for 21** (one pull request).
   - The split script takes a subsection or a run of whole paragraphs as a block, and the
     skill's name and routing sentence from the manifest. It reproduces `pr-lifecycle`'s
     committed split byte for byte.
   - The twelve: `graduate`, `commit`, `under-the-hood`, `plan`, `coordination-fold`,
     `checkpoint`, `inter-practice-collaboration`, `update-dependencies`,
     `set-up-worktree-lane`, `structured-inquiry`, `semantic-merge` and `proportionality`.
     One of them goes end to end first, as a trial, before the others are started.
   - A first case for 21 of the 24 skills with none: eight of the twelve, and thirteen
     small ones, each run three times with and without the skill.
   - One behaviour run for `user-value`, which holds only trigger results.
   - A builder writes a manifest and a case and never applies a move; the seat reads every
     manifest, runs the baselines, applies the moves and runs again.
2. **The two skills structured by hand, and the two build checks** (one pull request).
   - **`start-right`** replaces `start-right-team`, `start-right-thorough` and the shared
     `start-right.md`. The owner's ruling, 2026-12-04, by question card: "One skill, cases
     in references"; and the same day, `start-right-team` "cannot be restructed or improved
     in isolation, the other start right skills need to be worked in at the same time". The
     core is the grounding every session needs; references are read by case: the team
     bootstrap, a solo session, a thorough start, re-grounding after a compaction. Text is
     moved, not reworded, apart from what joining three files requires. Counted on
     2026-12-05, the rename reaches 17 Practice Core files, `.claude/settings.json` and 11
     tool source files, each of which is the owner's to approve on the diff.
   - **`metacognition` holds its own method.** The owner, 2026-12-05: "We have already
     decided that we are going to move the directive part of metacognition into the skill as
     a resource ... it requires careful structuring because it is not a list of
     instructions, it is a journey that must be experienced". The directive's text moves
     whole and in its order; the script is not used. Measured the same day: the skill's body
     is 1,332 characters and the directive's 12,601, so 13,933 of 14,000 together. The owner
     sees the structure before it lands.
   - **The size check and the evals check** fail the build, with unit tests.
   - **A dated observation of each skill** delivered whole on each platform (criterion 7).

The stops:

- A moved skill that loses two or more of three runs on its aimed case after the move has
  its routing row fixed once and is run again. If it is still down it leaves the pull
  request and is reported to the owner.
- A skill that cannot get inside by moving text is reported with its measured size
  (mechanism 3.5). The known candidate is `start-right`: the team skill without its
  bootstrap and closeout sections is 12,700 characters, and the shared grounding, read in
  full at every start, is 35,000.
- A case that the skill does not win gets one revision, then lands with the finding stated.

The cost, estimated on 2026-12-05 and re-made from the trial: 60 to 90 US dollars of eval
runs for the first pull request and about 10 for the second, each run under its own cost
ceiling; eight builders and three reviewers, 1.5 to 2.2 million tokens. Each run and each
fan-out is governed by `fleet-design-review-before-expensive-fleets`.

A run's traces are not committed from 2026-12-05: they are about 110 KB a run against 5 KB
for its answer, and the answers, the grades and the run's record are what a later reader
regrades from. Traces committed before that date stay.

## Errors are fixed as found

The owner, 2026-12-05: "improvements should be kept until the improvement session, errors and
bugs should be fixed as found". A move rewords nothing, and that stands for improvement. A
contradiction inside a skill, a statement that is false, or a pointer the move makes false is
an error: it is corrected in this work, in a commit of its own beside the move, so the move's
line-for-line check still reads.

## Out of scope

- Improving what any skill says: resolving a contradiction, sharpening a requirement,
  shortening a passage. `pr-lifecycle`'s 17 worked-out fixes are the one exception
  (mechanism 3.7). The owner, 2026-12-04, placed this after the restructures and the eval
  machinery.
- Moving history out of a skill to a decision record or a pattern file. It moves to a
  reference inside the skill.
- Setting each body on the template's component names where that needs more than moving a
  section; `validate-skill-form` holds what it holds today.
- A trigger suite for a skill that has none.
- Splitting a reference that is itself large, such as `pr-lifecycle`'s state machine at
  55,000 characters.
- Removing the Cursor and Gemini files, which the owner has approved and which is its own
  pull request.
- The adapters that carry the body, and the PDR-009 change: `skills-estate-organisation`.
- Shortening any description; the description check holds its two bounds already.
- Minting a skill, or splitting one summons into several.
- Skills installed from their vendors (`skill-classes-and-validation-jurisdiction`).
- A size limit on a reference that is opened at one step.

## Open questions

Each has the position this node takes. The owner ratified the node with these positions
standing, so each is the working answer until evidence or his word changes it.

1. **Does a session open a reference?** Earlier trials found a pointer mostly not opened, and
   the use log found a skill's own text often not opened. Position: a named reference at its
   step is what the standard says and is better than an unread tail. The use log records that
   a skill's files were read and not which file, so it cannot yet answer this; naming the file
   is a change to that tool, taken with todo 1 if the first split needs it.
2. **What does "has evals" assert?** The owner's word is "All of our skills MUST have evals",
   so in this estate every skill is eval-shaped. How many cases, and which skills take a
   trigger suite, are this node's numbers and not his: mechanism 1 states them as a position.
3. **`metacognition` as a skill that holds its method.** Decided by the owner, 2026-12-05:
   the directive's text moves into the skill as a resource (todo 2).

## First-principles check

- **Shape.** Each check's test proves what the validator returns at an edge. No test asserts
  what a platform's loader returns; criterion 7 observes that once.
- **Landing path.** The checks sit in `agent-tools/src/validators/skill-form/` with their
  unit tests beside them; `validate-skill-form` already runs in `pnpm repo-validators:check`.
  Adapters are rendered by `pnpm skills:generate`. Evals run through
  `agent-tools skill-evals`.
- **Vendor literals.** The specification's limits were read on 2026-12-04 by a reader the
  seat commissioned, which quoted them. The Claude Code figures for what a compaction keeps
  reached the seat as a summary of a long page, and agree with the design's own reading of
  2026-11-12. The implementer reads each again at pickup.
- **Optionality.** One observable for each criterion. What cannot be observed is stated:
  whether a session follows a shorter core better.
- **Record consumer.** The requirement list, the table of passages and the two eval results
  are records in a pull request. Their reader is the reviewer deciding whether anything was
  lost.
- **Rules tier.** `never-disable-checks` and PDR-126; `knowledge-preservation-over-fitness-warnings`;
  `validate-full-target-estate`; `fleet-design-review-before-expensive-fleets`.
