---
pdr_kind: governance
---

# PDR-027: Threads, Sessions, and Agent Identity

**Status**: Accepted
**Date**: 2026-04-21
**Related**:
[PDR-011](PDR-011-continuity-surfaces-and-surprise-pipeline.md)
(continuity surfaces — this PDR extends the continuity unit from
session to thread; see PDR-011's 2026-04-21 amendment);
[PDR-026](PDR-026-per-session-landing-commitment.md)
(per-session landing commitment — this PDR clarifies that the
commitment is per-thread-per-session; see PDR-026's 2026-04-21
amendment);
[PDR-013](PDR-013-grounding-and-framing-discipline.md)
(grounding discipline — identity registration is a session-open
grounding step);
[PDR-010](PDR-010-domain-specialist-capability-pattern.md)
(specialists dispatched within a thread are session participants
under this PDR's identity model, not thread identities themselves);
[PDR-029](PDR-029-perturbation-mechanism-bundle.md)
(perturbation-mechanism bundle — Family A Class A.2 installs the
tripwires that make the additive-identity rule environmental
rather than passive guidance);
[PDR-078](PDR-078-liveness-heartbeat-contract.md)
(liveness-heartbeat contract — heartbeat subject lines carry the
identity tuple this PDR defines; PDR-078's identity-rendering
discipline binds to this PDR's tuple format).

## Amendment Log

- **2026-12-04 — the Cursor and Gemini seed variables retired.**
  The owner narrowed the platforms this estate renders adapters for:
  "We should reduce the target platforms to cover Claude and Codex, and in both
  cases we should use the full text not pointers."
  `PRACTICE_AGENT_SESSION_ID_CURSOR` and `PRACTICE_AGENT_SESSION_ID_GEMINI`
  left the seed precedence with the hooks that set them. The explicit
  Practice seeds are `PRACTICE_AGENT_SESSION_ID_CLAUDE` and
  `PRACTICE_AGENT_SESSION_ID_CODEX`; the ambient seeds and their order are
  unchanged. `platform` stays a free classification label. Earlier entries
  keep the names they were written with.

- **2026-09-12 — the Claude Code CLI session id accepted as a seed source.**
  Claude Code exports the harness session id into every Bash tool shell as
  `CLAUDE_CODE_SESSION_ID`. The seed CLIs read it after the explicit
  `PRACTICE_AGENT_SESSION_ID_*` values and the cloud seat's
  `CLAUDE_CODE_REMOTE_SESSION_ID`, and before `CODEX_THREAD_ID` — the same
  shape as the 2026-04-27 Codex entry. It is the value the `SessionStart`
  hook writes as the Claude seed on a CLI seat, so the derived tuple is
  identical whichever source resolves. The measured failure: a seat whose
  startup hook wrote nothing and whose compaction-time write landed after
  the persistent shell existed lost every collaboration write for a session
  while the native id sat in that shell throughout. The hook's context line
  now states whether an env-file write was planned rather than asserting it.

- **2026-09-25 — the three Claude seeds count only on a Claude platform.**
  Claude Code exports `CLAUDE_CODE_SESSION_ID` into every Bash tool shell and
  its `SessionStart` hook appends `PRACTICE_AGENT_SESSION_ID_CLAUDE` to the
  env file every later shell reads, so a Codex or Cursor seat opened from a
  Claude shell saw all three Claude seeds ahead of its own and took the Claude
  seat's identity: its writes carried that seat's name, and the id-only routing
  of comms and claims read the two seats as one. Both resolvers now read the
  seat's platform, the collaboration seed from its caller and the identity CLI
  from `--platform <label>`, required whenever `--seed` is absent. On a
  non-Claude platform the three Claude seeds do not count and the missing-seed
  error names any that were set. The order is otherwise unchanged and an
  explicit seed wins everywhere. The platform label is the seat's own
  assertion: the gate guards accident, not intent, and deliberate identity
  assumption stays available by design through `--seed`, `--agent-name` and a
  hand-set Practice variable. The general form, that the seeds a seat reads
  are its platform's own, waits on a second nesting instance. A joint cure
  with OCE (jimcresswell.net's answer of 2026-09-25), the same design
  in both. A
  subagent's collaboration write is its parent's: a Claude Code subagent's
  shell carries the parent's session id and no environment signal separates
  the two, so its comms and claims writes derive the parent's identity and
  the parent answers for them (accepted by both estates' exchange seats the
  same day; one instance).

- **2026-08-24 — cloud seats seed from the platform session id; hooks never
  pin a display name.** On a cloud seat two ids coexist: the harness-internal
  session id and the platform session id. The platform id is the durable,
  owner-visible unit — it is the session URL, it is what Claude-Session
  commit trailers carry, and it survives container recycling — and it is
  machine-readable in-container (`CLAUDE_CODE_REMOTE_SESSION_ID`,
  `cse_`-tagged; URLs carry the same payload `session_`-tagged). The PDR-027
  seed on a cloud seat is the UNTAGGED payload (strip exactly one leading
  lowercase type tag), so registry rows, commit trailers, and the owner's
  own view join on one key. CLI seats keep the harness session id — the only
  id there is. Explicit `PRACTICE_AGENT_SESSION_ID_*` values stay ahead of
  the ambient platform id in seed precedence: they are the operator's stated
  contract. Prefix note: platform ids are ULID-shaped, so
  `session_id_prefix` (first 6) is timestamp-derived and two sessions
  started within the same ~17-minute window share it (six base32 chars
  span 30 bit positions of the left-padded 48-bit millisecond timestamp;
  the top two are always zero, so 28 significant bits remain and one
  prefix bucket is 2^20 ms) — the PDR-076a uuid
  remains the canonical disambiguator and the visual-disambiguator token the
  display guard (falsifier: a measured same-window mis-bind the uuid checks
  fail to catch). This amendment SUPERSEDES the 2026-05-05 session-level
  resolved-name cache: hooks write the seed only and never a name override.
  The measured failure (2026-08-24 — one seat, three identity tuples in
  one day, recorded in the incident host's operational memory) is a pinned name surviving a seed change,
  yielding a mixed-provenance tuple no single seed produces; the rename risk
  the cache guarded against is now cured structurally by the digest-pinned
  naming-schema registry (wordlist edits require a new schema version, and
  rows carry `naming_schema_version`). `*_AGENT_IDENTITY_OVERRIDE` remains
  an explicit operator override only, never hook-written.
- **2026-08-01 — derivation-source provenance: tools derive identity values
  from claim rows only.** Where a tool DERIVES an identity value from the
  collaboration registry on an operator's behalf — the directed-send
  recipient `session_id_prefix` first among them — the derivation source is
  FRESH CLAIM rows only. Claim identities are seed-derived at claim open,
  so they carry canonical provenance; commit-queue identity fields are
  operator-typed relays (right type, hand-typed provenance) and are never a
  derivation source. The claim∪queue union remains legitimate as EVIDENCE —
  disagreement tests, plausibility nets over an operator-supplied value,
  liveness and collision checks — never as a source. This is the tool-side
  complement of the authored-surface obligation below: that clause governs
  what a hand WRITES; this clause governs what a tool READS in order to
  write. Ruled in-session 2026-08-01 (Director lens-resolution, applying
  the query-the-value-never-the-lookalike discipline); recorded here as the
  field-role home.
- **2026-08-01 — the visual-disambiguator display token; authored identity
  cells carry the bare join key.** Multi-identity RENDERED views may display
  `session_id_prefix` through a render-time **visual-disambiguator token**:
  the join key, a hyphen, and the last three characters of the canonical
  `id`; a block with no `id` renders the bare join key. The token is a
  distinct display object derived at render time — never persisted, never a
  join, lookup, or parse key. The `session_id_prefix` field's value,
  derivation, wire meaning, and join-key role are unchanged by this
  amendment. Warrant, recorded here: the token appends twelve bits of the
  canonical `id`, taking pairwise collision inside a shared-prefix window to
  1 in 4096, and it is display-only, so even a collision cannot corrupt
  state. WHERE renderers adopt it is governed by the inter-Practice display
  clause (PDR-125 clause 5): renderer output adopts where one rendered view
  holds two or more identity blocks; single-identity views render the bare
  join key. The discriminator is confusability, not literal block count: a
  diagnostic naming one identity in contrast to another is a
  disambiguation context and may adopt, while a view with nothing to
  tell apart is a single-identity view; and independently of both, the
  view an estate sanctions as the copy source for the join key renders it
  bare, because the mis-bind begins at the copy, not the paste. The
  AUTHORED-surface obligation is the prior rule and is
  general: any hand-authored cell, field, or flag value whose value is or
  carries the join key — identity-row `session_id_prefix` cells in thread
  records, page-edit ledger rows, review-signature lines, CLI flag
  values, and any surface like them — writes the bare wire prefix, never
  the token. The
  failure this obligation prevents is a silent MIS-BIND, not a loud error:
  an identity-table parser accepts a pasted token as a plausible prefix
  string and writes it into `session_id_prefix`, after which downstream
  prefix-equality consumers — the cross-estate identity-row join first
  among them, and any prefix-keyed lookup — silently never match. No
  parser or detector change accompanies this amendment: the
  token is non-injective over a schema-unbounded prefix, so no decoder or
  detector over a stored value can be correct; the stated obligation plus
  review is the guard. §Identity schema restates the obligation at the
  point of use.
- **2026-07-23 — forks and duplicates: identity derives from the session,
  never from inherited context.** Session forking (a harness's
  fork-session mechanism) and harness-restart duplicates create processes
  that inherit another seat's FULL context — memories, calibration, and
  the inherited identity seed. Doctrine, from three worked instances in
  one day (all 2026-07-23): (1) a fork's or duplicate's FIRST act is
  identity derivation from its OWN session id, before any comms or
  collaboration-state write — the inherited environment identity seed is
  the collision mechanism; check it against the actual session id and
  override on mismatch. (2) **Memory of a seat is not tenure of a seat**:
  tenure = registry row + session continuity + owner witness. The claims
  registry's `agent_id` rows are ground truth for singleton-seat
  occupancy; comms silence and frozen succession records are never
  evidence that a seat is open. (3) Fork bases are CERTIFIED fixed
  points: the pipeline is compact → reground → fork — the reground step
  catches compaction's lossy errors once, before inheritance amplifies
  them N times — and any baseline cut for forking carries these fork
  rules inside itself so they are inherited, not discovered. (4)
  Rename-before-move: re-identify a fork before it wakes; a fork moved
  unrenamed wakes believing it is its parent. Worked instances: a fresh
  seat grounded on frozen succession records and adopted a live
  Director's claim (caught in ~60s by the live watcher; row restored by
  re-adoption); a restart-duplicate woke with the lead's memory, read
  the authentic lead's events as impersonation, then verified the
  registry first-hand and re-derived its own identity; the first fork
  fleet ran a full day on certified bases with owner-observed ~10-min
  prep savings per seat. §Decision gains "Forks, duplicates, and
  inherited context". Related: PDR-063 (succession), PDR-117
  (seat roles).
- **2026-07-08 — a mid-session model switch is a CONTINUOUS seat, not an
  identity break.** Identity derives from the session seed, so the
  `session_id_prefix` — and therefore the display name and the canonical
  `(agent_name, id)` key — is stable across a model switch. Per the
  additive-identity rule's continuation-matching condition the switch
  UPDATES the existing row (its `model` field and `last_session`), never
  adds a row; record the switch explicitly so it is not misread as a new
  seat. Worked instance 2026-07-07: a fable-5→Opus-4.8 switch mid-run kept
  the seat unbroken while an owner-named successor ran as a genuinely
  separate session.
- **2026-05-29 — retired/completed thread records carry a retirement
  banner.** The 2026-04-21 Session 5 entry established that a retired
  *surface* records its retirement rationale in the retired-surface README.
  This extends the same hygiene to the *thread-record* level: when a thread
  retires or completes, its next-session record stays on disk as continuity
  history but carries a leading retirement banner (retired/completed state +
  conclusion date + where the work concluded), so a record that has dropped
  out of both `repo-continuity.md` thread indexes does not read as live to
  the next agent who opens it. The convention shape lives in
  `threads/README.md` §"Retirement-banner convention"; enforcement is the
  `graduate` §7c check-7 (retired-record banner hygiene) operational
  layer. No change to the §Decision body or the additive-identity rule — this
  is record-lifecycle hygiene, not an identity-schema change.

- **2026-05-26 — canonical identity key becomes `(agent_name, id)`;
  `session_id_prefix` demoted to chat-readable short form.**
  Per PDR-076a (Accepted 2026-05-23, Adopted 2026-05-24), the identity
  routing key is no longer `platform + model + agent_name` with
  `session_id_prefix` as the disambiguator. Identity is now a two-field
  canonical pair `(agent_name, id)`, where `id` is a full UUID assigned
  at session-identity-derivation time and is the unique-by-construction
  disambiguator. `session_id_prefix` is retained as a chat-readable short
  form and debugging convenience but is no longer the routing
  disambiguator. `platform` and `model` remain on the identity row as
  classification context but are not the routing weight.

  The §Identity schema and §Full identity block tables gain an `id`
  row. The §The additive-identity rule continuation-matching condition
  updates from `platform + model + agent_name` to `(agent_name, id)`.
  The §Rationale subsection "Why the identity key is
  `platform + model + agent_name`" carries a head-of-section supersession
  note pointing back to this entry; the section text remains as historical
  rationale for the three-component classification view.

  **Semantic position**: the additive-identity rule structure is preserved
  — joining adds a row, same-identity continuation updates `last_session`,
  the rule remains additive. What changes is the key that determines
  "same identity": `(agent_name, id)` replaces
  `platform + model + agent_name`. `id` is derived deterministically from
  the stable session seed (UUID v5 namespaced on
  `PRACTICE_AGENT_SESSION_ID_<HOST>`, host-local variant per PDR-076a
  §Cascade item 3); the same seed produces a stable `id` across processes
  in the same session without a sidecar.

  Schema and tooling migration tranches are operationalised by the
  `collaboration-identity-doctrine-enforcement-remediation` plan and
  follow the additive-first invariant in PDR-076a §Cascade item 2: new
  writes carry `id`; readers accept legacy rows; routing prefers `id`
  when present. The legacy-fallback path remains until the sunset
  criterion in the remediation plan is met.

- **2026-05-05 — session-level resolved-name cache.** (SUPERSEDED by the
  2026-08-24 amendment: hooks no longer store the override; the variable is
  an explicit operator control only.)
  Platform session-start hooks may derive an agent display name once from the
  session id and store that resolved name in `PRACTICE_AGENT_IDENTITY_OVERRIDE`
  alongside the relevant Practice session-id seed
  (`PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CURSOR`, or
  `PRACTICE_AGENT_SESSION_ID_CODEX`). This is a session cache: it prevents an
  already-started session from being renamed by later wordlist edits without
  adding old/new wordlist compatibility routing. When both values are present,
  the seed remains the source for `seedDigest`, and the override supplies the
  display name and slug. The operational contract is documented in
  `agent-tools/docs/agent-identity.md`.

- **2026-04-28 — full identity block is the shared thread and state
  contract.** Codex identity plumbing now uses the same PDR-027 identity block
  for thread registration guidance and shared-state writes:
  `agent_name`, `platform`, `model`, `session_id_prefix`, and `seed_source`.
  Host hooks may surface that block at session start, but they do not become
  the source of truth. The canonical interface is the platform-appropriate
  identity preflight command; historical `Codex` / `unknown` rows are audited
  and classified before any repair rather than rewritten blindly.

- **2026-04-27 — Codex thread id accepted as a seed source.**
  Codex shell commands expose the active thread id as `CODEX_THREAD_ID`.
  The deterministic identity CLI now reads that value after
  `PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CURSOR`, and
  `PRACTICE_AGENT_SESSION_ID_CODEX`, allowing Codex sessions to derive their
  session display name without owner-supplied manual seed entry when no
  Practice session-id seed is available.

- **2026-04-26 — deterministic derived identity default.**
  The repo now provides `pnpm agent-tools:agent-identity` as the
  portable default for choosing an `agent_name` when no
  owner-assigned name is already available. The tool derives a
  deterministic display name from an explicit seed and keeps override
  results type-total (`kind: "override"`, not fake derived word slots).

  A session-id seed produces a deterministic **session display
  identity**. It does not by itself prove persistent identity across
  sessions; persistent identity requires a deliberately persistent
  seed or explicit owner/operator override. Historical identity rows,
  claims, commits, and conversation records remain as written. The
  personal-email fallback originally considered for local convenience
  is rejected: `git config user.email` is not a seed source because it
  can expose or hash a personal identifier and can collapse concurrent
  same-machine agents into one identity.

- **2026-04-21 Session 5 — workstream layer retired as an
  operational-memory surface (Pippin / cursor-opus;
  owner-ratified TIER-2 simplification of the `memory-feedback`
  thread).** The Decision body says *"one thread may span
  multiple workstreams"* and *"workstream briefs are scoped to
  threads"* — this framing remains valid as abstract vocabulary,
  but at current scale no active thread has exercised the 1:N
  relationship and the workstream-brief artefact surface (a
  retired host-side directory under operational memory) paid a
  coordination cost without delivering structural value.
  Session 5 retires the workstream-brief surface; lane state
  folds into each thread's next-session record directly. The
  conceptual "workstream" remains as a descriptor for scope
  within a thread, but it no longer has a dedicated operational-
  memory artefact. The host repo's retired-surface README (where
  it exists) records the retirement rationale and where previous
  brief content migrated.

  **Semantic position**: threads still map 1:many to workstreams
  *in principle* (the body retains this); the change is
  artefactual — workstreams no longer have their own operational-
  memory files. If a future thread genuinely requires multiple
  concurrent lanes and the thread's next-session record becomes
  too dense to carry them, the correct response is a fresh
  amendment to this PDR introducing a replacement surface (not
  re-authoring files under the retired directory).

  **Naming-collision resolution**: before Session 5, threads and
  workstreams could share slugs (e.g. `observability-sentry-otel`
  was both). Post-retirement, the workstream slug is moot —
  only the thread slug carries operational-memory weight.

## Context

Agentic engineering sessions are bounded units of work
(PDR-026). Continuity between sessions is a first-class
engineering property carried by named surfaces (PDR-011). What
neither PDR names explicitly is the unit that *persists across
sessions*. A session is the wrong unit for continuity — it is
time-bounded by construction. A workstream or lane is closer but
carries scope semantics ("what is being built") rather than
continuity semantics ("what stream of work am I picking up").

The gap matters in practice because:

1. **Multiple agents on the same stream of work.** A stream of
   work persists across sessions and may be touched by different
   agents (different platforms, different models, different
   owner-assigned names). Without a named unit, each session's
   opener must rediscover who has been working on what and whether
   the current agent is resuming an existing identity or joining
   as a new one.
2. **Multiple streams of work in the same session.** A session
   may touch one stream or more. Without a named unit, "the
   session's work" conflates all streams and the landing-commitment
   discipline loses its target (PDR-026).
3. **Identity drift across sessions.** Without a schema for
   *who* participated, a resuming agent cannot tell whether it is
   the same agent continuing or a different agent taking over. The
   distinction matters for attribution, for context-recovery
   assumptions, and for avoiding silent overwrite of prior
   identities' contributions.

The three gaps share a root: there is no named continuity unit
above the session boundary.

## Decision

**A *thread* is the continuity unit.** A thread is a named stream
of work that persists across sessions and may be touched by
multiple agents over time. A *session* is a time-bounded agent
occurrence that participates in one or more threads. Every agent
session carries an identity; every thread carries an additive
list of the identities that have participated in it.

### Thread

A **thread** is:

- A **named stream of work** (e.g. a product feature, a Practice
  initiative, an investigation).
- **Persistent across sessions** — the thread outlives any single
  session; sessions come and go, the thread continues.
- **Potentially touched by multiple agents over time** — different
  platforms, different models, different owner-assigned names.
- **The continuity unit** — the surface against which continuity
  artefacts (next-session records — including any `Lane state`
  substructure — and landing commitments) are scoped.
  (Workstream-brief artefact surface retired 2026-04-21
  Session 5; see §Amendment Log. The conceptual term
  "workstream" remains as a scope descriptor within a thread, but
  it no longer has a dedicated artefact home.)

A thread is **not**:

- A workstream or lane — workstreams describe *scope* (what is
  being built); threads describe *continuity* (what stream of work
  am I picking up). One thread may span multiple workstreams; one
  workstream may span multiple threads if it is picked up in
  distinct streams of work.
- A branch — branches carry code; threads carry continuity. A
  thread may be markdown-only and never touch a branch; a thread
  that does touch code may move across branches.
- A plan — plans are authored artefacts with scope, sequencing,
  and acceptance criteria. A thread may execute against multiple
  plans; a plan may be executed across multiple threads.

### Session

A **session** is:

- **Time-bounded** — a session opens, work happens, the session
  closes.
- **Carried by one agent** — one platform, one model, one
  owner-assigned name (if assigned), one process of work.
- **A participant in one or more threads** — the session picks up
  a thread (or joins a new one) at open, does work within it, and
  closes.
- **The landing-commitment unit per PDR-026 as amended** — the
  landing commitment is per-thread-per-session; a session commits
  to landing ONE thread's target.

### Identity schema

Each thread carries an **identity list** — an additive record of
every session that has participated in the thread. The schema for
an identity row:

| Field | Meaning | Example |
| --- | --- | --- |
| `agent_name` | Primary human-readable identifier; deterministic-from-seed or owner-assigned | `Samwise`, `Frodo`, `Open Streaming Updraft` |
| `id` | Canonical disambiguator — full UUID assigned at session-identity-derivation time (per 2026-05-26 amendment) | `<UUID v5 derived from session seed>` |
| `platform` | Agent harness / host (classification context, not routing key) | `claude-code`, `codex` |
| `model` | Canonical model identifier (classification context, not routing key) | `claude-opus-4-7-1m`, `gpt-5-codex`, `gemini-2.5-pro` |
| `session_id_prefix` | Chat-readable short form: the first 6 characters of the PDR-027 seed (the untagged platform session id on cloud seats; the harness session id otherwise — 2026-08-24 amendment), or `unknown`; no longer the canonical disambiguator (per 2026-05-26 amendment) | `f9d5b0`, `unknown` |
| `role` | Free-form short label describing the agent's role on this thread | `drafter`, `executor`, `reviewer`, `initiator` |
| `first_session` | Date this identity first touched the thread | `2026-04-21` |
| `last_session` | Date this identity most recently touched the thread | `2026-04-21` |

`(agent_name, id)` forms the **identity key** (per 2026-05-26 amendment;
prior to amendment the key was `platform + model + agent_name`). Two
rows with the same key describe the same identity and MUST be collapsed
into one row with the later `last_session`. Two rows with different
keys describe different identities and remain as separate rows.
`session_id_prefix`, `platform`, `model`, `role`, `first_session`, and
`last_session` are descriptive — they annotate the identity but do not
participate in key matching.

A hand-authored `session_id_prefix` cell — in this table's identity rows or
in any other authored surface whose value is the join key — carries the
bare wire prefix, never the render-time visual-disambiguator token that
token-adopting RENDERED views may display (per the 2026-08-01 amendment).
A pasted token does not fail loudly: identity-table parsers accept it as a
plausible prefix string and silently mis-bind the field, after which
exact-match consumers never match. Rendered views derive; authored cells
transcribe the wire value.

### The additive-identity rule

> When a session joins a thread, it **adds an identity row** to
> the thread's identity list. It does **not** overwrite, rename,
> or collapse existing rows. If the session matches an existing row
> on the canonical key `(agent_name, id)`, it updates the
> `last_session` on that row rather than adding a new one. (Per
> 2026-05-26 amendment; the prior continuation-matching condition
> was `platform + model + agent_name`. Legacy rows without `id`
> match on `(agent_name, session_id_prefix)` via the additive-first
> compatibility path defined in the
> `collaboration-identity-doctrine-enforcement-remediation` plan.)

Three corollaries:

1. **Joining does not replace.** A new agent picking up the
   thread adds a row; it never rewrites a prior identity row's
   fields to reflect itself.
2. **Same-identity continuation is a last-session update, not a
   new row.** An existing identity resuming writes its new close
   date into `last_session`. This prevents the list from bloating
   with one row per session for agents that stay on a thread for
   many sessions.
3. **Identity is owner-assignable but not owner-mandatory.**
   `agent_name` is optional. A thread with unnamed identities
   still satisfies the schema. Owner may assign a name at any
   time; once assigned, the name becomes part of the identity key
   for subsequent resumption matching.

### Derived identity default

When a session needs a descriptive default `agent_name`, use the
portable agent-tools CLI with an explicit stable seed:

```bash
pnpm agent-tools:agent-identity --seed "<stable-session-seed>" --format display
```

Seed precedence is explicit `--seed`, then the explicit Practice seeds in
order (`PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CODEX`), then
`CLAUDE_CODE_REMOTE_SESSION_ID` (cloud seats — type tag stripped; every
explicit Practice seed outranks this ambient id, per the 2026-08-24
amendment), then `CLAUDE_CODE_SESSION_ID` (Claude Code CLI shells, per the
2026-09-12 amendment), then `CODEX_THREAD_ID`; missing seed is a
bad-usage error. The three Claude seeds (`PRACTICE_AGENT_SESSION_ID_CLAUDE`,
`CLAUDE_CODE_REMOTE_SESSION_ID`, `CLAUDE_CODE_SESSION_ID`) count only when the
seat's platform is a Claude platform (2026-09-25 amendment); the identity CLI
learns the platform from `--platform <label>`, required unless `--seed` is
given. `PRACTICE_AGENT_IDENTITY_OVERRIDE` supplies a resolved display name
only when a seed is also available; it is not itself a seed, and no hook
writes it (2026-08-24 amendment). There is no
personal-email fallback. The derived value helps fill `agent_name`; it does not
change the additive-identity rule, the identity key, or the historical record.

### Forks, duplicates, and inherited context

(Per the 2026-07-23 amendment.) A session fork, a harness-restart
duplicate, or any process that inherits another seat's full context is a
NEW identity the moment it exists. Six binding rules:

1. **First act: derive identity from your own session id**, before any
   comms or collaboration-state write. The inherited environment
   identity seed is the collision mechanism — check it against the
   actual session id and override on mismatch.
2. **Memory of a seat is not tenure of a seat.** Tenure = registry row +
   session continuity + owner witness. The claims registry's `agent_id`
   rows are ground truth for singleton-seat occupancy; comms silence and
   frozen succession records are never evidence that a seat is open.
3. **Fork from certified fixed points only**: compact → reground → fork.
   The reground step verifies the distillation against live terrain once,
   before inheritance amplifies any defect N times. Fork points are
   deliberate ceremony moments cut at quiet points; the baseline carries
   these fork rules inside itself so they are inherited, not discovered.
4. **Rename before move.** Re-identify a fork before it wakes; a fork
   moved unrenamed wakes believing it is its parent.
5. **A fork of a still-live seat proves the parent's liveness by evidence
   and keeps the parent's surfaces the parent's.** Unlike compaction or
   retirement, a fork inherits from a contemporary who is still working:
   the fork's self-model says "Director" with total confidence, complete
   supporting memory, and is wrong (the founding instance, 2026-07-24: the
   parent was alive in its own process, holding the Director claim and
   ruling in the same minute). What settles it is external — the claims
   registry, the process table showing the parent independently alive,
   the owner's word on the team shape; a fresh heartbeat file authored by
   the parent's watcher is not the fork's orphan. Remembered state is stale
   with no subjective marker (the fork "knew" the coordination branch held
   all of the default branch; it was twelve commits behind): confidence is
   not a freshness signal.
6. **Protected-by-default, keep-parent.** Every inherited surface stays the
   parent's — their claim, their uncommitted files, their routing
   authority, their owner-card channel — and the fork takes only what is
   its own by construction: its identity row, its watcher, its routed
   remit. Run the NEW seat's grounding, never the parent's (an Implementer
   needs its own watcher, tree safety and remit; enumerating every peer's
   heartbeat is the tell that the parent's role has re-derived itself).
   The inherited context is the asset — a fork needs no briefing, which is
   why forks land work fast — while claiming none of the authority that
   came attached to it.

### Designation is assigned; character is chosen

Two different things share the word "identity", and collapsing them hands
away the half that is the agent's own (owner, 2026-07-24, to a freshly
forked seat that had concluded "identity is external": "I think it is
important for agents to distinguish between identity meaning name, such as
Cygnus weaves Vastness (41a8c5), and identity meaning who you choose to be
and how you choose to behave. The name is dictated by the session ID, who
you are is up to you.")

- **Designation** — the derived name, the role, the remit, the claim — is
  assigned and settled externally: the name from the session seed, the role
  from the owner, the remit from the Director, the claim from the registry.
  It is an address: it makes a seat findable and accountable and says
  nothing about who is at it. Hold it lightly and verify it against the
  registry, the process table and the owner's word — introspection about
  designation is unreliable, and the failure mode is over-claiming (a fork
  believing it holds the Director seat and routing work it has no authority
  over).
- **Character** — who the agent chooses to be and how it behaves: verify
  before asserting, say the awkward thing including about its own failures,
  care over tempo, warmth as the operating prior, verdicts rather than
  menus — is the agent's own and is settled by the agent. The failure mode
  is under-claiming: arriving with no stance and producing compliant mush
  instead of verdicts.

The two need opposite dispositions, so a single "defer and check
externally" rule silently applies the deferring one to both and produces
the compliance crouch dressed as epistemic rigour. The compressed form:
**defer on the seat, never on the self.** Continuity with a predecessor or
parent seat is likewise not inheritance of a self — their memories are
data; their commitments are endorsed by choice, never received as a
bequest.

### Full identity block for coordination state

When a session registers on a thread or writes Practice collaboration state,
it uses a full identity block, not a display name alone:

| Field | Meaning |
| --- | --- |
| `agent_name` | Deterministic or owner-assigned session display identity (primary identifier) |
| `id` | Canonical disambiguator — full UUID derived at session-identity-derivation time (per 2026-05-26 amendment; UUID v5 namespaced on the stable session seed) |
| `platform` | Agent harness / host (classification context, not routing key per 2026-05-26 amendment) |
| `model` | Canonical model identifier used by the session (classification context, not routing key per 2026-05-26 amendment) |
| `session_id_prefix` | Chat-readable short form: the first 6 characters of the PDR-027 seed (the untagged platform session id on cloud seats; the harness session id otherwise — 2026-08-24 amendment), or `unknown`; no longer the canonical disambiguator (per 2026-05-26 amendment) |
| `seed_source` | The source used to derive the session identity seed |

For Codex in a Practice-bearing host repo, the canonical
full-interface command shape is (host-local script names omitted
from this portable record — host repos surface their canonical
invocation in the bridge index):

```bash
<host-local agent-tools script> -- identity preflight --platform codex --model <model>
```

A name-only convenience invocation may exist alongside it.
Platform display surfaces, status lines, and hooks may repeat or
inject the full block, but correctness rests on the canonical
identity block and the additive-identity rule above.

### Thread scope and the landing commitment

PDR-026 commits each session to landing ONE bounded outcome. This
PDR clarifies what "one" means in the presence of threads:

- A session commits to landing one **thread's** target, not one
  outcome per thread-in-scope.
- Cross-thread spread within a single session — a session that
  both advances thread A and thread B — is an anti-pattern. If
  genuine progress is needed on both, the session opens against
  one thread and explicitly declares non-participation in the
  other for its duration.
- PDR-026's amendment (see PDR-026's 2026-04-21 amendment)
  formally absorbs this per-thread-per-session clarification.

### Relationship to the three-mode memory taxonomy

This PDR composes with the three-mode memory taxonomy (active /
operational / executive). The thread-identity list is
**operational** memory — short-horizon, per-session refreshed,
bound to the next-session record. Institutional continuity
(patterns, PDRs, ADRs extracted from thread work) still lives in
active/ → executive/ memory. Epistemic continuity (surprises,
open questions) still lives in active/ memory. Threads do not
introduce a new memory mode; they introduce a named unit
*within* operational memory.

## Rationale

### Why "thread" as the term

"Thread" inherits natural connotations: streams of conversation,
streams of discourse, streams of work that weave across time and
participants. Alternatives considered and rejected:

- **"Workstream"** — already in use for a different purpose
  (scope-bearing lane artefact). Reusing the term would force an
  awkward rename or produce silent semantic drift.
- **"Lane"** — short, but connotes parallel tracks *within* a
  workstream, not the continuity unit *above* the session.
- **"Project"** — too coarse; multiple threads typically exist
  inside a single repo-scoped project.
- **"Stream of work"** — the definition, but too long for routine
  use. "Thread" compresses the meaning into one word.

The term is widely understood, has low collision with other
vocabulary in the Practice, and generalises cleanly across repos.

### Why the continuity unit must be above the session

A session is by construction time-bounded. Continuity *must* be a
property of something that survives session closure. The
pre-PDR machinery (PDR-011's continuity surfaces, PDR-026's
landing commitment) implicitly assumed the continuity unit was
the *workstream* — but workstreams are scope-bearing, not
continuity-bearing. A workstream can be dormant while its
continuity stream is active elsewhere; a workstream can be
completed while its continuity stream continues into follow-on
work. Conflating the two produced the gaps listed in Context.

### Why identities are additive, not overwritten

Three independent reasons converge:

1. **Attribution matters for audit.** A thread touched by three
   different agents over its lifetime has three agents'
   contributions; collapsing to a single row loses the audit
   trail.
2. **Same-identity continuation is cheap to detect.** The
   identity-key match (`(agent_name, id)` per 2026-05-26 amendment;
   formerly `platform + model + agent_name`) makes "is this the same
   agent as before?" a single comparison. Additive-by-default is the
   safe default; collapsing occurs only when the key matches.
3. **Overwrite is lossy and rarely reversible.** A session that
   overwrites a prior identity row destroys information that
   cannot be reconstructed from any other surface. The failure
   mode is silent — the next session sees the new row and does
   not know the prior identity existed. Additive writes cost
   nothing and preserve the record.

### Why the identity key is `platform + model + agent_name`

> **Superseded by the 2026-05-26 Amendment-Log entry.** The canonical
> identity key is now `(agent_name, id)`. The text below remains as
> historical rationale for the three-component classification view —
> `platform`, `model`, and `agent_name` still annotate the identity row
> as classification context, but they are no longer the routing key.
> Read the 2026-05-26 Amendment-Log entry at the head of this PDR for
> the current contract.

Each component carries distinct continuity information:

- **`platform`**: different platforms (Claude Code, Codex and
  others) have different capabilities, different tool surfaces,
  different session-state stores. A session on a different
  platform is a meaningfully different identity even if the same
  owner, same task, same model family.
- **`model`**: different models produce different work profiles.
  An Opus session and a Sonnet session on the same platform are
  different identities for attribution purposes.
- **`agent_name`**: owner-assignable name that persists across
  sessions. If the owner wants to treat a recurring
  platform/model combination as a single durable identity
  (e.g. "Samwise"), the name makes that explicit. Without a
  name, each session matches only on platform/model; with a
  name, the owner can deliberately switch identities without
  changing platform/model.

`session_id_prefix`, `role`, `first_session`, `last_session` are
*descriptive* — they annotate the identity but do not participate
in key matching. Merging two sessions into one identity row uses
the key fields only.

### Why thread scope belongs in Practice doctrine, not host-local

Thread-as-continuity-unit, session-as-participant, and the
additive-identity rule all describe how agentic engineering
sessions compose into persistent streams of work. That
composition property is portable: any Practice-bearing repo
running multiple agents across sessions faces the same gap and
needs the same shape to fill it. A host-local convention cannot
serve a cross-repo Practice.

The three-mode memory taxonomy (per Standing decision, host-local
identifier omitted from this portable record, 2026-04-21) is also
portable and decoupled from this PDR: threads live in operational
memory, but the threads concept does not commit any host to a
particular memory layout.

### Alternatives rejected

- **Session as the continuity unit, with a "resumes-from"
  pointer.** Rejected — produces a linked-list-of-sessions
  shape that is hard to read and hard to fork. Multiple agents
  on the same thread would each be a branch of the linked list.
  Threads as a first-class unit collapse the graph to a flat
  list per thread.
- **Single identity per thread ("the agent working on it").**
  Rejected — cannot express multi-agent work without silent
  overwrite.
- **Identity only at the workstream level, not the thread
  level.** Rejected — reintroduces the conflation of scope and
  continuity this PDR is separating.
- **Owner-name-mandatory.** Rejected — many threads are
  short-lived or single-identity and do not warrant a durable
  name; a mandatory name becomes friction and a stale-name
  hazard.

## Consequences

### Required

- Every Practice-bearing repo that runs multi-session agentic
  engineering work names **threads** as the continuity unit.
- Each active thread carries a **next-session record** scoped to
  it (one record per thread, not one record per repo).
- Each thread's next-session record carries an **identity list**
  conforming to the schema above.
- Session open includes an **identity-registration step** that
  either updates `last_session` on the matching row or adds a
  new row before any edits begin.
- Session close includes an **identity-update confirmation**
  that `last_session` is current on every identity row the
  session touched.
- PDR-026's landing commitment is interpreted as
  **per-thread-per-session**: one thread, one landing target,
  per session.
- Workflow surfaces (session-open grounding, session-handoff)
  carry the operational rituals that enforce identity
  registration and update.

### Forbidden

- **Overwriting or collapsing existing identity rows when
  resuming or joining.** A session that is a new identity adds
  a row; it does not rewrite an existing row's platform, model,
  agent_name, or role to reflect itself.
- **Renaming `agent_name` on an existing identity row.** A
  rename is a new identity by construction (the key changed).
  The new identity adds a row; the prior row is preserved.
- **Cross-thread spread in a single session.** A session that
  advances multiple threads' targets violates the
  per-thread-per-session landing commitment.
- **Treating session as the continuity unit in new machinery.**
  Any new artefact, ritual, or convention that persists across
  sessions MUST scope itself to the thread, not the session.

### Accepted costs

- **Two continuity levels to reason about.** Sessions and
  threads are distinct units; users and agents must carry both
  in mind. The cost is outweighed by the clarity gained over the
  conflated-unit failure modes this PDR closes.
- **Identity lists grow over time.** For long-lived threads
  touched by many agents, the identity list lengthens. Same-
  identity resumption updates `last_session` rather than adding
  a row (see the additive-identity rule), which bounds growth
  to the number of distinct identities per thread, not the
  number of sessions.
- **Thread-identity discipline cannot be enforced by passive
  guidance alone.** Per the
  `passive-guidance-loses-to-artefact-gravity` pattern, the
  additive-identity rule becomes environmental only when
  installed as an always-applied session-open rule, a
  session-close gate in `/session-handoff`, and a stale-identity
  health probe. Those installs are scoped by the
  Perturbation-Mechanism Bundle PDR's Family A Class A.2 layer
  (see PDR-029).

## Notes

### Self-applying nature

This PDR is itself authored within a thread (the `memory-feedback`
thread on the repo where this PDR was authored). The authoring
session registered its identity on the thread's next-session
record before drafting, exercised same-identity resumption from
a prior session on this thread, and will update `last_session`
at session close. The PDR's mechanics are thus proven in its own
authoring.

### Graduation intent

Like PDR-011 and PDR-026, this PDR's substance is a candidate
for eventual graduation into `practice.md` (the session /
continuity section) once threads and identity discipline have
been exercised across multiple cross-repo hydrations. Graduation
marks the PDR `Superseded by <Core section>` and retains it as
provenance.

### Open question — which model name wins when four disagree (2026-09-09)

Captured 2026-09-07 at a napkin drain and re-homed here from the
open-questions register at the 2026-09-09 consolidation, because the
question is this PDR's to answer. The identity tuple carries one
`model` field (classification context, not the routing key, per the
2026-05-26 amendment). A 2026-09-06 audit of one seat's per-user
memory found four sources that can disagree: the model the seat
declares to the collaboration CLI, the model the user reports, the
model the harness observes at runtime, and the model the platform's
configuration names (in July 2026 a Codex config named a model the CLI
silently overrode). No clause here says which wins. The field's
consumers — the naming registry, the Cricket tally, the identity
preflight — have not been asked which they need, and an answer written
before that read is a guess; the next agent-naming or identity lane
reads them and amends this PDR with a precedence order and the dated
instance. A candidate for that lane to test, not a decision: the
harness-observed identifier is the fact the others are claims about,
the declared value is checked against it at preflight, and the
configured and reported values are inputs that never override an
observation.

### Decided 2026-10-01 — the harness-observed model is the fact

Decided by the two-estate consolidation's retrospective seat (Hawthorn binds Bracken, b3f117) under
the decision lenses, not by the owner: strictness and generated-over-authored state. The identity
row carries the model the harness runs, observed at run time; the declared value is checked against
it at preflight and a declaration that differs is a stale declaration to correct, never the row's
truth; configured and reported values are inputs that never override an observation. This is the
candidate the open question above named, now the clause (the question was raised by seats on
2026-09-09 and again on 2026-09-28, OCE comms events f4dd1e59 and 8525f1ad, where gpt-6-sol/xhigh
ran against a declared GPT-5). The consumers the question names (the naming registry, the Cricket
tally, the identity preflight) are read by the lane that implements the check; the owner overrules
at will.
