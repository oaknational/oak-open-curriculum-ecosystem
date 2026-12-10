---
id: plan-skill-review
node_type: delivery
name: "The plan skill reviewed with the owner"
overview: "The review of the plan skill against its recorded use, with the owner ruling on each ending, and a draft runbook for reviewing a skill with the owner, written from this run and evaluated."
status: ratified
ratified_by: "Jim Cresswell"
ratified_date: 2026-12-09
ratified_where: >-
  In session with the seat that wrote the node (Falcon weaves Leeward,
  c1eb93), 2026-12-09, by question card on draft pull request 1209: asked
  "Do you ratify this version?", he chose "Ratify and land".
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-10
---

# The plan skill reviewed with the owner

The owner asked for the review of the `plan` skill on 2026-12-09, and the same day for a
second output: "please add the creation and evaluation of a draft skill review runbook to
the outputs of the plan".

## Goal

When this plan's work has landed: the `plan` skill's text is what the owner has ruled on, each change pointing at the
observation or the ruling that caused it, and the estate holds a draft runbook for reviewing a
skill with the owner, written from this run and evaluated.

## User groups and value

- **The owner.** The skill's whole text has been in front of him and says what he ruled.
  The next skill's review starts from a written procedure he has read.
- **A seat authoring a plan.** It follows text the owner has ruled on.
- **A seat reviewing another skill.** It follows the runbook.

## Mechanism

The method is the pass in `.agent/skills/references/skill-use-evidence.md`, section "The
pass", run for the one skill `plan`. That section says what is read, the six endings, the
eval run and the closeout. This review adds two things to it: the skill's whole text (the
core and its seven references) is read with the owner, and each ending is his ruling.

In order:

1. **Harvest and read**, as the pass says: `pnpm --silent agent-tools skill-use harvest`,
   then the skill's `logs/use.jsonl` line by line, the `skill:plan` lines and the entry of
   2026-12-08 in the field notes, `distilled.md`, the comms record and the thread records
   that name the skill. No earlier pass has a closeout, so every line is read. The retained
   eval results are read too, each as a run of the text its manifest records.
2. **Errors are fixed as found**, each as its own commit.
3. **Each observation is taken through the decision lenses in `principles.md`** and goes to
   the owner with the seat's verdict and the ending it proposes. A decision that is his
   goes as a question card.
4. **The owner rules**, on the verdicts, the cards and the text. His words are recorded
   verbatim in this node under a dated heading.
5. **The skill changes to his rulings.** The skill's evals are then run on the changed
   text, under `.agent/rules/fleet-design-review-before-expensive-fleets.md`.
6. **The runbook is drafted** as a sketch in `.agent/plans/runbooks/`, from what steps 1 to
   5 did. It cites the pass for the method and holds the steps an owner-present review
   adds.
7. **The runbook is evaluated.** A reader in a fresh context is given the runbook and the
   name of a different skill and writes how that review would open; the seat reads the
   answer against what this review did, and corrects the runbook where the two differ. The
   owner then reads the draft. Its ratification is a separate act of his.
8. **The closeout**, as the pass says: what was read, what changed, the observation each
   change points at, and what each eval run cost.

## Acceptance criteria (each with a proof)

1. **Each commit that changes the skill names the false statement it corrects or the
   owner's words it carries out.** Proof, `owner-held`: the owner, reading the pull
   request's description, which lists each commit beside its cause; his rulings are in this
   node under their dated heading.
2. **The skill's evals have a run on the changed text.** Proof, `repo-safe`: the new
   result's manifest records the blob of `SKILL-CANONICAL.md` it ran, and that blob equals
   `git rev-parse HEAD:.agent/skills/planning/plan/SKILL-CANONICAL.md` on the pull
   request's tip.
3. **The draft runbook is a valid sketch in the plan estate.** Proof, `repo-safe`:
   `validate-plan-corpus`, in `repo-validators:check`, at the push hook and in CI.
4. **The runbook's evaluation is on record.** Proof, `owner-held`: the fresh reader's
   answer and the seat's reading of it are in the runbook pull request's description, and
   the owner's reading of the draft is recorded in this node.
5. **The closeout names every observation and its ending.** Proof, `owner-held`: the
   closeout in the thread record `skills-estate-organisation.next-session.md`, read by the
   owner.

## 2026-12-09: the owner's direction for the run, and how the run went

The owner, opening the session that ran this plan (Lichen spins Canopy, 157846): "Please
come up with a better opener, then follow it and carry out the work, I will not be present
/oak-start-right and do not treat anything in the original opener or plan as correct, treat
it as input to be critically assessed.. for isntance, docs only PRs are banned... no, no
they are not".

The run under that direction:

- Mechanism 1, 2, 5 and 8 ran as written. The pass was run as
  `skill-use-evidence.md` states it.
- Mechanism 3 and 4 ask for the owner in the session. The seat took each observation
  through the decision lenses and ended it itself; the endings are the seat's, listed in
  the thread record's closeout beside the observation each rests on, and the owner reads
  them on the pull request. No question card was put.
- A text change was made only where two or more independent sessions showed the text
  failing. An observation from one session ended as no change with its reason, or as an
  eval case.
- Criteria 1, 4 and 5 are `owner-held` and are met when he has read the pull requests and
  the closeout. Criteria 2 and 3 are proven by their instruments.
- The whole text of the skill was read by the seat. It has not been read with the owner.

## 2026-12-10: the eval run is part of the acceptance

The owner, 2026-12-10: "when changing a skill, the eval work is part of the acceptance
criteria, the work is not finished until the evals are run, and a decision made on what to do
about the results". Criterion 2 is therefore read as the whole suite run on the changed text
with a written decision on what it showed. The suite ran on 2026-12-10
(`evals/results/2026-12-10T16-13-49Z`), with a case for step 5 run on the earlier text
first. The runs, the reading of every answer and the decision are in the thread record
`skills-estate-organisation.next-session.md` under that date. The change to step 5 is kept
on its record of use. The change to step 4 has its case, case 8, which needed files in the
eval workspace and so waited on that support in `skill-evals`. It ran three times on each
text (`evals/results/2026-12-10T17-49-03Z` and `2026-12-10T17-51-59Z`) and both texts pass
every run, so the change to step 4 is kept on its reasoning and is not shown to alter an
outcome. Criterion 2 is met: each changed step has a case, runs on both texts and a written
decision.

## Todos

1. **The review**, Mechanism 1 to 5 and 8, as one pull request for the skill change with
   the default budget of two review rounds.
2. **The runbook**, Mechanism 6 and 7, as its own pull request with the same budget.

## Out of scope

- **The other skills**, each reviewed in its own run.
- **Codex delivery of the skill's text**, which is `skills-within-the-standard`'s open
  criterion.

## First-principles check

- **Shape.** What the owner wants a plan's author told is held by the owner, so the
  rulings are the instrument and criterion 1 is `owner-held`. The runbook is drafted after
  one completed owner-present review, its first evidence.
- **Landing path.** The skill's files are read by `skills:check`, `portability:check` and
  `validate-skill-form`; the adapters are regenerated with `pnpm skills:generate`. A
  runbook node is read by `validate-plan-corpus`.
- **Literals.** `agent-tools skill-use harvest` and `report`, `validate-skill-form` and
  `validate-plan-corpus` were read or run in this repository on 2026-12-09. Each retained
  result's `manifest.json` records the blob of the skill text it ran.
