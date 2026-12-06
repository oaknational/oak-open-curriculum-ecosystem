---
name: oak-graduate
description: "Graduate what has built up across sessions into durable homes: patterns, distilled entries, the field notes, Practice Core drift. Use when a session close's gate fires, or for a dedicated pass run until done. Not for session capture (checkpoint)."
---

<!-- Generated from `.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Graduate

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Move what has built up across sessions into the durable home where it does the most good. Every run
declares one of two modes, a bounded pass at a session's close (`session-completion`) or a dedicated
pass run until done (`dedicated-knowledge-curation`), and ends with buffer disposition and closeout
proof.

**Scope**: **THREAD-SCOPED** (cross-session). This skill acts on
artefacts that accumulate across multiple sessions on one or more
threads — pattern candidates ready to graduate (single-instance
suffices per PDR-100; there is no repeats bar), distilled
entries reaching stability, field notes reaching their rotation threshold,
Practice Core drifting from current practice, fitness pressure
accumulating. Session-scoped capture (surprises, ADR/PDR
candidates, subjective experience) belongs to
[`session-handoff`](../../../.agent/skills/checkpoint/references/session-handoff.md) and fires
every session. This skill is the **distil-and-graduate edge** of
the capture → distil → graduate → enforce pipeline.

**Governance**: This skill operationalises ADR-150, PDR-011, PDR-014, and
PDR-046.
Those authorities define the pair: `session-handoff` captures at session
close, while `graduate` distils, graduates, and enforces only when
cross-session convergence is due.

This is the deep convergence pass. It is **not** the default end-of-session flow.

No role is needed to run it. The seat that runs a session's `checkpoint` runs
`graduate` when that checkpoint's consolidation gate fires: the seat itself in a
one-seat session, the closeout owner in a team, the Director where there is one
(who runs it at every closeout). A dedicated pass belongs to whichever seat the
owner gives it to.

Use this skill only when one or more triggers hold. If none apply, the
session still closes through [`checkpoint`](../../../.agent/skills/checkpoint/SKILL-CANONICAL.md), whose
[`session-handoff`](../../../.agent/skills/checkpoint/references/session-handoff.md) component runs
without this deep pass.

## Approach

This is deep, thoughtful work. It takes time. It must be done first hand, secondhand knowledge is not enough.

Do not rush. Knowledge curation, conservation of insight, they are all that matters.

Never chase fitness functions, they are a signal, not a goal. Caring for understanding is the only goal.

## Trigger Checklist

Run `graduate` when one or more of these is true:

- a plan or milestone has closed
- settled doctrine or design rationale exists only in ephemeral artefacts
- practice-box incoming or outgoing needs processing
- field notes, distilled, pattern, or fitness pressure now needs convergence work
- repeated surprises or corrections suggest a new rule, pattern, ADR, or
  governance change
- `.agent/memory/operational/open-questions.md` has more than ten open entries
  or the owner asks for unresolved questions to be drained
- a repeated pattern spans multiple field-notes rotations, the owner requests
  historical synthesis, or prior consolidations keep reporting the same
  family without naming its deeper cause
- documentation drift or stale cross-references now need graduation
- a class retention window has elapsed for live comms events (the curator-pass
  deletion trigger — see step 3a), or the owner opens a comms-corpus
  research / retention plan

This skill keeps the full deep-convergence role: graduation, pattern
extraction, field-notes rotation, fitness management, and practice exchange.

## Mode Contract

### Conservation Invariant

The goal of every mode is that knowledge and understanding **exist where they do
the most good — read at the moment they change a decision.** "Correctly homing
insight" is placing each piece where it has the most impact: the rule that fires at
the action moment, the portable PDR that travels, the top of the surface the next
worker opens. **Thresholds are never what we care about.** Fitness results, line and
character counts, and buffer sizes are at most a crude, partial noticer that some
knowledge may be mislocated — blind to the cases that matter most (buried-but-correct
knowledge, a high-traffic surface diluted by low-impact text, a lesson homed where
it never fires). Never chase a number, trim understanding, or suppress capture to
make a report look better. Place the knowledge where it has impact; let any fitness
change fall out as a side effect. Completion evidence is knowledge-in-its-
highest-impact-home plus truthful closeout, never a softer fitness report.

Start every invocation by declaring one mode. The mode fixes the default scope,
completion criteria, and closeout evidence for the pass.

- **`session-completion`** - the bounded pass at a session's close. This is the
  mode when a `checkpoint`'s consolidation gate sends the seat here, when the
  owner invokes `graduate` as part of winding down a session, or when no
  dedicated curation objective is named. Capture fresh learning, route obvious
  substance to durable homes, and leave unresolved buffers live with honest
  next actions. A truthful `partial slice landed` verdict is valid here.
- **`dedicated-knowledge-curation`** - the dedicated pass. This is the
  mode when the owner sets a curation goal, mentions buffers, asks for a
  curation pass, or names fitness pressure as work to process. Place each piece of
  knowledge in its **highest-impact home** — read the content and ask "where does
  this do the most good?"; process drainable buffers item by item toward empty,
  deciding each (graduate, reject, or confirm duplicate); what cannot be decided
  yet is visible decision-debt in the count, decided in a later pass.
  **Dated addition (2026-07-31, ADR-221 obligation 5, owner-ratified)**:
  concept nodes are a graduation target class — a recurring named idea
  graduates as a `candidate`/`working` concept per PDR-134's lifecycle,
  and the curator role stewards the scheme (owner call, same sitting).

Fitness output is routing evidence in both modes — never completion evidence and
never a completion gate. `session-completion` must not imply that all curation
buffers were drained. `dedicated-knowledge-curation` may claim `complete` only
when the knowledge the pass touched lives in its highest-impact home (verified by
reading the content) and every drainable buffer item is dispositioned — never
because a fitness number reached a target. A residual signal at rest is reported,
not chased.

### The dedicated pass run until done

When the owner starts or resumes a dedicated pass ("graduate until done",
"consolidate until done", "drain the buffers", "finish the consolidation"), the mode is
`dedicated-knowledge-curation` and the pass is held to the completion contract
in [`references/until-done.md`](../../../.agent/skills/knowledge/graduate/references/until-done.md): the owner's measure
of done sets the scope, the seat reads every source itself, and the pass ends
when the proof exists or with an exact report of what is not done. Read that
reference in full before the first step. It adds grounding, a completion
contract, forbidden anti-patterns, a work loop and a closeout shape around the
numbered steps; it replaces none of them.

## Cardinal Rule: Plans, Memory, Logs, Events, and Entry Points Are Not Documentation

The canonical methodology and destinations table for moving content out
of ephemeral surfaces lives at
[`ephemeral-to-permanent-homing`](../../../.agent/memory/operational/ephemeral-to-permanent-homing.md).
Read that methodology before steps 1, 3, 7, and 10 — it carries the
destinations table, the entry-point sweep rule, and the
deferral-honesty discipline that this workflow's homing actions all
defer to. The session-scoped counterpart is
[`session-handoff` step 6d](../../../.agent/skills/checkpoint/references/session-handoff.md),
which sweeps platform-specific entry points (`CLAUDE.md`, `AGENTS.md`,
`skills.md`, etc.) at every session close.

## Deferral-honesty discipline applies throughout

Consolidation routinely produces deferrals: pattern candidates kept
in Pending rather than promoted, fitness items deferred to a later
pass, Practice Core refinement queued for owner approval, register
items left unactioned. Every deferral surfaced or recorded by this
workflow MUST satisfy
[PDR-026 §Deferral-honesty discipline](../../../.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md#deferral-honesty-discipline)
(2026-04-22 Session 6 amendment): a named constraint (clock, cost,
dependency, owner veto) or a named priority trade-off, plus
evidence, plus falsifiability (how a future agent could check
whether the constraint or trade-off held). Convenience phrasings
— *"budget consumed"*, *"out of scope"*, *"for later"*, *"next
session"*, *"ran out of time"* — are not acceptable; replace with
the underlying constraint or trade-off and the falsifiability
check. This applies in particular to step 5 (pattern candidates
kept in Pending), step 7 (graduation outcomes deferred), step 9
(fitness items deferred), and step 10 (incoming/outgoing items
held over).

## Learning Preservation Overrides Fitness Pressure

**Writing to shared-state records of knowledge is NEVER blocked by
fitness limits.** Fitness signals — including SOFT, HARD, and CRITICAL
— are health indicators about the destination file's structure; they
are never a constraint on the insight itself. This rule applies to
the field notes, `distilled.md`, `patterns/*.md`, per-thread next-session
records, repo-continuity, the shared communication log, conversations,
escalations, claims, and every other surface that records shared
state.

The only two valid responses when a write would push a file past
target or limit are:

1. **Write the full observation and flag the file for attention** —
   capture, distil, or graduate at the weight the signal deserves;
   record fitness pressure for routing to step 9.
2. **Thoughtful, holistic promotion of mature concepts and knowledge**
   out of the file to a permanent home — apply the step 7a/7b
   graduation criteria to entries that are stable and have a natural
   permanent destination (ADR, PDR, governance doc, principles, rule,
   README, TSDoc). Promotion is substance-led, not space-led.

**What is NEVER valid**:

- Compressing, trimming, or "summarising" the new insight to fit the
  budget.
- Naively cutting existing entries to make room. Removal is a
  graduation decision, not a space-making decision.
- Skipping or deferring capture / distillation / graduation because
  the destination file is full.
- Preserving a green fitness report by starving the knowledge loop.

An instance that only exemplifies a clause already homed is recorded as a
dated count against that clause, never as a new paragraph; promote on the
first instance stands, and proportion is cured at triage and by fuller
pull requests, not by withholding a lesson (2026-10-01).

## Where the rest is

The rows are in step order. Read the file for the step you are at, in full, before acting there.

| Read | When |
| --- | --- |
| [`references/steps-1-3.md`](../../../.agent/skills/knowledge/graduate/references/steps-1-3.md) | At steps 1 to 3: documentation, plans, the ephemeral-surface sweep. When a plan is completed, narrowed or superseded |
| [`references/step-3a.md`](../../../.agent/skills/knowledge/graduate/references/step-3a.md) | At step 3a, before a comms event moves to the archive or a declared watermark is trusted |
| [`references/steps-4-5a.md`](../../../.agent/skills/knowledge/graduate/references/steps-4-5a.md) | At steps 4 to 5a: the experience audit, pattern extraction, skills read against their use |
| [`references/step-6.md`](../../../.agent/skills/knowledge/graduate/references/step-6.md) | At step 6, when the field notes pass about 500 lines, before extracting or moving them. With `buffers.md` |
| [`references/steps-6a-6b.md`](../../../.agent/skills/knowledge/graduate/references/steps-6a-6b.md) | At step 6a, when historical synthesis is triggered; at 6b, when a continuity surface carries finished history. With `buffers.md` |
| [`references/step-7.md`](../../../.agent/skills/knowledge/graduate/references/step-7.md) | At step 7 (7a, 7b, 7b.1 the open-questions register), before an entry is graduated, deferred or left. Before writing or amending a rule or skill |
| [`references/steps-7c-7d.md`](../../../.agent/skills/knowledge/graduate/references/steps-7c-7d.md) | At steps 7c and 7d: the thread-register and collaboration-state audits |
| [`references/step-8.md`](../../../.agent/skills/knowledge/graduate/references/step-8.md) | At step 8, before any amendment to the Practice Core or a PDR |
| [`references/steps-9-10.md`](../../../.agent/skills/knowledge/graduate/references/steps-9-10.md) | At step 9, when a file is soft, hard or critical or pressure remains after processing; at closure; at step 10, the practice exchange |
| [`references/buffers.md`](../../../.agent/skills/knowledge/graduate/references/buffers.md) | In a dedicated pass, before the first buffer item. In any mode, before moving, archiving or replacing a buffer source or a range other files point at. For a discovery-run rescue set |

## Closeout Proof

Close every `graduate` invocation with a report of **value and impact**
that matches the declared mode:

- mode used;
- what knowledge reached which permanent home, and what behaviour it changes;
- unresolved live items and blockers — including any fitness file still worse
  than soft, named as a live signal (un-homed substance? structural debt?), not
  as a before/after accounting table;
- explicit verdict: `complete`, `partial slice landed`, or `pending`.

Per [`permanent-doc-is-the-consolidation-record`](../../../.agent/rules/permanent-doc-is-the-consolidation-record.md):
the commits and the permanent homes ARE the record the pass happened. Do not
report before/after counts, a disposition-ledger pointer, a before/after fitness
table, or provenance pointers. Fitness is a signal to explain when it points at
real work, never the thing delivered.

For `session-completion`, `partial slice landed` is acceptable when fresh
learning was captured and obvious substance was routed while larger curation
buffers remain live. Name those live buffers and next actions honestly.
