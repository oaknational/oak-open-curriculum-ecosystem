---
id: skills-within-the-standard
node_type: delivery
name: "Every skill inside the standard's limits, on the template, with evals"
overview: "Each Practice skill over the size limits is brought inside them by moving its text, unreworded, into its own references folder; every skill then gets a first eval suite; build checks hold both. Improving what any skill says is later work."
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
last_updated: 2026-12-04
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
     the four largest skills (mechanism 2), and the pass in `graduate` reruns the evals of a skill it changes. A skill reached by its description also has a trigger suite. A
     skill reached by a directive, a rule or a workflow has one only for the owner's own words
     that ask for it without naming it, as
     `.agent/skills/references/skill-use-evidence.md` says.
2. **Restructure first, by moving text and never rewording it.** The owner, 2026-12-04:
   "Prioritise the restructures and the machinery for evals, the actual interactive
   improvement of the skills can be a later session, currently most have no evals so better
   structure and the machinery of iteration is a huge improvement." A restructure that
   rewords nothing needs no eval to show that nothing was lost: a script can show it. So the
   order of the first ratified text, evals before any restructure, is replaced. Evals for
   the four largest skills still run before and after, because they move the most text and
   the open risk is a session not opening a reference it needs (open question 1).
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
5. For each of the four largest skills, no eval case that passed before the move fails
   after it. `repo-safe`: the two retained results under the skill's `evals/results/`.
6. Every reference is one link from the core, and the core says when to read it.
   `repo-safe`: the script writes the table from the manifest, and the link check passes.
7. Each skill, loaded through its adapter on Claude Code and on Codex, is delivered whole.
   `owner-held`, because it is the behaviour of a running harness: a seat loads each and
   records what arrived, dated, on the last pull request.

## Todos

Pull requests take a long time in this repository, so uniform mechanical work is batched: a
reviewer reads the method once and each instance after it. The owner, 2026-12-04: "strike a
balance between smallness or PR (smaller is good) and number of PRs (fewer is good)". Each
pull request holds one kind of change, declares the intake contract at open, and stays
within two review rounds.

Done: the standard (pull request 1191), and the eval runner's judge for each assertion
(pull request 1193), which lets a failed case name the assertion that failed.

1. **The method, on `pr-lifecycle`.** The move as one commit; the 17 fixes and the lifted
   requirement as a second; its six eval cases and a retained result of each state; the
   script, the manifest, the requirements list and the table of resolved contradictions.
2. **The start-right family becomes one skill, `start-right`.** The owner's ruling,
   2026-12-04, by question card: "One skill, cases in references". He had said the same
   day that `start-right-team` "cannot be restructed or improved in isolation, the other
   start right skills need to be worked in at the same time". The skill has a short core
   (the grounding every session needs) and reference files read by case: the team
   bootstrap, a solo session, a thorough start, and re-grounding after a compaction. The
   names `start-right-team` and `start-right-thorough` are retired, and the shared
   `start-right.md` becomes the skill's own text. Text is moved, not reworded, apart from
   what joining three files requires. Counted on 2026-12-04: 47 live files (rules,
   directives, skills, entry points and tool source) name one of the two skills and are
   updated; the dated records that name them, about 270 files, stay as written.
3. **`graduate` and `commit`.** `graduate`'s steps are one section of 62,000 characters, so
   its manifest works by step.
4. **The ten between the two limits:** `under-the-hood`, `plan`, `coordination-fold`,
   `checkpoint`, `inter-practice-collaboration`, `update-dependencies`,
   `set-up-worktree-lane`, `structured-inquiry`, `semantic-merge` and `proportionality`, in
   one pull request. Measured on 2026-12-04: for six a whole section moves and the core is
   inside the bound. For `checkpoint`, `coordination-fold`, `inter-practice-collaboration`
   and `set-up-worktree-lane` the procedure itself is 11,000 to 13,000 characters, so the
   manifest works by paragraph inside it, and mechanism 3.5 applies if that is not enough.
5. **The size check** fails the build on a breach of either limit.
6. **First evals for the 24 skills with none**, about six to a pull request, by family:
   three or more cases and one retained run with and without the skill. One round of
   revising a suite's cases is allowed. A skill for which no case shows it doing better
   than no skill after that is recorded as such for the owner, and the suite lands as it
   is.
7. **The evals check** fails the build for a skill with no suite or no retained result.

That is ten pull requests more: one each for todos 1 to 5 and 7, and four for todo 6.

The cost, re-made on 2026-12-04 from `pr-lifecycle`:

- **A move** takes minutes once the manifest is written. Writing a manifest by section took
  under an hour for the largest skill; by paragraph it needs a reader of the skill.
- **An eval run of six cases, three times, with and without a large skill** cost 12 US
  dollars. Todo 1 takes two more; todos 2 and 3 take two each for three skills, near 100 in
  all.
- **A first suite for a small skill** is about 0.35 US dollars a case and run, 3 to 5 a
  skill, 100 to 130 for the 24.
- **Seat time:** about 30 hours of work over five sessions, summed by todo (3, 5, 3, 5, 1,
  12 and 1), apart from the time pull requests wait at their merge doors. The estimate is
  re-made after todo 2, the one todo that is not a pure move.

Each run is governed by `fleet-design-review-before-expensive-fleets`.

## Out of scope

- Improving what any skill says: resolving a contradiction, sharpening a requirement,
  shortening a passage. `pr-lifecycle`'s 17 worked-out fixes are the one exception
  (mechanism 3.7). The owner, 2026-12-04, placed this after the restructures and the eval
  machinery.
- Moving history out of a skill to a decision record or a pattern file. It moves to a
  reference inside the skill.
- Setting each body on the template's component names where that needs more than moving a
  section; `validate-skill-form` holds what it holds today.
- Moving `metacognition`'s method from the directive into the skill. The skill is inside
  both limits; the move is improvement.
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
3. **`metacognition` as a skill that holds its method.** Position: later work, out of this node's scope since 2026-12-04. The directive is
   read by other entry points too, so the method's one home is decided there, and that is the
   owner's to confirm.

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
