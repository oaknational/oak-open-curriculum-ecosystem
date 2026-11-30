---
id: skill-and-rule-authoring-standards
node_type: delivery
name: "Authoring standards for skills and rules, as skills an author follows and as build checks"
overview: "The standard for a skill and for a rule is stated in a skill an author follows, and the parts of the skill standard that a program can decide and the estate passes are a build check."
status: archived
ratified_by: "Jim Cresswell"
ratified_date: 2026-11-30
ratified_where: "The owner's message of 2026-11-30 in native chat to the seat Leopard seeks Whisper (89d5c1), verbatim: 'I want the skill and rule authoring standards work complete and merged.' It is quoted in the thread record continuity-memory-and-knowledge-flow, section State."
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: rules-and-skills-system-design
    kind: beneficial
last_updated: 2026-11-30
---

# Authoring standards for skills and rules

## Disposition (archived 2026-11-30)

Built in pull request 1112 on 2026-11-30, the day the owner ratified it. The text below is
the sketch of 2026-11-28. Each place where the build differs from it carries a note dated
2026-11-30, and §Outcome at the end says what was built and how each criterion ended.

The owner, 2026-11-28, to the seat running that day's consolidation: "we should also have
skills defining best practice in structure, size, content, evals, scripts, standards
compliance, etc, etc for skills and rules, and deterministic checks for those best practices
where appropriate, for instance description presence and length, body length, eval presence
for skills, etc". Asked when it starts, the owner chose that it starts as its own lane after
the consolidation. The node
[`rules-and-skills-system-design`](../delivery/rules-and-skills-system-design.plan.md), todo 4, carries
the same words and says that building the skills and the checks is not authorised there. This
node is that work.

Dated note, 2026-11-30. The owner, in native chat: "I want the skill and rule authoring
standards work complete and merged." The same message said that an open owner decision is a
problem to be run through the Decision Lenses, that nothing is kept for later, and that the
work is one piece. The notes below follow from those three.

## Goal

A seat that writes or changes a skill follows one skill that says what a good one is, and a
seat that writes or changes a rule has the same. The parts of those standards that a program
can decide, and that the estate passes today or can pass by correcting a few units, are
checks in the build. The checks that most units fail are not built here: each is named below
with its count and with the decision it waits on.

Dated note, 2026-11-30. Nothing waits. The two decisions are made in §Decisions for the
owner, and the checks this node does not build are held by no plan.

## The problem

- **The gap.** The standards exist in pieces: the skill
  [`author-skills`](../../skills/lever-authoring/author-skills/SKILL-CANONICAL.md); the rules
  [`skill-naming-and-description-quality`](../../rules/skill-naming-and-description-quality.md)
  and `capability-landing-decision-procedure`; the contracts and budgets of the
  [design](../../research/agentic-engineering/rules-and-skills-system-design-2026-11/design.md),
  which the owner decided on 2026-11-13; and the Agent Skills specification. No one place
  states them for an author. The build holds three checks on a unit's form today: the adapter
  generator refuses a skill with no description, `pnpm skills:check` compares each generated
  adapter with its source, and the portability validator holds one size threshold.
- **Who it costs.** A seat that authors guidance, which finds the standard only if it knows
  where the pieces are. And the owner, who corrects by hand what a check would have refused.
- **The mechanism, as a hypothesis.** A standard that is prose is applied when it is
  remembered. The sketch
  [`rules-operationalises-line-enforcement`](../delivery/rules-operationalises-line-enforcement.plan.md)
  measured the same shape: a contract in a guide that seventy-one rules did not meet.
- **The constraint that orders the work.** A check that the estate fails cannot land as a
  failing gate, and this node adds no baseline, no exemption list and no mode that only
  reports ([`never-disable-checks`](../../rules/never-disable-checks.md),
  [`no-warning-toleration`](../../rules/no-warning-toleration.md)). So a check lands when the
  estate passes it, and not before.

## What the estate passes today

Counted over the 78 skills on the default branch on 2026-11-28, during this node's readiness
review. The implementer recounts before relying on any figure.

| Standard for a skill | Source | Fail today | Route |
| --- | --- | --- | --- |
| A description is present | The specification | 0; the adapter generator already refuses it | Already a check |
| The name is lowercase with single hyphens, at most 64 characters, and equals its directory | The specification | 0 | Lands at once |
| The description is at most 1,024 characters | The specification | 3 | Lands with the three descriptions corrected |
| The description is at most 256 characters | The design's budget B4, decided 2026-11-13 | 57 | Waits on decision 1 |
| The body is at most 5,000 characters | The design's budget B6, decided 2026-11-13 | 51 | Waits on decision 1 |
| An `evals` folder is present | The owner's words of 2026-11-28 | 62 | Waits on decision 2 |

For a rule, the one deterministic standard with a plan is the Operationalises line, which is
the sketch `rules-operationalises-line-enforcement` and stays that node's to build. The
standard that a rule states current requirements and not their history has no program that
decides it: a dated line is only a sign of history, and the rule for it stays text.

Dated note, 2026-11-30. The rows that say "Waits on decision" are decided in §Decisions for
the owner. The counts are evidence of 2026-11-28 and were not taken again.

## User groups and value

- **A seat authoring a skill or a rule** reads one procedure and knows what the unit must
  declare, what is in force, what is decided and coming, and which checks will read it.
- **A reviewer of that work** has a named skill and a check's verdict in place of memory.
- **The owner** stops being the check for a malformed name or an over-long description. The
  owner remains the check for the three standards that wait, until those decisions are made.
- **Every session** gains nothing at once. A listing shortens only when content is sorted.

Dated note, 2026-11-30. The owner is no longer the check for the three standards that
waited: no check reads them and no decision is pending on them.

## Mechanism

1. **The checks that can land, first.** The name rules and the specification's description
   limit become one validator in the chain that `pnpm repo-validators:check` runs, with tests
   written first. The three descriptions over the limit are shortened in the same pull
   request, each a change a reviewer reads. The validator reads the estate's own skills only;
   skills installed from a vendor are outside it, as the node
   [`skill-classes-and-validation-jurisdiction`](../delivery/skill-classes-and-validation-jurisdiction.plan.md)
   decides.
2. **Two skills.** One states the standard for a skill and one for a rule, under the owner's
   headings: structure, size, content, evals, scripts and standards compliance. Each says
   which numbers are in force (the specification's, and the estate's present rules) and which
   are decided and not yet in force (the design's budgets, whose decision records are amended
   as part of the design's spike, by the owner's word of 2026-11-13). Each standard that has a
   check names it. They are written by the procedure `author-skills` gives, and what that
   skill and the two rules state today moves into them or is replaced by them.
3. **The later checks.** When decision 1 or 2 is made, the check it releases is built by the
   same route: tests first, the estate passing, then the gate.

Dated note, 2026-11-30, on the three steps.

- Step 1 is built wider than written. The validator also reads a `compatibility` field
  and a skill's `evals` entry.
- Step 2 is built with two changes. The skills state what is in force and leave out the
  design's budgets, because a skill states current requirements only (a landing check of
  `capability-landing-decision-procedure`). And no passage moved out of the two rules: their
  contracts bind skills, rules and sub-agents alike, so the rules stay their home, and each
  skill states a line of the standard in a sentence and names the home that holds its detail.
- Step 3 is closed. Decisions 1 and 2 release no further check.

**How this sits with the design.** The dependency on `rules-and-skills-system-design` is
beneficial. Its parts 1 to 3 are written and decided, and this node builds on those. Its
parts 4 to 7 wait for a spike the owner has not called. If part 5 later states a check
differently, that is an amendment to a check that exists. This pull request also corrects one
sentence of that node, which said the owner's word on when this work starts had not been
given.

**How this sits with the plan for the skills estate.** The node
[`skills-estate-organisation`](../delivery/skills-estate-organisation.plan.md) records an owner word of
2026-08-10 that the estate will need "skills about skills", as a candidate workstream of
several members with eval tooling, sequenced after a pilot whose node is archived. The skill
for authoring skills here is that candidate's design-and-writing member. Its eval-design and
eval-running members, and the runner, stay with that node. That node's workstream 4 also
lists validators, none built: its structural checks (concept keys, tree position, derived
indexes) stay there, and its run of the specification's reference validator over generated
adapters is the same limit as the third row above, read at a different surface.

## Decisions for the owner

Dated note, 2026-11-30. Both were decided by the seat through the Decision Lenses, as the
owner directed that day, and the build met a third.

- **Decision 1, the budget checks: not built, and held by no plan.** A check lands when the
  estate passes it, with no baseline and no exemption. Bringing 57 descriptions and 51 bodies
  under the design's budgets is content work that no node authorises. The limit in force for
  a description is the specification's 1,024 characters, and that is checked. The design's
  part 5 still states the two budget checks as design.
- **Decision 2, what the eval check asserts: the form of the `evals` entry.** The question
  was already answered. The owner's word of 2026-08-17, recorded in
  [`skills-estate-organisation`](../delivery/skills-estate-organisation.plan.md), is that
  every Practice skill is to have evals, so the sketch's reading of the validation directive
  was wrong and `author-skills` states the owner's bar. A check that every skill has evals
  fails 63 of the 79 skills, so it cannot land yet: that node's workstream 8 carries the work
  of writing them, and no plan holds building the check. The check built reads what the
  estate passes: an `evals` entry is a folder that holds an `evals.json` that parses.
- **Body length, met in the build: no check.** `author-skills` keeps its guidance that a
  skill stays under roughly 500 lines. Six skills were over 500 on 2026-11-30
  (`pr-lifecycle`, `start-right-team`, `commit`, `consolidate-docs`, `session-handoff`,
  `cross-fork-integration`). Splitting them by responsibility is content work that no node
  authorises.

The sketch's two decisions follow, as written.

1. **Whether the work that the two budget checks wait on is authorised.** Fifty-seven
   descriptions and fifty-one bodies are over the design's budgets, and the cure is sorting
   and shortening content, which the design node excludes. Until that work is authorised, the
   two skills state the budgets as decided and not in force, and no check reads them.
2. **What the eval check asserts.** Sixty-two skills have no `evals` folder. The validation
   directive makes evals optional for the Light tier, which is where Practice tooling sits,
   and says that capability such as doctrine and planning discipline does not take a forced
   eval. A check that every skill has evals would contradict it. The node's position is that
   the check reads evals where a skill's declared assurance tier requires them, which needs
   each skill to declare a tier; the owner may instead mean every skill.

## Acceptance criteria (each with a proof)

1. A skill whose name breaks the specification's rules, or whose description is over 1,024
   characters, fails the build, and the estate's 78 skills pass. `repo-safe`: unit tests over
   fixtures, written first and seen to fail, and the validator chain green.
2. Each of the two skills is registered and has its generated adapters. `repo-safe`:
   `pnpm skills:check` and `pnpm portability:check`.
3. The skill conveys the standard. `owner-held`, because a read is not a test: the seat that
   opens the pull request commissions a reader who wrote neither skill; the reader is given
   one skill and nothing else and lists what a unit must declare and each limit in force; the
   list is compared with the table above, and the list and each correction it led to are
   recorded, dated, on the pull request.
4. What `author-skills` and the two rules stated about a unit's form is in the new skills and
   stated nowhere else. `repo-safe`: the diff, which removes each passage it moves.
5. No baseline file, exemption list or report-only mode is added. `repo-safe`: the diff.
6. Each standard that waits is in the skill for skills with its count, its date and the
   decision it waits on. `repo-safe`: the diff.

## Todos

Each is one pull request.

Dated note, 2026-11-30. All three were built in one pull request, at the owner's word that
the work is one piece.

1. The validator for the name rules and the specification's description limit, with the three
   corrected descriptions.
2. The skill for authoring skills, with the present homes moved into it.
3. The skill for authoring rules.

## Out of scope

Dated note, 2026-11-30. Also outside this node: any check on a rule's form.

- Sorting, shortening, merging or retiring any skill or rule to meet a budget of the design.
- The design's projections, its spike, and the amendments to decision records that the spike
  carries.
- The eval-design and eval-running skills and the eval runner.
- Any hook or gate that enforces what a rule says about a seat's conduct. These are checks on
  the form of a unit.
- Sub-agent templates, which the sketch `agent-estate-alignment` owns.

## First-principles check

Shape: each test proves this repository's validator over fixtures, and the estate's pass is
the chain's own run. Landing path: the validator joins the chain the push hook and CI run;
the two skills are generated to their adapters by `pnpm skills:generate`, and
`pnpm skills:check` fails a hand edit. Vendor literals: the specification's limits are quoted
from the design's re-read and were confirmed at the specification's site during this node's
review; the implementer reads them there again. Optionality: the two matters that are open
are the owner's and are stated as decisions; nothing else here waits on a condition. Record
consumer: the table above is evidence at a date, read once by the implementer, and is not
kept as a live register. Rules tier: no check lands as a warning or with an exemption, and
the eval check is held because a directive in force would contradict it.

## Outcome (2026-11-30)

What was built, in pull request 1112.

1. **The skill for skills.** `author-skills` gained a section, The Standard, under the
   owner's six headings, with a list of the checks that read a skill.
2. **The skill for rules.** `author-rules` is new, in the same family and under the same
   headings, with the checks that read a rule.
3. **The check.** `validate-skill-form`, in the chain `pnpm repo-validators:check` runs,
   reads each canonical skill the shared walk finds through the adapter generator's own
   frontmatter reader. It fails the build on the form of a skill's name, its description, a
   `compatibility` field and its `evals` entry. `author-skills` lists exactly what it
   refuses.
4. **The estate brought to the check.** Three descriptions were over 1,024 characters
   (`sif`, `update-dependencies`, `cross-fork-integration`). Each is shortened with its
   meaning kept, and the estate passes.

How each acceptance criterion ended.

1. Met, and wider than written (the `compatibility` field and the `evals` entry). The
   builder's record of the tests failing first, of the mutants killed and of the negative
   controls through the real entry is in the commit bodies of the pull request.
2. Met: `pnpm skills:check` and `pnpm portability:check` pass in the pull request's checks.
3. Met as written. The readers' lists and the corrections they led to are on the pull
   request.
4. Changed, as the note on step 2 says. Nothing moved, so the diff removes nothing.
5. Met: the diff adds no baseline file, exemption list or report-only mode.
6. Withdrawn, as the note on step 2 says. The skill states what is in force.

