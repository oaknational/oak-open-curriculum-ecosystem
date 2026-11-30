---
id: skill-standard-remaining-checks
node_type: delivery
name: "The three checks the skill standard lacks: file length built here, the other two placed"
overview: "The six skill files of 500 lines or more are brought under that by splitting each into an operational core and named references, a build check then holds the limit, and for the checks on evals and on the design's budgets the node writes down what each waits on and who holds it."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: rules-and-skills-system-design
    kind: beneficial
last_updated: 2026-11-30
---

# The three checks the skill standard lacks

The owner, 2026-11-30, to the seat that wrote this node: "plan 11, identify open questions,
the plan must be cogent and self-consistent, but we do not need to resolve all questions yet,
a cohesive plan is enough". Item 11 of that seat's list was three checks not built: a skill
body's length, the two budgets of the rules and skills design, and whether a skill has evals.
This node is a sketch. It governs no work until the owner ratifies it.

## Goal

A seat that invokes a Practice skill reads the whole of its operational core in one read,
and is sent to each part of the detail at the step that needs it. No skill file has 500
lines or more, and the build refuses one that has. For each of the other two checks, what it
waits on and who holds that is written down, and what nobody holds is named.

## The problem

- **The gap.** The owner, 2026-11-28, asked for "deterministic checks for those best
  practices where appropriate, for instance description presence and length, body length,
  eval presence for skills". The validator `validate-skill-form` checks that a description is
  present and within the specification's 1,024 characters, and the form of an `evals` entry.
  Nothing checks a file's length, the design's budgets (B4, 256 characters for a
  description; B6, 5,000 for a body) or that a skill has evals.
- **The estate fails each.** Measured on `main` on 2026-11-30, of 79 skills: six files have
  500 lines or more (`pr-lifecycle` 2,266, `start-right-team` 1,121, `commit` 1,087,
  `consolidate-docs` 1,035, `session-handoff` 873, `cross-fork-integration` 530); 58
  descriptions are over 256 characters and 52 bodies over 5,000; 63 have no evals.
- **A check cannot land first.** `never-disable-checks`: a new gate that arrives with an
  allowlist or a grandfather inventory violates PDR-126, gates land strict, in one landing.
  So each check is the last step of content work.
- **Who it costs.** A seat that follows a long skill. One read of a file on Claude Code
  returns at most 2,000 lines and 25,000 tokens by default. A default read of
  `consolidate-docs` returned lines 1 to 734 of 1,036, and `pr-lifecycle` is past both
  limits. So the seat acts on a prefix that nobody chose, and nothing tells it the rest
  exists. And the owner, who corrects what the unread part would have said.
- **The mechanism, as a hypothesis.** A core short enough to be read whole is read whole,
  and a reference named at its step is opened at that step. Neither is proven here. The
  design's trials found a pointer mostly not opened.
- **The constraints.**
  - A skill states current requirements, "not the evolution that arrived at them" (the
    owner's ruling, 2026-11-12).
  - `author-skills` §Size: "A skill heading past that is split by responsibility into
    `references/`. It is never compressed to fit."
  - "every current lever behaviour — skill summons, always-applied rule loading … — is
    preserved, or its change is owner-ruled" (the owner's word of 2026-08-02, in
    `skills-estate-organisation`).
  - Knowledge is kept: text that leaves a file goes to a named home.
  - The design's budgets belong to `rules-and-skills-system-design`, whose spike starts
    only at the owner's word: "The spike will not happen until I say so … and any related
    change of documentation is part of that spike" (2026-11-13).
  - Practice skills only (`skill-classes-and-validation-jurisdiction`).

## User groups and value

- **A seat following one of the six skills** reads a core that was chosen, whole, and finds
  each part of the detail named where it is needed.
- **A seat that writes or changes a skill** is told by the build when a file reaches the
  limit, in place of a sentence that says "roughly".
- **The owner** can see, for each of the three checks, what it waits on. Claim boundary:
  fewer characters read is measured; fewer corrections is hypothesised.

## Where each of the three checks stands

| Check | The content it waits on | Who holds that | In this node |
| --- | --- | --- | --- |
| File length | Six files brought under 500 lines | This node | Todos 2 to 8 |
| A skill has evals | Evals written for 63 skills | `skills-estate-organisation`, workstream 8, by the owner's word of 2026-08-17: "getting to the point where all Practice skills have evals". Its thread is paused | Todo 1 adds a dated note to workstream 8: it closes with the check, and what the check asserts |
| The design's budgets B4 and B6 | The listing budget B5 binds first: 10,000 characters hold about 31 descriptions at 256. Sorting content into the model is the design's part 6, not written | Their design: `rules-and-skills-system-design`, todo 4, after the spike. Building them: no plan, and that node says it authorises none | Nothing. Open question 10 |

Without the design's part 5, this node ships the 500-line limit alone. That is its minimum
shape, and the one it plans.

## Mechanism

1. **The evals check gets its home** (todo 1), as a dated note in the ratified node that
   holds its content, quoting the owner's word when he ratifies this node. In the design
   node, one clause of the dated note of 2026-11-30 is trued: it says no plan holds the
   evals check.
2. **The method for one file**, proved on `pr-lifecycle` first.
   1. Before any change, the requirements of the file are listed: each thing a seat does or
      must not do.
   2. History leaves the file: a dated incident, a ruling, how a requirement arrived. Each
      passage goes to the decision record that owns its requirement, or to a pattern file on
      its subject where none does. A passage its home already holds is removed.
   3. The file is split by responsibility into `references/`, as `author-skills` says. The
      core keeps the order of the work, every gate, and every requirement that applies at
      every use. A reference holds the detail of one responsibility, and the core names it
      at the step that needs it.
   4. After the change, each listed requirement is found in the core or in a named
      reference, in the same words where it can be. The list is in the pull request.
   5. No requirement is added, changed or dropped, the skill is still one summons, and
      nothing is compressed to fit. A requirement the sort finds dead or contradicted, or a
      file that cannot be brought under the limit as one skill, goes to the owner.
3. **The limit is under 500 lines of `SKILL-CANONICAL.md`**, frontmatter included: 499
   passes and 500 fails. It is the specification's recommendation and the vendor's advice,
   and `author-skills` states it as "roughly 500". The check is added to
   `validate-skill-form` in the pull request that brings the last file under, and
   `author-skills` §Size and its list of checks change there.
4. **The estimate is re-made after the first skill**, from its rate. If the method does not
   hold there, the node returns to the owner before the second.

## Acceptance criteria (each with a proof)

1. No `SKILL-CANONICAL.md` has 500 lines or more, and the build refuses one that has.
   `repo-safe`: a unit test of the validator with a file of 499 lines and one of 500, the
   limit written as a literal, and `pnpm repo-validators:check` over the estate.
2. For each of the six, every requirement listed before the change is in the core or in a
   named reference. `owner-held`, because a read is not a test: the seat that opens the pull
   request commissions a reader who wrote none of it, who checks the list against both
   versions and records the result on that pull request.
3. No passage removed as history is lost. `owner-held`: the pull request's table of
   passages and homes, read by the documentation reviewer and recorded there.
4. Each of the six, read through its adapter on Claude Code, is returned whole by one
   default read. `owner-held`, because it is the behaviour of a running harness: a seat
   reads each and records the lines returned, dated, on the last pull request.
5. Workstream 8 carries the dated note on the evals check. `owner-held`: the documentation
   reviewer's read, recorded on the pull request of todo 1, and the note quotes the word
   that ratified this node.

## Todos

Each carries prose, declares the intake contract at open, and stays within the default
budget of two review rounds.

1. **The evals check's home.** The two dated notes. One pull request.
2. **`pr-lifecycle`**: 2,266 lines, 1,767 to leave. The method is proved here. It may take
   two pull requests. The estimate for the rest is re-made after it.
3. **`consolidate-docs`**: 1,035 lines, 536 to leave.
4. **`start-right-team`**: 1,121 lines, 622 to leave.
5. **`commit`**: 1,087 lines, 588 to leave.
6. **`session-handoff`**: 873 lines, 374 to leave.
7. **`cross-fork-integration`**: 530 lines, 31 to leave.
8. **The check**, with `author-skills`. It rides the pull request of the last file.

The first two are first because a default read does not return them whole. The cost,
counted before work starts: seven or eight pull requests, and 3,918 lines to leave six
files, which is 43 to 78 percent of each of the five longest. Lines that carry a date are
2.5 to 9 percent of each file, so the split carries the cut and history does not. That is
several sessions. No hours are claimed until the first skill gives a rate.

## Out of scope

- Writing evals for any skill, and resuming that thread.
- The design's budgets B4, B5 and B6, their checks, the spike, and sorting content into the
  design's model.
- Shortening any description.
- The 46 bodies over 5,000 characters in files under 500 lines.
- Minting a skill, or splitting one summons into several.
- Skills installed from their vendors.
- A limit on a file under `references/`, and any check on what a file says.

## Open questions

Each has the position this node takes, so the plan is consistent as it stands. The owner can
change any when he ratifies.

1. **The full shape or the smaller one?** The smaller: history out of all six, and a split
   of only the two a default read does not return whole. It cures the present defect in two
   or three pull requests. Under PDR-126 no length check lands in it, because four files
   stay at 500 lines or more. Position: the full shape, because the owner asked for the
   check.
2. **Are the six cut once or twice?** The design sets no budget in lines and calls 500 the
   vendor's advice. The owner accepted B6, 5,000 characters, on 2026-11-13, for a projection
   in which the adapter carries the body. It comes into force when that projection is
   built, and it is about a tenth of 500 lines. Position: under 500 lines now, as the
   standard in force. The cost is a second cut.
3. **Can the cut be made as one skill?** Up to 78 percent of a file has to move to
   references while every requirement that applies at every use stays in the core. Not
   known until `pr-lifecycle` is sorted. Position: mechanism 4.
4. **Does a seat open a reference?** The design's trials found a pointer mostly not opened.
   Position: the split is what the standard says, and a named reference is better than an
   unread tail. Nothing here measures it.
5. **Where does history go when no decision record owns the requirement?** Position: a
   pattern file on its subject. The design's part 6 would own this and is not written.
6. **What proves a split skill still works?** None of the six has evals. The requirement
   list proves presence, not effect. The alternative is evals for each of the six first,
   which makes them the first six of workstream 8 and costs model runs. Position: the list,
   because that thread is paused at the owner's word.
7. **What does the evals check assert?** Position, for the note in workstream 8: an
   `evals/evals.json` that the runner's reader accepts, with at least one case, and no
   retained result. Open: whether "have evals" means written or run.
8. **Does every skill take evals?** `validation-strategy.md` §What is not eval-shaped and
   `principles.md` say a capability that is not eval-shaped takes no forced evals, and
   PDR-126 allows no exemption list. Position: the owner's word of 2026-08-17 is every
   Practice skill, so in this estate a skill is eval-shaped.
9. **Is truing a clause of the design node "related documentation" of the spike?**
   Position: no. It says where a check is held and touches nothing of the projections.
10. **Who builds the budget checks?** No plan. Position: none is made here; the question
    opens when the design's part 5 is written, which waits on the spike.
11. **A line has no length limit**, since the markdown lint sets none. So the limit bounds
    nothing in characters, and criterion 4 observes the six once. Position: lines, as the
    standard states it. A bound in characters is the design's B6.
12. **The six are shared with the sibling estate.** The rule
    `cross-estate-work-must-reduce-divergence` asks that each change land in both. Position:
    one carry after the last file, measured at the open and the close.

## First-principles check

- **Shape.** The check's test proves what the validator returns for a file of 499 lines and
  of 500. No test asserts what a platform's read returns.
- **Landing path.** The check sits in `agent-tools/src/validators/skill-form/` with its
  unit test beside it, and `validate-skill-form` already runs in
  `pnpm repo-validators:check`. Adapters are rendered by `pnpm skills:generate`.
- **Vendor literals.** At most 2,000 lines for one read: the harness's own tool
  description, read in a session of 2026-11-30. A partial view past 25,000 tokens, and the
  advice of under 500 lines: the design's `threshold-reread.md`, read at the vendor's pages
  on 2026-11-12, and a default read of `consolidate-docs` on 2026-11-30 that returned 734
  of 1,036 lines. The specification's recommendation: `skills-estate-organisation`, read
  first-hand 2026-08-09. The implementer reads each again at pickup.
- **Optionality.** One observable for each criterion. What cannot be observed is stated:
  whether a seat opens a reference, or follows a shorter core better.
- **Record consumer.** The requirement list and the table of passages are records in a pull
  request. Their reader is the reviewer deciding whether anything was lost.
- **Rules tier.** `never-disable-checks` and PDR-126; the functional conservation of
  2026-08-02; `knowledge-preservation-over-fitness-warnings`; `author-skills`;
  `validate-full-target-estate`; `cross-estate-work-must-reduce-divergence`.
