---
id: skill-review
node_type: runbook
name: "Skill review: one skill read against its record of use"
overview: "Run the pass of skill-use-evidence.md for one named skill: read its whole text and its record of real use, end every observation in one of the pass's six endings, change the text only where the record supports it, run its evals on the changed text, and leave the owner a pull request he can read without having been there."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-10
---

# Skill review

The method is the pass in
[`skill-use-evidence.md`](../../skills/references/skill-use-evidence.md), section "The
pass". That page says what the record is, how a line is read, the five readings of effect,
the six endings and the success test. This runbook is the order of work for running the
pass on one skill, with what the first run showed a seat needs and the pass does not say.
Founding instance: the `plan` skill, 2026-12-09, the owner absent.

## When to run

At the owner's word that a named skill is to be reviewed. `graduate` step 5a runs the same
pass across every skill with new lines; this runbook is for one skill read whole.

## User groups and value

- **A session that will use the skill** follows text that real use has been read against.
- **The owner** reads one pull request that lists each change beside the observation that
  caused it, and each observation that caused no change beside the reason.
- **The seat reviewing the next skill** starts from a written order of work.

## Preconditions

- The skill is named and its folder found. Skills sit at different depths under
  `.agent/skills/`; the folder is the one whose `SKILL-CANONICAL.md` carries `name: <id>`
  (`grep -rl "^name: <id>$" .agent/skills --include=SKILL-CANONICAL.md`). It holds
  `evals/evals.json`; a `trigger-validation.json` beside it is read where it exists.
- The primary checkout is on the default branch and current (`git status -sb` there after
  a fetch), because the use logs live in its skill folders and are untracked. Steps 1 and
  2 read there. Every edit is made in a lane worktree cut by `set-up-worktree-lane`.
- The seat knows whether the owner is present for the session. His opener says so.
- The seat knows the skill's kind from
  [`operating-procedure-skills.md`](../../skills/references/operating-procedure-skills.md):
  for an operating-procedure skill a miss is cured in the rule or directive that calls it,
  and for an on-demand skill in its description (`skill-use-evidence.md`, "Reading a line").

## Steps

1. `agent` — **Harvest.** In the primary checkout, `pnpm --silent agent-tools skill-use
   harvest`, then `pnpm --silent agent-tools skill-use report --since <date>`. The date is
   that of the skill's previous review, which is in the closeout of the thread record that
   ran it; a skill with no earlier review takes `2026-01-01`, before the first record.
2. `agent` — **Read the record.** The skill's `logs/use.jsonl` line by line. State every
   count by platform and by period before reading anything from it: lines from an older
   platform or an older text of the skill are a different population. Then search for the
   skill's name in `.agent/memory/active/field-notes.md`, `.agent/memory/active/distilled.md`,
   `.agent/state/collaboration/shared-comms-log.md` with `comms-archive/`, and
   `.agent/memory/operational/threads/`. Read whole every hit that judges the skill's text
   or effect; a hit that only names the skill in passing is counted and left.
3. `agent` — **Read the skill whole**: the core, every reference, `evals/evals.json`,
   `evals/trigger-validation.json` where it exists, and each retained result as a run of
   the text its manifest records. Read the answers, not the judge's count. Write down what
   the cases cover and what they leave uncovered.
4. `agent` — **Check each record's claim at its source.** A thread record, an opener or a
   plan that says what a rule or a skill requires is a previous seat's reading. Open the
   rule or skill it cites before the claim shapes the review or reaches the owner.
5. `agent` — **Fix errors as found**, each as its own commit by the `commit` skill: a dead
   pointer, a name that no longer exists, a statement its source contradicts. An
   improvement is not an error and waits for step 7.
6. `agent` — **List the observations**, each with the sessions it rests on, counted as
   independent sessions and not as lines. Take each through the decision lenses in
   `.agent/directives/principles.md`.
7. `agent` — **End each observation in exactly one of the pass's six endings.** A change to
   the skill's text rests on two or more independent sessions that show the text failing.
   That bound is on the skill's text alone. An observation from one session ends as no
   change with its reason, as an eval case, or, where the fault it shows sits outside the
   skill, as a change to the other instrument that holds it.
   Before wording a change, test it against every instance it rests on: a wording that
   would have changed only one of them is not the cure. A count with no session's judgement
   behind it supports a `skill-candidate:` line and no change.
8. `agent` — **Make the changes.** The form check is
   `pnpm --filter @oaknational/agent-tools validate-skill-form`; it is silent about a core
   inside its bound and prints the measured count for one over it. Edit, run
   `pnpm skills:generate`, then the form check. Where the core is over its bound, move a
   whole passage to a reference the core names, and trim nothing. One commit per kind of
   change, each message naming the observation behind it.
9. `agent` — **Add eval cases** for observations that end as one. Before writing a
   behaviour case, say what a session without the skill would answer: a case whose prompt
   hands both arms the answer measures nothing. Each case stands alone and carries no
   private detail. A case written for a change to the text is run on the earlier text
   first, from a detached worktree at the commit before the change with the same
   `evals.json` copied in: it counts for the change once it has been seen failing there.
   Before any run, write down what each outcome will decide (the earlier text fails and
   the changed text passes; both fail; the earlier text passes) and how many redraws of
   the case are allowed.
10. `agent` — **Where the skill's text or its eval cases changed, run the evals on the
    changed text**, after the last commit that touches the skill, so the manifest's blob of
    `SKILL-CANONICAL.md` equals the tip's. A review that changed neither runs none. The
    command is `pnpm --silent agent-tools:skill-evals run --skill <folder> --host-skill
    oak-<id>`, with `--case`, `--runs`, `--ablation` and `--max-cost-usd`
    (`skill-evals --help`). The run is paid and goes under
    `.agent/rules/fleet-design-review-before-expensive-fleets.md`: write in the closeout
    what is measured, why and what the answer is worth; estimate from `costUsd` in a
    retained manifest; set the cap. Carry with `--also <folder>=oak-<id>` every skill named
    in any case's `skills_expected` in `evals.json`, whichever cases run. Pass `--model`
    and `--judge-model` by name, the same for every run that is compared. Read the answers
    of both arms: the judge's count comes second. Then write the decision on the results
    in the closeout: the change is kept, changed again or restored, and what the decision
    rests on. Where the run shows nothing either way, say so, and say what the change
    rests on instead. The review is not finished before the run and the decision exist
    (`validation-strategy.md`, "Evals for Practice skills").
11. `agent` — **Write the records**: the session's field notes entry with its `### Skill
    use` lines, any relayed judgement marked as relayed and from whom; and the closeout in
    the next-session record of the thread the session runs on, which says what was read and
    what was not, every observation with its ending, each change with the observation
    behind it, and what each eval run cost.
12. `agent` — **Open the pull request** as a draft at the first push, and take it to ready
    by the `pr-lifecycle` skill. Its description lists each commit beside its cause.
13. `owner-held` — **The owner reads the pull request and the closeout.** Present, he is
    shown each ending with the seat's verdict as the session goes, and a decision that is
    his by kind goes to him as one question card. Absent, the seat puts no question, marks
    each ending as its own in the closeout, and the pull request is where he reads them:
    the seat's work ends with the pull request ready and the closeout written, and the
    review is complete at his word. Verification: his word on the pull request, or in the
    session, recorded verbatim in the plan or thread record that asked for the review.

## Verification

- The form check and `pnpm skills:check` pass on the tip.
- Where step 10 ran, the newest folder under the skill's `evals/results/` holds a manifest
  whose blob for `SKILL-CANONICAL.md` equals
  `git rev-parse HEAD:<skill folder>/SKILL-CANONICAL.md`, and the closeout states the
  decision made on its results.
- The closeout names every observation and its ending, and the pass's success test is
  applied to it: a skill, a description, a caller or an eval suite changed, with each
  change pointing at its observation.

## Rollback

Every step that changes shared state is a commit on a lane branch, reversed before merge
by a further commit and after merge by a pull request that restores the earlier text. The
use logs are rebuilt by `harvest`. An eval run's cost is spent and has no rollback; the
cap in step 10 bounds it.
