---
id: plan-skill-review
node_type: delivery
name: "The plan skill reviewed with the owner"
overview: "The periodic review of the plan skill: one session reads the evidence of how the skill is used, the owner rules on what it asks of a plan and its author, and one pull request changes the skill to his rulings."
status: ratified
ratified_by: "Jim Cresswell"
ratified_date: 2026-12-09
ratified_where: >-
  In session with the seat that wrote the node (Falcon weaves Leeward,
  c1eb93), 2026-12-09, by question card on draft pull request 1208: asked
  "Do you ratify it?", he chose "Ratify as written".
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-09
---

# The plan skill reviewed with the owner

The owner, 2026-12-09: "all skills undergo periodic review. The Practice is always
learning", and "please plan the plan skill review". This node is that review for the `plan`
skill. It is the skill's improvement session, in his words for the skills lane of
2026-12-05: "improvements should be kept until the improvement session, errors and bugs
should be fixed as found".

## Goal

The `plan` skill tells a plan's author what the owner wants a plan's author told, by his
rulings on its text and on the evidence of its use.

## What the review reads

A periodic review reads a skill whole against how it has been used since it was last read,
and keeps, changes or removes each part on the owner's ruling.

**The text.** The core (`.agent/skills/planning/plan/SKILL-CANONICAL.md`) and its seven
references.

**The evidence of use.**

- The use log: `agent-tools skill-use report --skill plan`.
- The retained eval results under `.agent/skills/planning/plan/evals/results/`: nine case
  runs of the five cases, and five trigger runs.
- The field notes of one seat that wrote one delivery node with the skill on 2026-12-08
  (`.agent/memory/active/field-notes.md`, under that date): one bullet on what helped and
  nine on what it met. Among them: about 50,000 characters of required reading for a
  one-page node; the problem frame the skill asks for and the template's sections; where a
  decision awaited from the owner is written; work done with the owner present. That seat's
  first draft put five decisions to the owner that the decision lenses settle.

**The questions the evidence answers.** Which of that seat's observations other seats' uses
repeat. Which assertions of the five cases separate a session with the skill from one
without.

## User groups and value

- **The owner.** The skill's whole text has been in front of him, and it says what he
  ruled.
- **A seat authoring a plan.** It follows text the owner has ruled on.

## Mechanism

One session, in this order.

1. **The seat reads the evidence.** Each source first-hand. An error found is fixed as its
   own commit; each observation goes forward to step 2.
2. **The seat takes each observation through the decision lenses in `principles.md`.** One
   the lenses settle goes to the owner as a verdict he can overturn. One that is his to
   decide goes as a question card.
3. **The owner rules.** He rules on the verdicts and the cards, and adds what he sees in
   the text and the evidence. His words are recorded verbatim in this node under a dated
   heading.
4. **One pull request changes the skill to his rulings**, with the templates and the schema
   where a ruling names them. The core is within ten characters of its limit, so an added
   sentence displaces one. Each eval case whose text changed is run again.

## Acceptance criteria (each with a proof)

1. **Every change to what the skill says traces to a ruling of the session.** Proof,
   `owner-held`: the pull request's description lists each change beside the owner's words
   that asked for it, and he reads the diff before it goes to the merge door.
2. **The skill is inside the standard's size limits after the change.** Proof, `repo-safe`:
   `validate-skill-form`, in `repo-validators:check`, run at the push hook and in CI.
3. **Each case whose text changed has a result on the changed text.** Proof, `owner-held`:
   the pull request's description names each new result folder and, for each assertion
   that failed by majority, whether the answer bears the failure out.
4. **The plan corpus validates.** Proof, `repo-safe`: `validate-plan-corpus`, in
   `repo-validators:check`.

## Todos

One session and one pull request, with the default budget of two review rounds.

1. **The evidence and the verdicts** (Mechanism 1 and 2).
2. **The rulings and the skill change** (Mechanism 3 and 4). The pull request carries the
   error commits of todo 1. Its size is set by the rulings.

## Out of scope

- **The other skills.** Each has its own periodic review; what this one teaches about
  method goes to the field notes.
- **The validator's code and the plan nodes already written**, which change at a ruling
  that names them.
- **Codex delivery.** The use log counts Codex sessions that used the skill; what the
  Codex adapter hands a session is `skills-within-the-standard`'s open criterion.

## First-principles check

- **Shape.** What the owner wants a plan's author told is held by the owner. The session
  with him is the instrument, and criteria 1 and 3 are `owner-held` for that reason.
- **Landing path.** The skill's files are read by `skills:check`, `portability:check` and
  `validate-skill-form`; the adapters are regenerated with `pnpm skills:generate`.
- **Literals.** `agent-tools skill-use report --skill plan`, `validate-skill-form` and
  `validate-plan-corpus` were run in this repository on 2026-12-09. The eval runner gives a
  case an empty workspace (`agent-tools/src/skill-evals/project.ts`): a case grades what a
  session says, and reads only the skill's own files.
- **Optionality.** The node fixes how the review runs; its conclusions are the owner's
  rulings. One item goes to him with the seat's verdict: `plan-node-schema.md` and
  `impact-areas.md` read "Status: sketch" while the validator enforces the frontmatter
  contract the first states and reads the second's table. The verdict offered is that both
  be ratified, and the decision is his.
