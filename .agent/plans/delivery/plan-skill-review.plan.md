---
id: plan-skill-review
node_type: delivery
name: "The plan skill reviewed with the owner"
overview: "The owner and one seat read the evidence of how the plan skill is used, he rules on what it should ask of a plan and its author, and one pull request changes the skill to his rulings."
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

The owner, 2026-12-08, after ratifying a node written with the skill, asked for a review of
the `plan` skill with him. On 2026-12-09: "please plan the plan skill review". His standing
word for the skills lane, 2026-12-05: "improvements should be kept until the improvement
session, errors and bugs should be fixed as found". The seat reads this review as the
improvement session for the `plan` skill, and he ratified the node with that reading in it.

## Goal

The `plan` skill tells a plan's author what the owner wants a plan's author told, by his own
rulings on its text and on the evidence of its use.

## The problem

**The gap.** The owner asked for the review and his reasons are not on record: he closed
the session after asking. They are the first thing the sitting hears, and this node does
not guess them.

**Who it harms.** The owner, who receives the plans. A seat, which pays for the reads and
for a draft that is sent back.

**What one use showed.** One seat wrote one delivery node with the skill on 2026-12-08 and
recorded what it met in `.agent/memory/active/field-notes.md` under that date: one bullet
on what helped and nine on what did not. They are one use, and observations. Among them:
about 50,000 characters of required reading for a one-page node; no template section for
the problem frame the skill asks for; a rule for decisions awaited from the owner and no
place for them; nothing for work done with the owner present. In the same use the first
draft put five decisions to the owner that the decision lenses settle, with the design-gate
reference read beforehand.

**Not known.** Whether those observations recur in other seats' uses. Whether the five eval
cases separate a session with the skill from one without on text that matters to him.

## User groups and value

- **The owner.** The skill's whole text has been in front of him once, and it says what he
  ruled.
- **A seat authoring a plan.** It follows text the owner has ruled on, not one seat's
  reading of past incidents.

## Mechanism

1. **The seat gathers the evidence before the sitting, and changes nothing but errors.**
   Three sources, read first-hand: the use log, by `agent-tools skill-use report --skill
   plan`; the nine retained case results under `.agent/skills/planning/plan/evals/results/`
   (five more folders hold trigger runs only), read for which assertions separate the arms;
   and the field-notes entry above. An error found on the way is fixed as its own commit.
2. **The seat takes each observation through the decision lenses in `principles.md`.** One
   the lenses settle goes to the sitting as a verdict he can overturn. One that is his to
   decide goes as a question card.
3. **The sitting is one session with the owner.** It opens with what prompted his request.
   He rules on the observations and adds what the evidence missed. His words are recorded
   verbatim in this node under a dated heading, and the node is amended to them.
4. **One pull request changes the skill to his rulings**, with the templates and the schema
   where a ruling names them. The core has under ten characters of headroom below its limit, so
   an added sentence displaces one. Each eval case whose text changed is run again.

## Acceptance criteria (each with a proof)

1. **Every change to what the skill says traces to a ruling of the sitting.** Proof,
   `owner-held`: the pull request's description lists each change beside the owner's words
   that asked for it, and he reads the diff before it goes to the merge door.
2. **The skill is inside the standard's size limits after the change.** Proof, `repo-safe`:
   `validate-skill-form`, in `repo-validators:check`, run at the push hook and in CI. That
   check does not show that a case was run again on the changed text; the pull request's
   description names each new result folder, and the seat says there which failed
   assertions the answers bear out.
3. **The plan corpus validates.** Proof, `repo-safe`: `validate-plan-corpus`, in the same
   check.

## Todos

The pull request has the default budget of two review rounds.

1. **The evidence and the verdicts.** One seat, before the sitting.
2. **The sitting, then the skill change.** One pull request, which also carries any error
   commits of todo 1. Its size is set by the rulings and is not estimated here.

## Out of scope

- **The other skills.** What the review teaches about method goes to the field notes.
- **The validator's code**, unless a ruling names it.
- **Rewording for its own sake.** Text the owner does not rule on stays as written.
- **How Codex delivers the skill's text.** The use log counts Codex sessions that used the
  skill; what its adapter hands a session has not been observed.
- **An audit of the plan nodes already written.** No ruling is waiting on one.

## First-principles check

- **Shape.** What the owner wants from a plan is not eval-shaped and is not in the
  repository. The sitting is the instrument, and criterion 1 is `owner-held` for that
  reason.
- **Landing path.** The skill's files are read by `skills:check`, `portability:check` and
  `validate-skill-form`; the adapters are regenerated with `pnpm skills:generate`.
- **Literals.** `agent-tools skill-use report --skill plan`, `validate-skill-form` and
  `validate-plan-corpus` were run in this repository on 2026-12-09. The eval runner gives a
  case an empty workspace (`agent-tools/src/skill-evals/project.ts`), so no case shows
  whether a session reads a repository file outside the skill.
- **Optionality.** The node decides how the review is run and leaves what it concludes to
  the sitting. One item goes to the sitting with the seat's verdict: `plan-node-schema.md`
  and `impact-areas.md` read "Status: sketch", while the validator enforces the frontmatter
  contract the first states and reads the second's table. The verdict offered is that both
  be ratified; whether they are is his decision. The node does not depend on
  `start-right-improvement`: the two change different skills and either may run first.
