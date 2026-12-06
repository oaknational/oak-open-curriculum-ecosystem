# Plan: an "apply all of X" input, a runbook, and a plan at execution

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when the plan's input is "apply all of X". Also when a runbook step changes a live setting, when a procedure touches shared state, and when executing a plan written earlier.

## A Runbook Of Acts On Live Settings

For each ordered step that changes a live setting, ask before the first push: what forbids it,
what races it, what does it leave behind, and what does its literal wording admit.

## Disposition Ledger For "Apply All Of X" Inputs

When a plan's input is *"apply all of X"* — every audit finding, every
reviewer comment, every entry in a list — thoroughness is **every item
having a recorded decision**, not every item triggering a separate
execution cycle:

- **Every input gets a recorded decision** — `applied`,
  `already-covered`, `superseded`, `out-of-scope`, or a dated `FAIL`.
  The ledger is the proof that nothing was silently dropped. A `FAIL`
  is a complete disposition, not a gap: a design family's acceptance is
  permission to test a boundary, never approval to extract, so a losing
  path is executed and its evidenced failure is recorded as a dated
  child outcome without reopening the family (2026-08-12).
- **Implementation work is sized to the unique substance**, not to the
  input count.
- **Counts derived from the input list are derivation-anchored** —
  re-derive at execution time and let substance preservation outrank
  stale arithmetic.
- **Ledger and decision-log rows are captures.** The durable home of a
  decision is an ADR or PDR, never the row; a ruling captured in a log is
  authored into its record before the plan cites it, and the log names the
  record (the extraction plan's "this log is the durable home" sentence
  re-pointed at ADR-227, #961, 2026-09-03 — a recurrence despite the home,
  filed on the doctrine-traction lane).

Three further disciplines. Do not assume the plan is correct or useful (the owner's words): a
plan is a pointer written at one moment, and its premises are recomputed at execution. Before
writing a procedure that touches shared state, list every actor that reads or writes each
resource, scheduled jobs included: actors missing from that list cost one procedure three
review rounds. And an amendment that can only be decided at execution, against the source and
its fixtures, is recorded in the conserved design when it is made, never left in the session
that made it.
