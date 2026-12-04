---
id: skills-within-the-standard
node_type: delivery
name: "Every skill inside the standard's limits, on the template, with evals"
overview: "Each of the 31 Practice skills gets evals first, is then brought inside the size limits by moving detail into its own references folder or a shared reference, and is set on the canonical template; a build check then holds all three."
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
  each restructure has a before and an after. Claim boundary: size and form are measured;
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
     must be deterministic. Todo 1 made the count the same day: the nine largest bodies ran
     at 2.85 characters a token on average (2.71 to 2.94), so 5,000 tokens is 14,000
     characters. Fourteen bodies are over it, where nine were over 20,000: the five more are
     `update-dependencies`, `set-up-worktree-lane`, `structured-inquiry`, `semantic-merge`
     and `proportionality`. They join todo 6's group. The owner confirmed 14,000 the same
     day, by question card, over keeping 20,000 and over 13,500 (the lowest counted ratio).
     The vendor's pages say Claude Code keeps the first 5,000 tokens of a skill after a
     compaction and do not say how it counts them.
   - **What counts:** a reference that a skill tells every use to read in full is part of the
     core and counts towards both limits.
   - **Has evals,** as this node's position (open question 2): a behaviour suite with at least
     one case in which the skill does better than no skill, and a retained result of it. The
     build checks that the suite and a result exist. It does not check that the result is of
     the present text: that would make every wording fix wait on a paid run, about 2.40 US
     dollars a skill. A result of the present text is required before and after a restructure
     (mechanism 3), and the pass in `graduate` reruns the evals of a skill it changes. A skill reached by its description also has a trigger suite. A
     skill reached by a directive, a rule or a workflow has one only for the owner's own words
     that ask for it without naming it, as
     `.agent/skills/references/skill-use-evidence.md` says.
2. **Evals come before any restructure.** For a skill with none, its first suites are written
   from its recorded use where it has any (`skill-use report`, and the field notes'
   `skill:` lines), and run. That result is the baseline. A baseline in which the skill does no
   better than no skill proves nothing about a split: `checkpoint`'s one case passed three of
   three with the skill and three of three without. So before a restructure the suite holds at
   least one case the skill wins, and at least one aimed at a requirement that is to move to a
   reference. This answers the question the earlier sketch left open, of what proves a split
   skill still works.
3. **The method for one skill**, proved on `pr-lifecycle` first.
   1. List the skill's requirements before any change: each thing a session does or must not
      do.
   2. History leaves the file: a dated incident, a ruling, how a requirement arrived. Each
      passage goes to the decision record that owns its requirement, or to a pattern file on
      its subject. A passage its home already holds is removed.
   3. Split by responsibility. The core keeps the order of the work, every gate and every
      requirement that applies at every use. Detail of one responsibility goes to a file in
      the skill's own `references/`, named at the step that needs it. Detail two or more
      skills need goes to one shared file under `.agent/skills/references/`. Tools go to
      `scripts/`, and templates the output uses to `assets/`. Every reference is one link
      from the core.
   4. Set the body on the template: the components of its layout, in order, by their exact
      names.
   5. Find each listed requirement in the core or a named reference, in the same words where
      it can be. The list is in the pull request.
   6. Run the evals again and put both results in the pull request. A case that passed before
      and fails after stops the pull request.
   7. No requirement is added, changed or dropped, the skill is still one summons, and
      nothing is compressed to fit. A requirement the sort finds dead or contradicted, or a
      skill that cannot be brought inside the limits as one skill, goes to the owner.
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
4. For each restructured skill, every requirement listed before the change is in the core or
   a named reference. `owner-held`, because a read is not a test: a reader who wrote none of
   it checks the list against both versions and records the result on the pull request.
5. For each restructured skill, no eval case that passed before fails after, the baseline
   holds a case the skill wins, and a case aimed at a moved requirement passes after.
   `repo-safe`: the two retained results under the skill's `evals/results/`.
6. No passage removed as history is lost. `owner-held`: the pull request's table of passages
   and homes, read by the documentation reviewer and recorded there.
7. Each skill, loaded through its adapter on Claude Code and on Codex, is delivered whole.
   `owner-held`, because it is the behaviour of a running harness: a seat loads each and
   records what arrived, dated, on the last pull request.

## Todos

Each is one pull request unless it says otherwise, carries prose, declares the intake contract
at open, and stays within two review rounds.

1. **The standard (done 2026-12-04).** The limits, what counts and what "has evals" means, in the template; the
   rule's pointer; the token count that fixes the body bound, with the design's B6 row trued
   to it; and `validation-strategy.md` trued, where it says a capability that is not eval-shaped takes no forced evals.
2. **`pr-lifecycle`.** Evals first, then the method. It may take two pull requests. The
   estimate for the rest is re-made after it.
3. **`graduate`.**
4. **`commit`.**
5. **`start-right-team`, `start-right-thorough` and the shared `start-right.md`**, together,
   since the shared file is their core.
6. **The ten between the two limits:** `under-the-hood`, `plan`, `coordination-fold`,
   `checkpoint`, `inter-practice-collaboration`, `update-dependencies`,
   `set-up-worktree-lane`, `structured-inquiry`, `semantic-merge` and `proportionality`. One
   pull request each; four already have evals.
7. **`metacognition`.** Its method moves from the directive into the skill, the directive
   keeping a pointer, so that loading the skill delivers the method.
8. **The other 15 skills**, by concern, three or four to a pull request: the template's
   components for each, first evals for the 13 without, and the evals of `user-value`
   and `specification` brought to mechanism 1's definition.
9. **The checks**, riding the pull request of the last skill.

Todos 2 to 7 cover the 16 skills outside the limits or with their method elsewhere.

The cost, counted before work starts and recounted at the 14,000 bound: about twenty-five
pull requests, and several sessions. Eval runs, from this estate's own figures (a ten-case trigger suite 1.34 US
dollars, one behaviour case with and without the skill 0.34): about 2.40 a skill for a first
run, and the same again for each skill restructured, near 115 US dollars in all (31 first runs and 16 restructures), before the rate for a large body is measured on `pr-lifecycle`. Later edits
cost a rerun only when a pass or a restructure changes what a skill does. Each run is governed
by `fleet-design-review-before-expensive-fleets`.

## Out of scope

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
   is a change to that tool, taken in todo 2 if the first split needs it.
2. **What does "has evals" assert?** The owner's word is "All of our skills MUST have evals",
   so in this estate every skill is eval-shaped. How many cases, and which skills take a
   trigger suite, are this node's numbers and not his: mechanism 1 states them as a position.
3. **`metacognition` as a skill that holds its method.** Position: todo 7. The directive is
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
