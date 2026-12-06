# Graduate: steps 7c and 7d, the thread-register and collaboration-state audits

Part of [the `graduate` skill](../SKILL.md). Read this at steps 7c and 7d, when auditing the thread register, or claims, commit intents, conversations and escalations.

   **7c. Audit thread-register freshness** <a id="thread-register-freshness"></a> (Family-A Class-A.2 operational layer per [PDR-029](../../../../.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md), as amended 2026-04-21 to make documentation-first the canonical shape). Walk these six checks over the thread identity register. Each check is performed by reading markdown from authoritative sources — no code, no platform-specific tooling. Findings surface as a numbered list for owner action; the audit itself does not mutate surfaces.

   The six checks:

   1. **Stale `last_session`** — for every active thread listed in [`.agent/memory/operational/repo-continuity.md § Active threads`](../../../../.agent/memory/operational/repo-continuity.md#active-threads), open the thread's next-session record and compute today's date minus each identity row's `last_session`. Flag any identity row on a still-active thread where `last_session` is older than 14 days (the `IDENTITY_STALENESS_DAYS` threshold named in PDR-029).
   2. **Orphan threads** — flag any active thread whose `Participating agent identities` table is empty.
   3. **Missing required identity fields** — flag any row missing one of `agent_name`, `platform`, `model`, `session_id_prefix`, `role`, `first_session`, `last_session` (per the PDR-027 identity schema).
   4. **Duplicate identity rows** — flag any thread where two rows share the same platform + model + `agent_name` tuple (additive-identity violation per PDR-027 — two visits should have coalesced into one row with an updated `last_session`, not accumulated).
   5. **Thread tables ↔ next-session record correspondence** — for every thread listed in `§ Active threads`, confirm a file exists at the declared `Next-session record` path (canonical `threads/<slug>.next-session.md`), and for every thread listed in `§ Paused Threads`, confirm its file is under `threads/paused/`. Compare each table with its folder by name in both directions. Flag any mismatch, and flag any record or row whose own text says the thread is retired while it sits in a live folder or table.
   6. **Retired-record banner hygiene** — checks 1–5 verify that *live* threads (active or paused) have well-formed records; this check covers the *retired* case. For every `*.next-session.md` file under [`threads/`](../../../../.agent/memory/operational/threads/), confirm the thread appears in either [`repo-continuity.md § Active Threads`](../../../../.agent/memory/operational/repo-continuity.md#active-threads) or `§ Paused Threads`. A record present on disk but absent from **both** indexes is a retired or completed thread (its work has concluded — e.g. a merged single-PR closure thread). Flag any such record whose top lacks a **retirement banner** per the convention in [`threads/README.md`](../../../../.agent/memory/operational/threads/README.md#retirement-banner-convention) (a leading blockquote naming the retired/completed state, the conclusion date, and where the work concluded). Unlike checks 1–5, this check's remedy is a small edit: apply the missing banner as a follow-on consolidation diff (the same way 7d's archival edits land), not merely a flag — a retired record left unbannered silently reads as live to the next agent who opens it.

   Record each finding as `[thread-slug-or-path]: <observed state> (<what the rule says it should be>)`. Present the aggregated list to the owner at consolidation close. The audit's enforcement force is that this step is part of this workflow (`graduate`) — any agent running the consolidation ritual is obligated to walk the six checks, not remember them. The "do not silently skip" posture is the same authority as earlier steps (7a ADR/PDR scan, 7b graduation application).

   <a id="stale-claim-audit"></a>**7d. Audit collaboration state for protocol observability.** The
   `active-claims.json`,
   `closed-claims.archive.json`,
   and
   [`conversations/`](../../../../.agent/state/collaboration/conversations/) plus
   [`escalations/`](../../../../.agent/state/collaboration/escalations/) surfaces are
   signal-like state plus durable lifecycle history. The audit reports the
   live protocol state before archiving stale entries. Findings are
   informational unless they identify malformed state.

   1. **Active-claim snapshot**: read
      `.agent/state/collaboration/active-claims.json`. For every
      entry, compute `staleness_threshold = claimed_at + freshness_seconds`
      (default `freshness_seconds` is 14400 = 4 hours). Use `heartbeat_at`
      in place of `claimed_at` if present and more recent. Report
      `[active] <claim_id> <thread> <agent_name>: fresh|stale; areas=<n>`.
      If any area is `git:index/head`, mark it as a commit-window claim.
   2. **Intent-to-commit snapshot**: read the per-intent commit-queue store
      beside the claims file (`commit-queue/` under the coordination home,
      one machine-local file per intent since registry schema 1.4.0;
      `pnpm agent-tools commit-queue list` is the view). Every entry the
      view shows is live: a TTL-expired intent is read as absent and swept
      by the next queue write (ephemera by the QUEUE-LOCAL owner ruling), so
      the snapshot never meets one and reports no stale leg. For every entry
      report `[intent] <intent_id> <claim_id> <phase> live; files=<n>;
      expires_at=<iso>`. If an entry is in `queued`, `staging`, or
      `pre_commit`, mark it as an active advisory commit-turn signal;
      `queued_seq` carries the FIFO order. `abandoned` entries are cleanup
      signals, not blockers. Do not clear them unless this consolidation
      deliberately records the cleanup and cites evidence.
   3. **Stale entries**: any claim where `staleness_threshold < now()`.
      Move each stale entry to
      `closed-claims.archive.json`,
      preserving the entry verbatim and adding `archived_at` plus
      `closure.kind: "stale"`, `closure.closed_at`, `closure.closed_by`,
      `closure.summary`, and one or more `closure.evidence[]`
      references. Remove the entry from `active-claims.json`. Archive, do
      not delete — conversation files, field notes, and
      shared-communication-log entries may cite archived `claim_id` values
      permanently. A stale commit-window claim is a high-signal interrupted
      staging/commit attempt; archive it as stale and surface the summary.
   4. **Unclosed-but-fresh entries**: any claim whose agent has not
      registered a subsequent thread-record entry (no `last_session`
      update in the matching `<thread>.next-session.md` since
      `claimed_at`). This is *informational only* — possible crash, not a
      block. Surface to the owner as `[<claim_id>] <agent_name>: claim
      open since <claimed_at>; no thread-record activity since`. The agent
      is not stranded by a peer's silent failure to close a claim; the
      stale-archive pass cleans up at the next staleness threshold. Fresh
      commit-window claims are stronger liveness signals than normal area
      claims and should be surfaced before any consolidation commit.
   5. **Explicit and owner-forced closes**: ordinary session close should
      already have archived the claim with `closure.kind: "explicit"`.
      Owner-directed cleanup uses `closure.kind: "owner_forced"` and
      cites the owner direction as evidence. Report recent closures as
      `[closed] <claim_id> <kind> <closed_at>: <summary>`.
   6. **Decision-thread snapshot**: scan
      `.agent/state/collaboration/conversations/*.json`. Report
      `[decision-thread] <conversation_id> <status> <thread>: <title>`.
      Open threads whose latest entry is more than 7 days old are stale
      unresolved threads; surface them as owner-review noise, not blockers.
      Open threads with a `decision_request` and no later `decision` or
      `resolution` are unresolved decisions.
   7. **Sidebar snapshot**: within each open conversation, group
      `sidebar_request`, `sidebar_message`, and `sidebar_resolution`
      entries by `sidebar_id`. Report
      `[sidebar] <conversation_id>#<sidebar_id>: open|resolved|declined|expired|escalated|stale`.
      A sidebar is stale when the latest entry for that `sidebar_id` is not
      a `sidebar_resolution` and the latest request's `expires_at < now()`.
      Stale sidebars are owner-review signals, not automatic closures.
   8. **Joint-decision snapshot**: within each open conversation, group
      `joint_decision` and `joint_decision_acknowledgement` entries by
      `joint_decision_id`. Report
      `[joint-decision] <conversation_id>#<joint_decision_id>: <latest-state>; ack=<complete|missing|declined|overdue>; evidence=<present|missing>`.
      A proposed joint decision with no acknowledgement after `ack_due_at`
      is overdue. A `complete` joint decision without evidence is malformed.
      A `role_handoff` without `handoff_to` and evidence or `next_action`
      is malformed. Unacknowledged proposals are not settled commitments.
   9. **Escalation snapshot**: scan
      `.agent/state/collaboration/escalations/*.json`. Report
      `[escalation] <escalation_id> <status> <thread>: <title>`.
      Every escalation must reference `conversation_id` and
      `originating_entry_id`. A closed escalation must cite
      `resolution_conversation_entry_id`; that entry is the durable
      decision authority. Escalation files are live unresolved case
      records, not report mirrors and not final decision records.
   10. **Evidence-bundle check**: for non-trivial protocol claims in plans,
      claims, or decision threads, confirm the artefact names a claim
      statement, claim class, evidence references, verification status, and
      next action / owner. Missing fields surface as
      `[evidence-bundle] <path-or-id>: <missing field>`.
   11. **Schema validation**: confirm `active-claims.json` parses as JSON
      and conforms to
      [`active-claims.schema.json`](../../../../agent-tools/src/collaboration-state/schemas/active-claims.schema.json).
      Confirm `closed-claims.archive.json` parses as JSON and conforms to
      [`closed-claims.schema.json`](../../../../agent-tools/src/collaboration-state/schemas/closed-claims.schema.json).
      Confirm each conversation file parses as JSON and conforms to
      [`conversation.schema.json`](../../../../agent-tools/src/collaboration-state/schemas/conversation.schema.json).
      Confirm each escalation file parses as JSON and conforms to
      [`escalation.schema.json`](../../../../agent-tools/src/collaboration-state/schemas/escalation.schema.json).
      Malformed JSON or schema violations surface as
      `[<file>]: <validator output>` for owner review. There is no
      automated validation tooling at this surface (per the source plan's
      files-first non-goal); the audit relies on the consolidator running
      `node -e 'JSON.parse(...)'` or a similar inline check.

   Findings surface alongside the 7a–7c findings; archival edits land as
   normal consolidation diffs. New cross-thread coordination signals
   (e.g. an unclosed claim from an agent on another thread) flow up to
   `repo-continuity.md § Active threads` if they affect another thread's
   next safe step.
