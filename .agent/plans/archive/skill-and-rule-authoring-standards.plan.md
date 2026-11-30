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

Built and merged in one pull request, on the day the owner ratified it. Each acceptance
criterion below is proven at its declared type.

## The owner's words

2026-11-28, to the seat running that day's consolidation: "we should also have skills
defining best practice in structure, size, content, evals, scripts, standards compliance,
etc, etc for skills and rules, and deterministic checks for those best practices where
appropriate, for instance description presence and length, body length, eval presence for
skills, etc". 2026-11-30: "I want the skill and rule authoring standards work complete and
merged."

## Goal

A seat that writes or changes a skill follows one skill that says what a good one is, and a
seat that writes or changes a rule has the same. The parts of the skill standard that a
program can decide, and that the estate passes, are a check in the build.

## What was built

1. **The skill for skills.** `author-skills` gained a section, The Standard, under the
   owner's headings (structure, size, content, evals, scripts, standards compliance), and a
   list of the checks that read a skill.
2. **The skill for rules.** `author-rules` is new, in the same family and under the same
   headings. It points at the homes that already hold the rule contract (the declaration
   shape in `agent-tools`, the developer guide's section on adding a rule, the landing
   procedure) and states the standard no home stated in one place.
3. **The check.** `validate-skill-form`, in the chain `pnpm repo-validators:check` runs,
   reads every `SKILL-CANONICAL.md` under `.agent/skills/` through the adapter generator's own
   frontmatter reader. It fails the build on a name that is not lowercase letters and digits
   joined by single hyphens, is over 64 characters or differs from its folder; on a
   description that is missing, empty or over 1,024 characters; on a `compatibility` field
   over 500 characters; and on an `evals/` folder with no `evals.json` that parses.
4. **The estate brought to the check.** Three descriptions were over 1,024 characters
   (`sif`, `update-dependencies`, `cross-fork-integration`). Each is shortened with its
   meaning kept, and the estate passes.

## Decisions made by the seat

The sketch of 2026-11-28 held two matters for the owner: whether the budget checks were
authorised, and what an eval check asserts. On 2026-11-30 the owner said that an open owner
decision is a problem to be run through the Decision Lenses, and both were. The build met a
third, on body length, and it is decided the same way. The three follow.

- **Budget checks.** The design `rules-and-skills-system-design` decided budgets of 256
  characters for a description and 5,000 for a body, which 57 and 51 of the 78 skills
  exceeded on 2026-11-28. A check lands when the estate passes it, with no baseline and no
  exemption, so these two checks belong with the content work of that design and its node
  now says so. The limit in force for a description is the specification's 1,024 characters,
  and that is checked.
- **Body length.** `author-skills` states 500 lines, and six skills exceeded it on
  2026-11-30 (`pr-lifecycle`, `start-right-team`, `commit`, `consolidate-docs`,
  `session-handoff`, `cross-fork-integration`). Bringing them under it is a restructuring of
  the estate's most used procedures by responsibility, which is the same design's content
  work. No body-length check is built.
- **What an eval check asserts.** The validation directive makes evals optional for Practice
  tooling and says doctrine is not eval-shaped, so a check that every skill has evals would
  contradict a directive in force. The check built reads what a program can decide without a
  declared tier: an `evals/` folder that exists holds an `evals.json` that parses. The
  skill states when evals are owed, by the directive's tiers.

## Acceptance criteria (each with its proof)

1. A skill whose name breaks the name rules, whose description is missing or over 1,024
   characters, whose `compatibility` field is over 500, or whose `evals/` folder has no
   `evals.json` that parses, fails the build, and
   the estate's skills pass. `repo-safe`: unit tests written first and seen to fail, and the
   validator green over the estate in the pull request's checks.
2. Both skills are registered and have their generated adapters. `repo-safe`:
   `pnpm skills:check` and `pnpm portability:check`.
3. No baseline file, exemption list or report-only mode is added. `repo-safe`: the diff.
4. Each skill was read by a reviewer who did not write it, asked for false claims about what
   a tool, hook or validator does. `owner-held`: the reviewer's findings and their cures are
   on the pull request.

## Out of scope

- Sorting, shortening or splitting any skill to meet a budget or the 500-line limit.
- Any check on a rule's form. The one with a plan is the sketch
  `rules-operationalises-line-enforcement`.
- The eval-design and eval-running skills and the eval runner.
