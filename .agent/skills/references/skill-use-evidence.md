---
fitness_line_target: 120
fitness_line_limit: 160
fitness_char_limit: 9500
fitness_line_length: 100
---

# Skill Use Evidence

A skill is a claim: this text, reaching an agent at these moments, makes the work better. Form
checks and eval suites test the claim on made-up work. The record of real use tests it on real
work. This reference says what is recorded, how to read it, how to judge effect, and what a pass
over it ends in. `checkpoint` harvests the record and writes the judgements; `graduate` runs the
pass.

## The record

Each skill folder holds an untracked log, `logs/use.jsonl`, in the primary checkout. One line is
one use. The tool writes every line from the platform's session records; nothing is typed into a
log by hand, and a line can always be rebuilt while its record exists.

```bash
pnpm --silent agent-tools skill-use harvest                 # bring every log up to date
pnpm --silent agent-tools skill-use report --session <id>   # one session's use, by skill
pnpm --silent agent-tools skill-use report --since <date>   # a period's use, by skill
```

A session's id is the one that names its record file: `$CLAUDE_CODE_SESSION_ID` in Claude Code,
the id in a Codex rollout file's name.
The Practice identity seed is a different value on some hosts and finds nothing. A host with no
such id has no report for the session; the tool refuses an empty `--session`.
`report --help` says what each column of the table counts.

`harvest` reads the platform's own session records, so a use is recorded whether or not the agent
opened the skill's text, and at no cost to the session that used it. It recomputes the lines of
every session whose record it can still read, so a line written while a session was live is
corrected by the next run.

| Field       | Meaning                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platform`  | `claude` or `codex`: whose record it is from                                                                                                                                                                                                                                                                                                                                                         |
| `by`        | `owner`, `agent` or `subagent`                                                                                                                                                                                                                                                                                                                                                                       |
| `how`       | `command` and `mention` (the owner named it), `call` (the agent invoked it), `read` (the agent opened its text with the read tool), `shell` (a shell command named its path)                                                                                                                                                                                                                         |
| `when`      | On an owner's ask: `first` prompt, first prompt `after-compaction`, or `later`                                                                                                                                                                                                                                                                                                                       |
| `prompted`  | On a call: the owner had named the skill in that turn                                                                                                                                                                                                                                                                                                                                                |
| `text_read` | On an ask or a call: the skill's text reached the agent in that stretch of the session, between two compactions, because the agent opened it or the platform delivered it (at load, or handed back after a compaction). A shell command counts only when it prints the file (`cat`, `sed`, `head` and the like), and an adapter that held only a pointer to the text never counts, delivered or read |
| `authoring` | On a read: the session was also editing the skill                                                                                                                                                                                                                                                                                                                                                    |

## Reading a line

- **A read is a use.** Most use is an agent opening a skill's file, with no command and no call.
- **Asked for is not read.** `text_read: false` means the skill was named and its text never
  reached the agent in that stretch. Whatever happened next, the skill did not cause it.
- **An owner's ask marked `later` is a candidate miss** when it names the skill alone. The owner
  reached in mid-session for something the agent had not reached for. An ask that names several
  skills is read as a stack, below.
- **A prompted call is the owner's choice,** not the agent's judgement that the skill applied.
- **An authoring read is work on the skill,** not use of it. Leave it out of every reading of value.
- **A `read` line proves the text was opened.** It does not prove the text was followed. A `shell`
  line proves only that a command named the path.
- **A skill whose text sends the reader on** to a directive or a shared reference can show
  `text_read: false` when the agent opened that file directly. Check before reading it as nothing
  read.
- **Frequency is never a verdict.** Read a count as a risk assessment reads likelihood: one input,
  weighed with what the use was worth. A skill used once, at the moment that mattered, has earned
  its place; a skill used daily to no effect has not.

The kind of skill decides what a line means. The kinds, and the register of which skill is which,
are in [`operating-procedure-skills.md`](operating-procedure-skills.md).

| Kind                        | Reached by                                | A miss means                                                                                                                                                                                                                                                                          |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operating procedure         | A directive, a rule or a session workflow | The instruction did not send the session there, or the session did not follow it. The cure is in the instruction. A trigger case tests it only for the owner's own words that ask for the procedure without naming it ("prepare for compaction"), which do go through the description |
| On demand                   | Its description, or the owner's ask       | The description did not match the moment. A real ask is a trigger case                                                                                                                                                                                                                |
| `metacognition`, a practice | Instruction; it is entered, not executed  | A count misdescribes it. Judge by whether the thinking changed                                                                                                                                                                                                                        |

An owner's message that names several skills at once is one ask for a kind of thinking, not several
misses. A stack that recurs is a candidate for a named composition.

## Judging effect

At `checkpoint`, with the session still in mind, the seat judges the uses that mattered and the
moments that wanted a skill and had none. A use mattered when the owner asked for the skill, when
the session called it unprompted, or when reading it changed the course; leave out shell commands
and reads made while working on the skill. The table gives counts, not moments: the judgement
comes from the seat's memory of the session, and a seat with none writes none. A judgement cannot
be rebuilt from any record, so it goes to the tracked field notes
(`.agent/memory/active/field-notes.md`), under a `### Skill use` heading in the session's entry,
one line each:

```markdown
### Skill use

- `skill:reason` changed: ran the analysis by hand before designing the log.
- `skill:proportionality` missed: three review rounds passed before the scope was sized.
```

| Reading   | The sentence says                                                       |
| --------- | ----------------------------------------------------------------------- |
| `changed` | What the seat did differently because of the skill                      |
| `held`    | What course the skill confirmed                                         |
| `none`    | That it was read and nothing followed from it                           |
| `harm`    | What it cost or misdirected, a use the moment did not call for included |
| `missed`  | The moment it should have been used, and what happened without it       |

Judge against the skill's own success test where it states one. A judgement is the seat's report
on itself; the owner's correction outranks it, and the pass reads both.

## The pass

For each skill with lines since the previous pass, or a `skill:` line in the field notes, read
its record beside the field notes, `distilled.md`, the comms record
(`.agent/state/collaboration/shared-comms-log.md` and `comms-archive/`) and the thread records
that name the skill. The previous pass's date is in its closeout; with no earlier pass, read
every line. `report` counts; to read a skill's lines one by one, open its `logs/use.jsonl` in
the primary checkout. Where a skill has lines and no judgement, say so: counts alone can show a
miss, and cannot show effect. End each skill in exactly one of:

- **A change to its text,** where a `harm`, a `none` or an unfollowed read shows the text failing.
- **A change to its description, or to the rule or skill that calls it,** where a miss shows the
  skill not arriving. A miss has two cures: bring the skill to the moment, or accept the miss
  because loading it there costs more than it gives. Say which, and why.
- **An eval case.** A miss becomes a trigger case in the phrasing that was really used; a `harm`
  or a `none` becomes a behaviour case, or a should-not-load case where the skill fired wrongly.
  Rewrite each so it stands alone and carries no private detail. Every Practice skill is to have
  evals: for a skill with none, these are its first. A trigger case run in a bare session can
  fail for want of the material its request names: on 2026-12-03, 22 of 61 should-trigger cases
  loaded nothing in either shape compared; the session had asked for that material first,
  which the seat that read them took as the cause.
  Read what each miss looked like before reporting the count as a verdict on the description.
  Prediction: a trigger count reaches the owner only with its misses read; falsifier: one
  count reported as a verdict on a description and then found to be the workspace's lack.
- **A change to another instrument,** a rule, a plan or a record, where the skill's use shows the
  defect sits there and not in the skill.
- **A proposal to merge or retire it,** through the capability-landing procedure.
- **No change, with the reason.**

Run the evals of each skill the pass changed, and write down what is done about the results: keep
the change, change it again, or restore the earlier text. The change is finished when both exist
(`validation-strategy.md`, "Evals for Practice skills"). A case written for a change to the text
runs on the earlier text first: it counts for the change once it has been seen failing there. Run
it on the model of the session that failed (a run given no `--model` records only "the runner default", and
the model is the cheapest thing to vary when a case does not reproduce). Its prompt neither asks
for the sorting the failure was about nor leaves out the fact a choice turns on; a search is
tested only in a workspace too large to list. Score each run against a rule written before the
runs, in a table, and read a judge's passes as closely as its fails: the judge has failed answers
that meet their cases (2026-09-28, 2026-12-06, 2026-12-10) and passed one that missed (2026-12-10).
Prediction: a reported eval result survives a reviewer's read of the retained answers; falsifier:
a count given from the answers that a reviewer finds wrong. An
eval run is a paid run, governed by
`.agent/rules/fleet-design-review-before-expensive-fleets.md`: a warrant, a measured estimate and
tiers. Report what each run cost in the closeout.

Last, ask what the period's work wanted and did not have: a skill, or a class of skill. Write each
candidate to the field notes as `skill-candidate:` and a working name, what it would do, and the
observations behind it. A candidate seen in a second pass,
or resting on two independent observations, goes to the owner as a proposal through the
capability-landing procedure.

## Success test

A pass succeeded when a skill, a description, a caller or an eval suite changed, or a skill was
proposed, merged or retired, and each change points at the observation that caused it. Three passes
that end in a table and no change mean the pass has become ceremony: stop and redesign it.

## Limits

- The record covers Claude Code and Codex sessions launched in one of this repository's
  checkouts. No other platform leaves a line.
- Codex records no skill call and has no read tool: its lines are never `call`, `read` or
  `prompted`; opening a skill's text is a `shell` line. The owner's `$<name>` is a
  `command`. A `codex exec` or MCP session has no owner line. Shell counts can over-read:
  each string in an agent's script counts.
- About 6% of Codex command outputs are recorded as still running, with the rest of the
  output under another call id. A skill's text printed that way is not seen, so `text_read`
  can be missed.
- A few Codex main records hold the owner's messages with no user-message item. Their owner
  asks count as zero.
- An older Codex sub-agent record (CLI 0.136 and earlier) names its parent thread, and its
  lines are its parent's session's. One that names no parent is counted as its own session.
- A Codex agent's commands are read from `exec_command`, `shell` and `shell_command` calls,
  `exec` scripts and `apply_patch` patches. Every other tool call is counted in the harvest
  summary and not read. Most of those run no command (waiting, messaging, planning), so the
  count is large and is no sign of a fault; a command typed into a running shell, or run by
  a tool the reader does not know, is among them and leaves no line.
- A Codex record whose read fails (a compressed record cut off part-way, or an empty one) is
  left out and counted, as a compressed record is where Node has no zstd; a line that is no
  record line (a record cut off inside one) is counted and the rest of its record is read.
  No earlier line of such a session is removed or changed, and only lines not yet saved are
  added, until the session is read whole. Where a record cannot be placed in a session (its
  read fails before its first line, or it opens with no thread), no Codex line is removed or
  changed in that run.
- A line is written when `harvest` runs, not at the moment of use. Records the platform has
  already deleted cannot be harvested.
- A judgement is a self-report.
