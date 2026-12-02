---
classification: core
description: When a wrong idea is removed, state the correct design in the positive and stop; write so a reader who never saw the mistake cannot reconstruct it. The rule is about prose describing the present design; removing code is ordinary work, and the story of a change lives in the history surfaces.
---

# No Tombstones for Removed Ideas

Operationalises [`principles.md` §Strict and Complete](../directives/principles.md#strict-and-complete)
and [`principles.md` §Architectural Excellence Over Expediency](../directives/principles.md#architectural-excellence-over-expediency).
It is the prose-surface sibling of
[`replace-dont-bridge.md`](replace-dont-bridge.md): that rule keeps a
disproven shape out of the *code*; this rule keeps it out of the *writing*.

When an idea, design, or shape is found wrong and removed, describe the
correct design and stop. The corrected document should read as though the
wrong idea was never there — a reader who never saw the mistake should not
be able to reconstruct it from the text that replaced it.

The failure mode is memorialisation: keeping a dead idea alive by naming it
in order to reject it. The warning is gravity, not absence — a sentence that
says "we did not do X" re-instantiates X in the reader's head and invites the
next author to weigh it again. This reflex recurs across sessions and agents
and slips past vocabulary and structural checks precisely because it reads as
diligence rather than as preservation. It fires hardest **during
tombstone-removal work itself**: negation-contrast memorials get written in
the very act of executing a tombstone-removal task, and the no-monuments
doctrine has itself nearly landed carrying a pointer-tombstone — so a removal
pass re-reads its own output for the reflex before landing (corpus-proven
recursive instances, 2026-05→06).

## Rule

This rule is about prose that describes the present design — a plan, ADR, PDR,
governance doc, rule, README, or code comment stating what the system *is* and
*does*. When you remove a wrong idea from such prose:

1. State the correct design in the positive: what the system *is* and *does*.
2. State the design that replaces the wrong idea; its description goes with it.
3. Read the result as a first-time reader. If the dead idea is still
   reconstructable from the prose, it is not yet removed.

The same holds for a manifest or inventory: it declares what is present and
its lifecycle (a surface created at first write is declared
`runtime-created`), and a surface doctrine has superseded gets no entry at
all; "must never exist" rows are tombstones, and absence-by-supersession
lives in the superseding record (the substrate contract's §Lifecycle
Declarations is the worked form).

Two things you write carry their own subject — an action, or a change — and
read positively on their own terms:

- **An instruction to act** — "delete `loader.ts`", "remove the response
  cap" — states what to do. Removing code is ordinary development; the
  instruction describes the work and goes once the work is done.
- **A history record** — an ADR amendment log, a dated continuity note, the
  field notes, `.agent/experience/` — has a change as its subject: "on 2026-06-01
  the query layer became real-operations-only." It states what changed and
  when.

So: when the present design is what you are writing, state it and stop. When
the story of a change matters, record it where change is the subject.

**Folding a change into a decision record (ADR/PDR):** rewrite the affected clauses to state
what is true *now*; do not interleave "previously X, now refines to Y" journey narrative into
the present-design clauses. Git history is the provenance of the change, and a dated
amendment-log entry (a history record, above) is where the story of the change belongs — the
body states current truth.

## Recognising the failure mode

- Rejection labels: "rejected", "to avoid", "the original X error",
  "X was wrong", reframe-consequence banners.
- **Negation-contrast framing** — the most insidious form, because it reads
  as precision: "DELETED, not reshaped", "built fresh, never a bridge",
  "X rather than Y", "A instead of B". The contrast keeps the rejected term
  (reshaped / bridge / Y / B) alive. State A and drop the "not Y".
- Prohibition lists that enumerate dead shapes ("no stub, no fallback, no
  compatibility layer, no …") where a single positive invariant carries the
  same force ("every operation is implemented with real logic and tests, or
  it is absent").

## Why This Rule Is Strict

A doc-level note in `distilled.md` and platform memory did not change the
write-time default — the reflex kept recurring, including inside edits made
to remove monuments. Promotion to the always-applied rule tier puts the
discipline in every session's context at the point of writing.

The write-time innate-immunity hook ([`policy.json`](../hooks/policy.json))
is the intended hard-enforcement layer, but the negation-contrast form is a
*structural* pattern (a negation bound to a dead concept), not a fixed
literal — a naive literal block on "never" / "rather than" / "instead of"
would have an unacceptable false-positive rate. The hook can carry only a
narrow set of genuinely high-signal banner literals; the structural form
needs a smarter detector or an output-time review pass. That enforcement
increment is tracked as **F-154** in the
[frictions register](../memory/operational/frictions-register.md).

## Corrected Directions: Re-True the Artifacts, Harvest the Facts

The active-sweep extension of this rule for owner corrections (owner,
2026-07-25: "don't preserve wrong directions just because they happened,
equally, don't throw away useful work"). Conservation doctrine protects
bytes and knowledge — it was never meant to protect STEERING, but artifact
gravity makes it do so by default: a corrected direction's tickets,
contracts, plan text, and records keep steering future seats toward the
corrected-away framing until someone actively re-trues them. The opposite
failure is the pendulum: a correction arrives and the whole detour's output
is discarded, including facts that were expensively verified and remain
true regardless of the framing that found them.

Every owner correction fires a two-list sweep, immediately, as part of
absorbing it:

1. **RESIDUE** — which artifacts (tickets, plan text, queues, records,
   maps) still encode the old direction? Re-true or supersede them NOW, in
   place, history in git — never leave a stale description loud because
   rewriting feels like erasing.
2. **HARVEST** — which outputs of the detour are facts or work that stay
   true under the new direction? Name their home in the new direction's
   artifacts so they survive the framing's death.

## Related

- [`rules-have-no-exceptions`](rules-have-no-exceptions.md) — a rule stated by
  where it stops holding is the same negation pattern; this rule carries no
  exception clause for that reason.
- [`replace-dont-bridge.md`](replace-dont-bridge.md) — the code-surface
  sibling: keep a wrong shape out of the code as this keeps it out of the
  writing.
- [`no-hedging-vocabulary.md`](no-hedging-vocabulary.md) — adjacent
  write-time language discipline on doctrine surfaces.
- [`no-moving-targets-in-permanent-docs.md`](no-moving-targets-in-permanent-docs.md)
  — adjacent permanent-doc write-time discipline.
- [`knowledge-preservation-over-fitness-warnings.md`](knowledge-preservation-over-fitness-warnings.md)
  — the boundary: genuine history is preserved; live-guidance memorials are not.
