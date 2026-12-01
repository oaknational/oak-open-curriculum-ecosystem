# Operating-procedure skills

Some skills are how this repository works, and a session reaches them
because something it has already loaded tells it to. This page says what
they are, why they are skills, which ones they are, and how the others
differ.

## What an operating-procedure skill is

A skill is operating procedure when a directive, a rule, or a workflow that
opens or closes a session names it. The session did not pick it from the
skill listing. `AGENT.md` sends every session to a start-right skill; a rule
sends every commit to `commit`; `wrap` runs `session-handoff`,
`knowledge-safety-sweep` and `retrospective`.

Two consequences follow.

- **The invocation count says nothing about it.** A session that reads the
  file because a rule told it to makes no invocation. `napkin` is read every
  session and is central to how the Practice learns; counting invocations
  would read it as unused.
- **Its description is not what gets it used.** The instruction is. The
  description still has to be accurate, for the session that meets the skill
  in the listing first.

## Why they are skills

A procedure that must hold every session lands as a skill with a paired
rule: the rule carries the standing instruction in every session's context,
and the skill carries the steps, loaded only when the work reaches them
(`.agent/rules/capability-landing-decision-procedure.md`, step 5). A skill
is also the one form every supported platform loads by name, so the same
procedure reaches a session on each of them.

## How the label is shown

Each operating-procedure skill carries one line under its title:

```markdown
> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/reference/operating-procedure-skills.md`.
```

Three skills are in the register and carry no line. `under-the-hood` is
served to people by the MCP app and `working-with-agentic-ai` is a portable
primer, so neither body takes a note about this repository's listing.
`metacognition` is reached by instruction and is not a procedure.

## A practice is not a procedure

`metacognition` is a different class of thing from the rest of the
register. It is a practice: it is entered, not executed, and what it
changes is how the thinking is done, not what is done next. The owner's
words: "it's not a list of constraints or guides, it's a practice that
creates fundamental changes in the structure of thought". It has no steps
to complete and no output to hand over, so a count of invocations, a
checklist and a done-when condition all misdescribe it. The practice
itself is `.agent/directives/metacognition.md`; the skill is the door to
it. Procedures enter it at their moments of judgement.

## The register

The register starts from a computation and ends with a reading. The
candidates are every skill that a file under `.agent/directives/` or
`.agent/rules/`, or one of the session workflows (`start-right-quick`,
`start-right-thorough`, `start-right-team`, `go`, `session-handoff`,
`consolidate-docs`, `wrap`), names by path, by adapter name or by its name
in backticks. A name can be an instruction or a passing mention, so each
candidate that rested on a rule alone was read: it stays when the rule
sends the session to the skill for the procedure, and goes when the rule
only uses the name to explain something else. `plan` and `codex-helper`
went on that reading.

| Skill | Reached from |
| --- | --- |
| `commit` | directive `AGENT`, `cloud-environment-routing`; rule `capability-landing-decision-procedure`, `identify-as-agent-under-shared-credentials` and 4 more |
| `comms-channels` | workflow `consolidate-docs`, `start-right-team` |
| `complex-merge` | rule `capability-landing-decision-procedure`, `pre-merge-divergence-analysis` |
| `concept-exploration` | directive `principles`; rule `route-blocks-and-questions-to-director` |
| `consolidate-docs` | directive `agent-collaboration`, `continuity-practice`, `operationalisation-contract`; rule `executive-memory-drift-capture`, `per-user-memory-is-a-buffer` and 2 more; workflow `go`, `session-handoff`, `start-right-quick`, `start-right-thorough`, `wrap` |
| `consolidate-until-done` | directive `continuity-practice`; rule `permanent-doc-is-the-consolidation-record` |
| `coordination-fold` | rule `coordination-branch-rotation`, `stage-by-explicit-pathspec` |
| `cricket` | directive `AGENT`; rule `invoke-code-experts`; workflow `start-right-team` |
| `cross-fork-integration` | rule `pre-merge-divergence-analysis` |
| `cut-coordination-branch` | rule `coordination-branch-rotation` |
| `dependency-currency` | directive `secops` |
| `gates` | directive `validation-strategy`; rule `lint-after-edit` |
| `go` | a session-boot and cadence workflow itself |
| `inter-practice-collaboration` | rule `cross-repo-sessions-run-the-join-ceremony` |
| `knowledge-safety-sweep` | workflow `wrap` |
| `metacognition` | a practice, not a procedure; directive `principles`; workflow `start-right-quick`, `wrap` |
| `napkin` | rule `capability-landing-decision-procedure`, `capture-practice-tool-feedback` and 1 more |
| `pr-lifecycle` | rule `design-work-for-small-prs`, `one-pr-per-leaf-issue` and 4 more; workflow `start-right-team` |
| `proportionality` | directive `principles`; rule `design-work-for-small-prs` |
| `reason` | directive `metacognition`, `principles`; workflow `start-right-quick`, `start-right-thorough`, `wrap` |
| `retrospective` | workflow `wrap` |
| `semantic-merge` | directive `continuity-practice`; rule `pre-merge-divergence-analysis`, `worktree-hygiene` |
| `session-handoff` | directive `continuity-practice`, `definition-of-delivery`; rule `check-singleton-per-window`, `continuity-surface-commits-as-orphans` and 1 more; workflow `consolidate-docs`, `go`, `start-right-team`, `wrap` |
| `set-up-worktree-lane` | directive `cloud-environment-routing`; rule `bot-identity-on-third-party-systems` |
| `start-right-quick` | directive `AGENT`, `continuity-practice`; workflow `go`, `session-handoff`, `start-right-team`, `start-right-thorough` |
| `start-right-team` | directive `AGENT`; rule `comms-all-channels-watcher`, `handoff-messages-self-contained` and 5 more; workflow `session-handoff`, `start-right-quick`, `wrap` |
| `start-right-thorough` | directive `AGENT`; workflow `start-right-team` |
| `ticket-management` | the owner's ruling that it is operating procedure; rule `linear-mcp-team-and-project-hygiene` and `foreign-board-write-discipline` link it |
| `under-the-hood` | directive `AGENT` |
| `working-with-agentic-ai` | directive `AGENT` |
| `wrap` | directive `continuity-practice`, `definition-of-delivery`; workflow `consolidate-docs`, `go`, `session-handoff`, `start-right-team` |

## The other kinds

A skill outside the register is one of three things.

| Kind | What it is | Where it goes |
| --- | --- | --- |
| On demand | Chosen from the listing when a task calls for it, however rarely | Stays a skill; its description is what gets it used |
| Dependency | Read by one other skill, by a sub-agent template or by a test, and by nothing else | A reference file or component of its one reader |
| Unused | Neither invoked nor read by anything a session loads | `.agent/skills-under-assessment/`, until the owner decides |

On demand: `plan`, `codex-helper`, `free-play`, the Parallax family, `specify`,
`specify-connection`, `assess-specification`, `user-value`, `tsdoc`,
`the-codex-dialogues`, `update-dependencies`, `update-bulk-download-schema`,
`update-upstream-api-spec` and `visual-verification`.

`visual-verification` was written for the front-end workspaces. That work
is paused and is to be picked up again, which is why the skill has not
been invoked.

Dependency: `sif`, which `the-codex-dialogues` and one unit test read, and
`ground-truth-design`, which the `ground-truth-designer` sub-agent reads for
its method.

## What may change

Whether operating procedure should stay in skill form is an open question in
`.agent/plans/delivery/skills-estate-organisation.plan.md`, which holds the
options and the evidence for each.
