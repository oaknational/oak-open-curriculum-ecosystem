# Graduate: steps 6a and 6b, historical synthesis and archiving finished continuity history

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 6a, when historical synthesis across archived rotations is triggered; and at step 6b, when a continuity surface, journal or register carries finished history above its live state.

A continuity-surface pass is priced by its entries, not by its size: Juno seeks Apogee's closeout
lesson is that "a continuity-surface pass's cost is the per-entry live-or-finished judgement and it
does not compress" (the seat's lesson of 2026-09-08, event a2e37223).

6a. **Run archive-scale historical synthesis when triggered.** This is a
    distinct cadence from the current-rotation cross-session scan. Run it when
    the trigger checklist names historical synthesis, when the owner asks for a
    holistic field-notes pass, or when repeated observations span multiple archived
    rotations. If the current field notes belong in the selected corpus and are due
    for rotation, complete step 6 first so the historical pass reads processed
    capture rather than in-flight capture.

Read the selected current + archived field notes as one historical corpus after
their ordinary per-rotation processing has happened. Ask: "What does the
archive know now that no individual rotation could have known then?"
Know the corpus's limit: the field-notes corpus measures recurrence and cannot
measure extinction — a cured class leaves no entry when it stops firing —
so "did the cure work" needs a designed surface-signature census per
window, never an absence read (2026-09-02).

Keep the pass bounded. Before reading, name the corpus window: either all
rotations since the last historical-synthesis marker, the last N archived
rotations, or the rotations matching a specific thread / theme. Do not reread
the whole archive by default unless the consolidation is explicitly a
historical pass. Even then, an archive-scale corpus is never read into
the seat's own context: an engine (the corpus-analysis workflow's map
stage, or dispatched extractors writing their reports to disk) maps
the windows, and the seat verifies each kept leaf first-hand at the
point of use (owner correction 2026-09-02: a curator read about
16,400 lines of six archived rotations into its context for this step,
compacted mid-corpus, and kept four of the six only as a summary
paragraph).

Write a synthesis report before mutating doctrine. Default home:
`.agent/research/agentic-engineering/continuity-memory-and-knowledge-flow/`
with filename `historical-napkin-synthesis-YYYY-MM-DD.md`. The report is
the persisted marker ledger; the newest report's processed marker is where
the next "since last marker" pass starts. The report records:

- `Corpus window` — exact current / archived field notes read.
- `Selection rationale` — why this window was selected.
- `Processed marker` — the archive boundary future passes can start after.
- `Emergent findings` — what the corpus knows that no single rotation knew.
- `Evidence arcs` — chronological links across entries that support each
  finding.
- `Rejected near-patterns` — tempting syntheses that did not clear the bar.
- `Routing decisions` — destination and status for each finding.

    Findings then route through the ordinary destinations: `distilled.md`, the
    pending-graduations register, host pattern instances, ADRs, PDRs (including
    `pdr_kind: pattern` for ecosystem-agnostic abstractions), rules, skills,
    or permanent docs. Source archived field notes are evidence; do not rewrite
    them.
6b. **Archive finished continuity history (graduate, then archive).** For each
    continuity surface, journal-shaped record or register that carries finished
    history above its live state, run `continuity-practice.md` §Disposition of
    Continuity Surfaces: per entry, live or finished; the behaviour-changing
    finished entries graduated and their homes read back; the finished range
    moved whole to `archive/<surface>-YYYY-MM-DD.md` beside the surface (a
    letter suffix for a second archive that day; never overwrite one) and
    proven byte-identical against the committed blob (the comparison takes the
    archive's body, after any frontmatter of its own; finished ranges that are
    not contiguous move whole in file order with nothing between them and are
    compared with the same ranges cut from the pre-move blob (the surface as
    committed at `HEAD` before the move) and joined in that order; no whole-file
    snapshot is written, because that commit, the move commit's parent, holds
    the whole pre-curation file); the runbook's token and
    neighbour checks run; the live surface left with its live state and a
    one-line pointer. This is the trigger the continuity surfaces lacked
    until 2026-09-17, when only the field notes had one. Archiving happens only after
    full processing, never as a means to tick a box (owner, 2026-09-19): never
    archive uncurated content, never shard, and a fitness readout is a reason
    to read the surface, never a reason to move it.
