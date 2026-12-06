# Graduate: step 3a, the gates on moving comms events to the archive

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 3a, before any comms event is moved to the archive, and before a declared watermark is trusted.

3a. **Comms-event rotation is a class-tiered, extraction-gated archive
    pass** (PDR-094 v4, owner-worded 2026-07-26: full extraction first —
    the archive then exists to ENABLE future mining, never as a hedge;
    ADR-199 carries the host phenotype). Retention lives in the durable
    homes the extraction wrote; the raw source then archive-moves to
    `comms-archive/` as obligation-free mining substrate. **The archive
    changes nothing about the extraction bar** — it licenses no "later"
    and no thinner sweep; a pass leaning on the archive's safety to lower
    extraction quality has failed the gate. Movement is gated three ways
    and these gates are non-negotiable:

- **Watermark gate (PDR-094 operative gate, pass-level):** an event
  moves only when a recorded absorption sweep covers it — the
  consolidation pass's own record states "swept through T" (the same
  shape as a field-notes rotation record), and only events with
  `created_at ≤ T` AND past their class window move. Bulk
  routine/noise classification on **title genre alone is never
  sufficient**; a sweep body-reads a sample plus every over-length body
  (the `3cc1fb93` falsifier). A quarantined event is named individually
  and stays live until resolved. No per-event disposition ledger — the
  pass record and the homes are the record
  (`permanent-doc-is-the-consolidation-record`); the retired ledger is
  the machinery that once made a loss-free move read as impossible.
- **Provenance gate (Invariant 3):** the pre-move provenance check
  (the agent-tools workspace's `comms-provenance-check` script) must
  report 0 violations — no event cited in a permanent doc leaves the
  live stream without inline-quote or digest coverage.
- **Class tiers (movement schedules):** heartbeat 48h (cadence aggregate
  extracted once, first), coordination/directed 7d,
  diagnostic/test/noise immediate-after-body-read, research-precious
  only once graduated. The windows are hygiene targets, not
  drain-health-derived bounds (Invariant 4). Nothing in-window moves,
  absorbed or not — the live stream is the working coordination surface.

    A pass record's moves and watermarks are facts about the checkout that ran them: the
    instance tier is untracked by design (ADR-199), so a tracked record declaring 4,420
    moves and a 2026-08-14 watermark (the 2026-09-02 pass) read true on its own checkout
    while a second checkout still held the 537 substantive and 2,034 heartbeat events
    unmoved (2026-09-06) — stale-capture-wins one layer down. Before trusting a declared
    watermark on the reading checkout, recompute the live and archive counts there and run
    the moves under the three gates again; the record proves homing, never another disk.
    Sample composition, from measured yield: the 2026-09-02 full body-read of 496
    post-watermark events found zero un-homed signals; the 2026-09-06 full read of 218
    (about 120k tokens) found eight, all on lane-closed events (follow-up pointers with no
    tracked home) and owner-word events. The body-read sample therefore always includes
    every lane-closed, owner-word and directed event beside every over-length body, and the prior
    pass's yield sizes the next pass's depth; this shapes the sample and lowers no bar.
    Broadcast a one-line rotation notice before each batch (live watchers
    see benign ENOENT on mid-batch files; the notice classifies it). The
    archive is NOT a buffer: it appears in no drain inventory and is never
    owed curation — mining it is a deliberate research act (PDR-122
    pipelines). `shared-comms-log.md` is a generated recent-view artefact
    (regenerate when comms-state writes make it necessary), untracked —
    provenance attaches to the events' quotes/digest, never to the rendered
    log. The `comms-archive-move` harness needs only its per-event ledger
    replaced by the watermark (MCP-185); until that lands, a curator pass
    runs the gates above by hand and moves with the notice posted.
