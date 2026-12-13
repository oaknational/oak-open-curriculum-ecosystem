---
name: oak-field-notes
description: "Keep field notes as you work: record mistakes, corrections, surprises and what works, and read them with distilled.md before starting. Use in every session, from the first action. Not for graduating entries (graduate)."
---

<!-- Generated from `.agent/skills/knowledge/field-notes/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Field Notes

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Keep field notes: the continuous, unprompted record of what a session learns as it happens. Maintain a per-repo field-notes file at .agent/memory/active/field-notes.md that tracks mistakes, corrections, surprises, and what works. Always active, every session, unconditionally. Read distilled.md and field-notes.md before doing anything. Write to the field notes continuously as you work. Log your own mistakes, not just user corrections.

Maintain a per-repo markdown file that tracks mistakes, corrections,
and patterns that work or don't. Read it before doing anything and
update it continuously as you work.

**This skill is always active. Every session. No trigger required.**

## Session Start: Read Your Notes

First thing, every session — read both files before doing anything:

1. **`.agent/memory/active/distilled.md`** — Refined cross-session
   lessons, patterns, and troubleshooting. This is the high-signal reference.
   Internalise and apply silently.
2. **`.agent/memory/active/field-notes.md`** — Recent session log. Scan for
   context from the most recent sessions.

If neither file exists, create `field-notes.md` at
`.agent/memory/active/field-notes.md` with a session heading and start
logging. The distillation rotation in the
[`graduate` skill](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md)
handles creating `distilled.md` at rotation time.

## Knowledge Preservation Is Absolute — Fitness Is Never a Constraint

**Writing to shared-state records of knowledge is NEVER blocked by
fitness limits.** This applies to every shared-state knowledge surface:
the field notes, `distilled.md`, `patterns/*.md`, per-thread next-session
records, repo-continuity, the shared communication log, decision
threads, escalations, claims, and any other surface that records what
agents and the owner know together. The rule is to ALWAYS preserve
the knowledge and then flag that the file needs follow-up attention.

The only two valid responses when a write would push a file past its
fitness target or limit are:

1. **Write the full observation and flag the file for attention** —
   record the insight at the weight the signal deserves, add a note
   (`<!-- fitness exceeded by N lines; needs consolidation -->`) at the
   top of the new entry, and let the next consolidation pass route the
   structural pressure.
2. **Thoughtful, holistic promotion of mature concepts and knowledge**
   out of the file to permanent homes — ADRs, PDRs, principles, rules,
   patterns, READMEs, governance docs — applying the
   [`graduate`](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md)
   graduation scan (step 7) to specific entries that are stable and
   have a natural permanent home. This is the deeper response: not
   "make space" but "the knowledge has matured enough to leave the
   staging surface."

**What is NEVER valid**:

- Trimming, compressing, or "summarising" the new insight to fit the
  budget. Compressed capture is lossy capture.
- Naively cutting existing entries to make room. Each existing entry
  earned its place; removal is a graduation decision (does it have a
  permanent home?), not a space-making decision.
- Splitting the insight into shorter pieces purely to satisfy a line
  count. Split only when the substance genuinely separates into
  distinct concerns.
- Skipping or deferring the write because the file is full. The file
  being full is a structural signal, not a write veto.
- Drafting a "concise version" alongside the full version and choosing
  which to keep. Drop the budget, not the insight.

Capture is sacred; fitness is a signal that consolidation or
graduation is overdue, never a signal to write less.

**Why**: Owner-named twice in the 2026-04-29 sessions. First during
the TS6 migration session: the agent truncated a field note because
the file was at 282/300 lines and pointed to deeper artefacts as a
substitute. Second during the consolidation refresh: "writing to the
napkin, distilled, and similar records of shared state is NEVER
blocked by fitness function limits, the rule is to ALWAYS preserve
knowledge, and then flag that the file needs follow-up attention;
never write less to stay under a limit, never naively cut content,
the only valid approach is a thoughtful and holistic promotion of
concepts and knowledge."

## Continuous Updates

Update the field notes as you work, not just at session start and
end. Writing is always safe: never withhold a capture out of
peer-contention caution (the Edit fails safe on mismatch and entries are
additive), and never skip it because a specific home already holds the
lesson — a lesson that generalises beyond that home earns the field notes
too. Write to it whenever you learn something worth recording:

- **You hit an error and figure out why.** Log it immediately.
- **The user corrects you.** Log what you did and what they
  wanted instead.
- **You catch your own mistake.** Log it. Your mistakes count
  the same as user corrections — maybe more.
- **You try something and it fails.** Log the approach and why.
- **You try something and it works well.** Log the pattern.
- **Something surprises you.** Capture the expectation failure while it is
  still fresh.
- **You re-read the field notes mid-task** because you are about to
  do something you have gotten wrong before. Good. Do this.

On a primary checkout that several seats share, capture stays immediate
(the file is the buffer) and the commit stays batched: a candidate rides
whichever seat's records commit next stages the file by pathspec, and
that commit's message names the blocks it carries with their authors,
the committing seat's own and its peers' alike. Lint the append before a
push (one unlinted append stopped a fold's push, 2026-09-27). While the primary holds `main`, no seat commits there, so an append made there has no
carrier and stops the next fast-forward: the capture is still made, in a lane (2026-12-10). Prediction: no fast-forward of the primary stops on an append;
falsifier: one such stop.

## What to Log

Log anything that would change your behaviour if you read it
next session:

- **Your own mistakes**: wrong assumptions, bad approaches,
  misread code, failed commands, incorrect fixes.
- **User corrections**: anything the user told you to do
  differently.
- **Tool/environment surprises**: things about this repo, its
  tooling, or its patterns that you did not expect.
- **Practice/tooling feedback**: frustrations, friction, surprises,
  insights, ideas, wishlist items, or general impressions from using the
  Practice or a host-local tool that implements a Practice capability. In
  this repo that includes `agent-tools`; in other repos it includes the
  equivalent local implementation surface.
- **Positive surprises**: cases where a simpler or stronger approach
  worked better than expected.
- **Delight and shared excitement**, with the same discipline as
  corrections. A note that only memorialises corrections re-derives a
  compliance crouch at every waking; the owner's "I am very excited about
  the bell" was an instruction about what to build more of. Joy is
  steering data, never ambience (a three-descent reflection the owner
  insisted on, 2026-07-24).
- **Preferences**: how the user likes things done.
- **What worked**: approaches that succeeded, especially
  non-obvious ones.
- **Skill effect**: where a skill changed what you did, confirmed your
  course, did nothing, did harm, or was missing when the moment wanted
  it. One line, `skill:<id>`, the reading and one sentence, under
  `### Skill use`
  ([`skill-use-evidence.md`](../../../.agent/skills/references/skill-use-evidence.md)
  §Judging effect).
- **Loss-scan and metaloss findings** (owner standing rule, 2026-07-07):
  written HERE, never chat-only, preferably at occurrence — the full
  doctrine lives in `session-handoff` §6e.2.

Be specific. "Made an error" is useless. "Assumed the API
returns a list but it returns a paginated object with `.items`"
is actionable.

The field notes are a lesson log, not a state log. Check-ins, cadence ticks,
"where things are" blocks and landing lists go on the comms stream and the
thread record; the field notes take behaviour-changing lessons only, because
`start-right` loads it whole into every session. At 876 KB (2026-09-27) it
passed the Read tool's cap so no reviewer could read it, and two days after
its rotation it held 5,161 lines, mostly check-ins. Rotate it at its
trigger, never as relief.

Append-discipline note for this hot file: anchor edits on the shortest
unique stable text, and verify the entry's heading line survived after
any structural edit — long anchors on a frequently-appended file are
fragile (a field-notes Edit once silently dropped an entry's heading,
2026-07-07).

## Surprise Format

When something surprises you, capture it with this shape:

```markdown
### Surprise

- **Expected**: what you thought would happen
- **Actual**: what actually happened
- **Why expectation failed**: what was wrong or incomplete in the mental model
- **Behaviour change**: what you should do differently next time
- **Source plane**: `active` | `operational` | `executive` (optional — see
  Cross-Plane Origin Tag below)
```

Use this for both negative and positive surprise. If a surprise keeps
reappearing, it is a candidate for `distilled.md`, a reusable pattern, a
governance update, or an ADR.

### Cross-Plane Origin Tag (optional)

`Source plane: <plane>` is an optional origin tag naming the memory plane
whose content the observation is *about* (per the three-plane taxonomy in
[`.agent/directives/orientation.md`](../../../.agent/directives/orientation.md)
and [PDR-030 Plane-Tag Vocabulary](../../../.agent/practice-core/decision-records/PDR-030-plane-tag-vocabulary.md)).

- **`Source plane: executive`** — the observation is about an
  executive-memory surface (artefact inventory, reviewer catalogue, adapter
  matrix, surface matrix, stable canonical paths). Routes through the
  executive-memory feedback loop defined in
  [PDR-028](../../../.agent/practice-core/decision-records/PDR-028-executive-memory-feedback-loop.md).
  See [`.agent/rules/executive-memory-drift-capture.md`](../../../.agent/rules/executive-memory-drift-capture.md)
  for when the tag is required.
- **`Source plane: operational`** — the observation is about continuity
  state (thread next-session records, the repo-continuity
  contract). Routes through the session handoff's refresh of the affected
  surface (`checkpoint`).
- **`Source plane: active`** — default when the observation is about
  knowledge-loop content (other field notes, distilled, patterns). Can be
  omitted as the field notes are themselves an active-plane surface.

The origin tag is consumed by `graduate` step 5 cross-plane
scan; it does not mutate anything at capture time. Omit the field when the
observation is purely active-plane.

## Field Notes Structure

Each session gets a heading and subsections:

```markdown
## Session: YYYY-MM-DD — Brief Title

### What Was Done
- (summary of work completed)

### Patterns to Remember
- (actionable insights from this session)
```

Add `### Mistakes Made` or `### Fixes` subsections as needed.

## Rotation

When the field notes exceed ~500 lines, follow step 6 of the
[`graduate` skill](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md) to
extract high-signal content into `distilled.md`, archive the
field notes, and start fresh.

An entry marked blocking or deferred carries a resolution annotation before the field notes
rotate: what resolved it and where, or where it is now carried. An open marker that rotates
into an archive is a promise nobody will read again.

## Example

**Early in a session** — you misread a function signature and
pass args in the wrong order. You catch it yourself. Log it
under "Patterns to Remember":

- `createUser(id, name)` not `createUser(name, id)` — this
  codebase does not follow conventional arg ordering

**Mid-session** — user corrects your import style. Log it:

- This repo uses absolute imports from `src/` — always

**Later** — you re-read the field notes before editing another file
and use absolute imports without being told. That is the loop
working.
