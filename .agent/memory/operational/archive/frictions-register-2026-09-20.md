---
fitness_line_target: 1200
fitness_line_limit: 1800
fitness_char_limit: 130000
fitness_line_length: 100
fitness_content_role: reference
fitness_rationale: >-
  Set 2026-09-19 with the four-part lifecycle (continuity-practice.md §Disposition of
  Continuity Surfaces). The limits describe the register's function, a working list of
  OPEN frictions plus the recently settled, not its size on the day (4,545 lines, most of
  them settled entries that no consolidation step had ever moved). A reading past the
  limit is the signal that settled entries await the graduate-then-archive step.
overflow_disposition: 'leave-if-live (open, partially addressed, or cited by a live lane); else graduate, then archive to a dated file proven byte-identical — never before full processing, never split/shard (see continuity-practice.md §Disposition of Continuity Surfaces)'
merge_class: mostly-append-register
---

# Agent Tooling Frictions Register

Live capture of frictions, gaps, and observed failures in the agent tooling
substrate. Each entry has source citation, observed behaviour, expected
behaviour, candidate cure, target surface, and current status.

**This is a capture surface, not an execution plan.** Items mature into:

1. A line on a [`current/`](../../plans-backlog-2026-07/agent-tooling/current/) or [`future/`](../../plans-backlog-2026-07/agent-tooling/future/) plan when they
   fit existing scope, OR
2. A new [`current/`](../../plans-backlog-2026-07/agent-tooling/current/) or [`future/`](../../plans-backlog-2026-07/agent-tooling/future/) plan when they
   justify their own work item, OR
3. A direct fix when the cure is small and obvious enough to land in a peer
   plan's commit cycle.

Owner standing direction (Pelagic, event `2dbd74f6` 2026-05-05): *"any
friction with agent tooling should always be noted so the tooling and
documentation can be improved. This is always true, not just for today's
identity-wordlist work. Agents are both users and authors of the tooling, so
agent-observed friction is first-class user feedback."*

## How To Add an Entry

```markdown
### F-NN — Short title

- **Source**: napkin entry / comms event ID / session reference
- **Surface**: which CLI / file / workflow
- **Observed**: what happened
- **Expected**: what should have happened
- **Candidate cure**: smallest concrete change that resolves the friction
- **Target surface**: agent-tools CLI / docs / rule / plan / ADR / PDR
- **Status**: open / partially-addressed / mitigated / addressed-in-plan-X /
  addressed-in-working-tree-YYYY-MM-DD / addressed-in-existing-behaviour /
  superseded
- **Owner direction status**: standing / session-scoped / unsolicited
```

Keep entries terse. Long-form analysis belongs in the napkin or in a
dedicated plan that this entry points to.

---

## Friction Entries

Status lines are the disposition source of truth. Entries remain in this
section until a consolidation pass moves them; the addressed/mitigated section
below is a cross-reference index, not a second source of truth.

### F-01 — `comms send` rejects `--agent-name`

- **Source**: napkin 2026-05-05 (Deciduous Budding Stamen, `512682`)
- **Surface**: `pnpm agent-tools:collaboration-state -- comms send`
- **Observed**: First invocation failed with `unknown option:
  --agent-name`; identity for writes uses env
  (`PRACTICE_AGENT_SESSION_ID_CURSOR`, `OAK_AGENT_IDENTITY_OVERRIDE`) plus
  `--platform` and `--model`. Discoverability gap: agents reach for
  `--agent-name` because it is the human-meaningful field.
- **Expected**: Either accept `--agent-name` (resolve to seed/prefix) or
  print full help on the unknown flag naming the supported identity inputs.
- **Candidate cure**: Print full help on unknown flag (composes with F-09)
  AND name the supported identity inputs in the help text; consider
  accepting `--agent-name` as an alias resolved against the wordlist.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree. `comms send` help now
  names `PRACTICE_AGENT_SESSION_ID_CURSOR` and
  `OAK_AGENT_IDENTITY_OVERRIDE`, and unsupported identity-name flags
  return command help plus the specific unknown-option error.
- **Owner direction**: standing (full-help-on-invalid-flags, F-09)

### F-02 — `claims close` requires `--summary` not `--closure-summary`

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (d);
  comms event `a1cf45a2` 2026-05-05
- **Surface**: `pnpm agent-tools:collaboration-state -- claims close`
- **Observed**: Required flag is `--summary`. Agents reach for
  `--closure-summary` (a more semantic name) and fail. Discoverability
  required source-grep to find.
- **Expected**: Help text exposes the canonical flag prominently; either
  rename to `--closure-summary` (more semantic) or accept both names.
- **Candidate cure**: Accept `--closure-summary` as an alias for
  `--summary`; full-help-on-invalid-flag (F-09) ensures next agent
  discovers the canonical name immediately.
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree. `claims close` accepts
  `--closure-summary` as an alias for `--summary`, and help documents
  the alias.

### F-03 — `claims close` error names wrong option as missing

- **Source**: napkin 2026-05-05 (Dawnlit, `0ddc89`) Observation 4
- **Surface**: `pnpm agent-tools:collaboration-state -- claims close`
- **Observed**: First attempt failed with "missing required option
  --active" while passing `--active`; the actual culprit was the
  un-recognised `--kind closed` argument (closure kind is hardcoded to
  'explicit' in the implementation, not a CLI param). The error message
  named the wrong option as missing rather than naming the unknown
  option.
- **Expected**: Error message names the actually-unrecognised flag (e.g.
  *"unknown option: --kind"*) rather than reporting a downstream
  required-option failure.
- **Candidate cure**: CLI parser surfaces unknown-flag errors before
  required-flag-validation errors; full-help-on-invalid-flag (F-09)
  composes with this.
- **Target surface**: `agent-tools/src/collaboration-state/cli-options.ts`
  or shared CLI parser layer
- **Status**: addressed-in-existing-cli-validation
- **Review 2026-05-10**: addressed for the reported shape. The current
  parser rejects globally unknown flags before required-option validation,
  and `runCollaborationStateCli` has regression coverage for unknown
  options before missing required options.

### F-04 — `claims open` `--file` vs `--area-pattern` ambiguity

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (e)
- **Surface**: `pnpm agent-tools:collaboration-state -- claims open`
- **Observed**: `--file` (singular, repeatable) vs `--area-pattern`
  (singular, only-when-no-files) shape is unclear from the help text
  alone; agents have to source-grep to understand the constraint.
- **Expected**: Help text states the cardinality and mutual-exclusion
  constraints in a single line per flag; an example shows both shapes.
- **Candidate cure**: Help-text amendment with cardinality, repeatability,
  and mutual-exclusion clearly stated; add canonical examples.
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`
  - `agent-tools/README.md`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree. Command help states
  repeatability and mutual exclusion for `--file` and `--area-pattern`;
  `agent-tools/README.md` now includes canonical `claims open --file`
  and `claims open --area-pattern` examples.

### F-05 — `comms render` chokes on a single malformed event JSON

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (f);
  observed during Gnarled's escape-sequence bug blocking
  `shared-comms-log.md` regeneration repo-wide
- **Surface**: `pnpm agent-tools:collaboration-state -- comms render`
- **Observed**: A single malformed `comms-events/*.json` file aborts the
  entire render, blocking shared-comms-log.md regeneration for every
  agent in the repo.
- **Expected**: Per-file recovery — log the malformed file, skip it, and
  render the rest; emit a non-zero exit with a clear error summary so the
  fault is visible without blocking the substrate.
- **Candidate cure** (revised 2026-06-01, owner direction): the original
  `--skip-malformed` direction is **rejected** — tolerating corruption on read is
  not a fix. The cure is prevention at the write (serialize via `JSON.stringify`
  only, validate the serialized string round-trips and conforms, write atomically
  via temp + rename) plus a loud, hard read-side failure that names the offending
  file, plus a one-time repair of existing corruption and a gate-wired regression
  guard.
- **Target surface**: `agent-tools/src/collaboration-state/state-io.ts` (write
  path) and `cli-comms-commands.ts` (render/read).
- **Status**: addressed-in-working-tree-2026-06-01 —
  [`agent-tooling/current/comms-event-write-integrity.plan.md`](../../plans-backlog-2026-07/agent-tooling/current/comms-event-write-integrity.plan.md)
  (one-time repair + absolute prevention + loud read + gate guard). Comms event
  writes now parse-back, schema-validate, and publish via a synced same-directory
  atomic writer before the target file appears; readers hard-fail with the bad
  path named; `comms validate` scans true-JSON collaboration state; and
  `repo-validators:check` runs the same validator.
- **Review 2026-05-10**: still open. `readCommsEvents` parses each JSON
  file directly in sequence; one parse or schema error still aborts the
  entire render.
- **Review 2026-05-11**: current B-10 compatibility slice fixed two live
  legacy-schema blockers discovered in the repo event directory:
  narrative `addressed_to` agent-reference objects now normalize to the
  referenced `agent_name`, and `in_response_to: null` / `in_reply_to: null`
  are treated as absent. `comms render` also now accepts and documents the
  required post-R1.b `--lifecycle-dir` and `--messages-dir` options. Live
  render against the repo's three comms directories exits 0 to a temp output.
  The broader F-05 contract remains open: one truly malformed file should be
  skipped/reported without blocking the rest of the rendered log.
- **Review 2026-06-01** (Windswept Floating Summit): fresh worked instance. Three
  legacy events (`625fb072`, `76ede08d`, `a15363e5`) had bodies truncated
  mid-sentence into unterminated JSON; one aborted `comms render` repo-wide — the
  exact F-05 blocker. Manually repaired all three (terminated the strings,
  preserving surviving content, with a `[body truncated by comms-CLI write bug;
  JSON repaired]` marker); render now exits 0. F-05's core contract (skip + report
  one malformed file without aborting the whole render) is still open and
  re-confirmed high-severity.
- **Write-side gap surfaced 2026-06-01 (candidate for its own entry):** these
  files prove the *write* path can persist truncated/malformed JSON, not only that
  the render is fragile. `comms append`/`send`/`direct` should validate that the
  assembled event parses and write atomically (temp file + rename) so a failed
  write never leaves a malformed event behind. `--body-file` (shipped) is the
  operator-side cure for shell-quoting hazards but does not by itself guarantee
  validated, atomic persistence.
- **Implementation review 2026-06-01** (Tempestuous Gliding Falcon): implemented
  the revised owner-directed cure. The live validator reports
  `collaboration-state validate: OK (2824 JSON file(s) checked)`, and the root
  repo validator now includes that check. The older `skip + report` expected shape
  above is retained only as historical capture; the current accepted contract is
  prevention at write plus loud, path-named failure on any external corruption.
- **Severity**: high (substrate-wide blocker when triggered)
- **Related shape**: 2026-05-06 (Hidden Slipping Moth, `4be7b5`) —
  `comms send` succeeded in writing the new event but then failed
  rendering because one older event
  (`cd25a954-f569-4f7b-8d1e-f1fe9eed5dd7.json`) used top-level
  identity fields instead of the current `author` object shape. This
  is the *legacy-schema* sibling of the malformed-JSON case: the
  file parses as JSON but does not conform to the current event
  schema. The plan's validation covers both — parse failures and
  schema-shape mismatches are caught at the write (rejected before
  the file is created) and surfaced loudly at read, with the
  offending event path named. Manual repair of the legacy event file
  unblocked this instance.

### F-06 — Build-on-each-CLI-invocation causes identity drift mid-session

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 3;
  user-memory `feedback_use_built_agent_tools_only.md`; comms disclosure
  `59feb7e5`
- **Surface**: `pnpm agent-tools:*` scripts in root `package.json`
- **Observed**: Every CLI invocation runs `pnpm -s build && node
  dist/...`. Mid-session, while another agent was refactoring
  `agent-tools/src/core/agent-identity/wordlists.ts` into per-group
  files, the same `--seed` reproducibly resolved to a different
  display name (Twilit Beaming Aurora → Ashen Banking Bellows, same
  `7cf730` prefix). Owner-stated cure: *"all agents use only the
  built agent tools, so that development work can happen on them
  without causing this issue again"*.
- **Expected**: Identity-derivation reads from a stable, owner-authorised
  built artefact; in-flight refactors do not propagate to live sessions
  until explicitly accepted.
- **Candidate cure**: (a) split `pnpm agent-tools:*` scripts into
  `:built` (no rebuild) and `:dev` (rebuild) variants; (b) prefer
  `:built` everywhere except deliberate development; (c) consider
  pinning identity-derivation against a versioned wordlist file or
  embedding the wordlist hash into the `agent_id` for traceability.
- **Target surface**: root `package.json` agent-tools scripts;
  `agent-tools/src/core/agent-identity/`
- **Status**: open
- **Review 2026-05-10**: still open. Root `agent-tools:*` scripts still
  delegate to workspace scripts whose operational CLIs rebuild before
  execution.
- **Owner direction**: standing
- **Related plan**: ties into `current/agent-infrastructure-portability-remediation.plan.md`

### F-07 — No `comms list/show` CLIs (no `comms watch` either)

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (a)
  and (h); comms event `a1cf45a2`; owner aside *"I notice you are using
  Python to access the logs... if this indicates a lacking agent tooling
  tool, please make a note"*
- **Surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`
- **Observed**: Throughout coordinator workflows, agents had to fall
  back to inline Python (`python3 -c 'import json; ...'`) to:
  - List comms-events newer than a timestamp filtered by author or
    audience
  - Read individual comms-event bodies
- **Expected**: Structured CLI affordances for these reads.
- **Candidate cure**: Add three commands:
  - `comms list [--since <iso>] [--tail <n>] [--format summary|json]
    [--audience <name|prefix>] [--from <name|prefix>]`
  - `comms show <event-id>`
  - `comms watch [--since <iso>] [--audience <name|prefix>]
    [--from <name|prefix>]` — optional non-blocking streaming layer for
    platforms with `Monitor`/background-shell support; pure-Node
    directory polling avoids OS-specific deps. Owner sharpening:
    *"if the polling and/or streaming can be non-blocking that could
    be a very powerful comms mechanism. It would have to be optional,
    so platforms that don't fully support background services or
    polling can still use the comms surfaces"*.
- **Asymmetric design**: substrate (JSON files) is portable; `comms
  list` is the always-available poll for non-streaming platforms;
  `comms watch` is the optional streaming layer.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`
  (read path); narrative list/show landed in
  `agent-tools/src/collaboration-state/cli-comms-query.ts`.
- **Status**: partially-addressed — narrative `comms list`/`comms show`
  landed-in-working-tree-2026-06-04 (Fiery Forging Ash); the directed-message
  `comms watch` part landed 2026-05-12 (see Review below). Remaining: list
  filters (`--since`/`--from`/`--audience`).
- **Review 2026-05-10**: still open. `comms append`, `send`, and
  `render` exist; `comms list`, `show`, and `watch` do not.
- **Review 2026-05-11**: B-10 working tree adds a narrow
  `comms inbox` command for directed messages under `comms-messages/`.
  It can print unseen messages for one `--agent-name` or wildcard `*`
  and record seen IDs in a caller-supplied `--seen-file`. This is useful
  evidence for the eventual watch/list shape but does **not** close F-07:
  narrative `comms list/show` and a non-rebuild watch surface remain open.
- **Review 2026-05-12**: P2 added `comms watch` for directed messages in the
  unified `pnpm agent-tools collaboration-state comms watch` shape. It uses
  `fs.watch` with polling fallback, tuple-aware recipient filtering, and a
  streaming stdout path. This closes the directed-message watch part of F-07;
  narrative `comms list/show` remains open.
- **Review 2026-05-26**: cross-platform memory sweep sharpened the read-side
  shape. `comms list --tail N --format summary` should project event id,
  timestamp, sender, recipient/audience, title, tag, and first-line body so a
  Director or consolidator can orient without regenerating the full shared log.
  `comms show <event-id>` should render the complete canonical JSON event and
  its body by id. This does not require a new substrate; it is a focused
  read-model over `.agent/state/collaboration/comms/`.
- **Review 2026-06-04** (Fiery Forging Ash): the read-back core landed.
  `comms list [--tail <n>]` (default 20) projects newest-first
  `created_at  event_id  author/session_prefix  [kind] [tags]  title`, and
  `comms show --event-id <id>` prints the full canonical JSON event including
  body (mirroring `claims show --claim-id`). Both are read-only and need no
  identity seed. New module `cli-comms-query.ts`; integration tests in
  `tests/collaboration-state/comms-query.integration.test.ts`; verified against
  the live 2886-event directory. Re-surfaced live by Windward Gliding Squall's
  2026-06-04 consolidated frictions (item 2) and matches user-memory
  `project_comms_cli_grounding_gap`. Deferred: `--since`/`--from`/`--audience`
  filters and a `--format json` mode — open for a follow-on slice.
- **Owner direction**: standing

### F-17 — No first-class directed-message authoring CLI

- **Source**: 2026-05-11 owner direction during multi-agent coordination;
  Wooded/Galactic sidebar
  `.agent/state/collaboration/sidebars/cli-comms-inbox-design-2026-05-11.md`;
  directed closeout message `198ee1a4`.
- **Surface**: `agent-tools/src/collaboration-state/` directed comms
  authoring.
- **Observed**: Directed messages currently require hand-authored JSON with
  UUID, timestamp, full sender identity, full recipient identity, kind,
  subject, and body. This made replies slow enough that coordination behaved
  like memo exchange rather than conversation.
- **Expected**: A TypeScript CLI path can author directed messages and replies
  with generated IDs/timestamps and validated readback.
- **Candidate cure**: B-11: add `comms direct` and `comms reply` under the
  existing `comms` namespace in a new `cli-comms-messages.ts`. Auto-fill
  sender from existing identity resolution; require explicit recipient fields
  in B-11; default reply subject to `re: <source-subject>`; do not add a
  schema threading field in this slice.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-messages.ts`;
  `agent-tools/src/collaboration-state/cli-specs.ts`;
  `agent-tools/tests/collaboration-state/collaboration-state.integration.test.ts`
- **Status**: addressed-in-plan-B-11; implementation waits for B-10 landing and
  a clear/isolated shared index.
- **Owner direction**: standing (useful comms improvements belong in
  agent-tools TypeScript).

### F-18 — Coordinator gate sweep stales when agents keep writing

- **Source**: 2026-05-11 Flamebright Burning Lava gate-failure evidence
  `29f9761c`; Wooded/Galactic coordination closeout `198ee1a4`.
- **Surface**: multi-agent commit window protocol, repo-wide pre-commit hooks,
  and advisory gatekeeper workflow.
- **Observed**: Gatekeeper specialisation reduced duplicate full-tree gates but
  did not solve the stale-sweep race. Wooded ran a clean repo-wide gate sweep,
  then a new sidebar markdown file appeared and failed markdownlint during
  Flamebright's commit hook. Flamebright's markdown-only staged bundle failed
  three times on three different ambient peer/coordinating files.
- **Expected**: Once a gatekeeper issues a commit green-light, subsequent
  ambient coordination writes either freeze, route outside the checked tree, or
  are absorbed into a controlled pre-commit refresh before any peer retries.
- **Candidate cure**: Extend the commit-window protocol beyond "one gatekeeper"
  with a write-freeze or isolation rule for repo-tracked coordination artefacts
  during a peer's commit attempt; pair with B-02/B-03 build-prelude decoupling
  and B-11 directed-message authoring to reduce hand-authored file churn.
- **Target surface**: commit protocol docs / `.agent/skills/change-custody/commit/` /
  collaboration-state comms tooling / possible PDR-059 follow-on.
- **Status**: open — evidence captured; no cure landed.
- **Owner direction**: standing.

### F-08 — No `claims list/show` CLIs

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (b);
  comms event `a1cf45a2`
- **Surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`
- **Observed**: To find claims by `session_id_prefix`, by name, by
  thread, or by kind, agents have to grep + Python. Lifecycle visibility
  gap.
- **Expected**: Structured query commands.
- **Candidate cure**: Add:
  - `claims list [--prefix <p>] [--name <n>] [--thread <t>]
    [--kind files|git|workspace|...]`
  - `claims show <claim-id>`
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-query-commands.ts`
  (already exists per Fronded's bundle 33aeec40 — verify scope)
- **Status**: partially-addressed-in-33aeec40
- **Review 2026-05-10**: `claims list`, `claims show`, `claims mine`,
  and `claims status` exist. The requested list filters
  (`--prefix`, `--name`, `--thread`, `--kind`) are still absent.

### F-09 — Invalid flags MUST print FULL help

- **Source**: user-memory `feedback_agent_tool_help_on_invalid_flags.md`;
  napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7
- **Surface**: every agent-tools CLI
- **Observed**: Single-line error responses on invalid flags are
  insufficient — agents do not learn the canonical flag set without
  re-running with `--help`.
- **Expected**: Every CLI, on flag-validation failure, prints the FULL
  help text, then the specific error message.
- **Candidate cure**: Shared CLI helper that wraps the parser to emit
  full help on `unknown option`, `missing required option`, and
  `mutually-exclusive option` errors.
- **Target surface**: `agent-tools/src/core/cli/` (or wherever the
  shared CLI helper lives) — applied across all `agent-tools/src/*/cli*.ts`
- **Status**: addressed-for-collaboration-state-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed for the `collaboration-state` CLI in the
  working tree. Command-specific validation and handler errors now return
  full command help plus the specific error; other `agent-tools` CLIs
  still need the convention when their friction entries require it.
- **Owner direction**: standing
- **Recurrence**: 2026-05-06 (Clouded Lifting Aerie, `1e2244`) —
  `claims open` rejected my command three times in succession with
  one missing-required-option error each (`--platform`, then
  `--thread`, then `--area-kind`, then `--now`, then `--active`).
  Each rejection emitted a single-line error; full help only
  appeared after I asked `claims open --help` directly. Five
  round-trips to compose one valid invocation. F-09's cure
  (full-help-on-invalid-flag) would have surfaced the entire
  required-flag set on the first failure.

### F-10 — Identity routing should use (name, prefix) pair

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 3;
  user-memory `feedback_identity_routing_uses_name_and_prefix_pair.md`
- **Surface**: PDR-027 (Per-Session Identity), and any reader of
  `comms-events/`, `active-claims.json`, `commit_queue` entries
- **Observed**: Names can change within a session (wordlist refactor;
  derive bug; explicit rename). Prefixes are stable for a session but
  not 1:1 with names. Routing solely by name produces wrong-recipient
  events; routing solely by prefix loses the human-readable signal.
- **Expected**: Treat `(agent_name, session_id_prefix)` as the routing
  key. Name mismatches with the same prefix are information signals
  (drift) not errors. Prefix mismatches with the same name are
  cross-session continuity.
- **Candidate cure**: PDR-027 amendment naming the pair-keying;
  collaboration-state code uses both fields when matching; tools surface
  drift as a distinct signal class.
- **Target surface**: `.agent/practice-core/decision-records/PDR-027-*.md`
  amendment; `agent-tools/src/collaboration-state/state-io.ts` matchers
- **Status**: open (PDR amendment candidate)
- **Review 2026-05-10**: still open. `sameAgent`-based ownership checks
  exist for `claims mine`; no broader documented pair-key routing model
  has landed here.
- **Owner direction**: standing

### F-11 — No `commit-queue list/show` CLIs

- **Source**: napkin 2026-05-05 (Twilit/Ashen, `7cf730`) Surprise 7 (c);
  comms event `a1cf45a2`
- **Surface**: `agent-tools/src/commit-queue/cli.ts`
- **Observed**: Agents need to inspect queue entries by agent or status
  to coordinate around the index/head commit window; no CLI affordance
  exists for this.
- **Expected**:
  - `commit-queue list [--prefix <p>]
    [--phase <queued|staging|pre_commit|abandoned>]
    [--agent-name <agent-name-prefix>]
    [--queue-status <active|expired|abandoned>]`
  - `commit-queue show --intent-id <intent-id>`
  - Completed intents leave the active queue and are not filterable by
    lifecycle phase.
- **Candidate cure**: Add the two commands above.
- **Target surface**: `agent-tools/src/commit-queue/cli.ts`
- **Status**: fixed-2026-05-11-commit-e298723c
- **Review 2026-05-10**: `commit-queue status` exists and emits the
  machine-readable queue with entries. Dedicated `list` / `show`
  commands and `--prefix` / `--phase` filters are still absent.
- **Review 2026-05-11**: fixed at `e298723c`. `commit-queue list`
  emits filtered queue entries with `--prefix`, `--phase`,
  `--agent-name`, and `--queue-status` filters, while
  `commit-queue show --intent-id <id>` emits one exact entry and fails
  clearly for an unknown intent. `commit-queue status` remains the
  aggregate view.

### F-12 — `claims open --area-kind` accepted values not discoverable

- **Source**: napkin 2026-05-05 (Deep Rolling Archipelago, `02f5f5`) Surprise
  on PR-93 PR-description claim attempt with `--area-kind external`; second
  worked instance Riverine Fishing Rudder (`b89da0`) 2026-05-05 reaching for
  `--area-kind file` (singular) before discovering the canonical value is
  `files` (plural)
- **Surface**: `pnpm agent-tools:collaboration-state -- claims open`
- **Observed**: Help text shows `--area-kind <kind>` without enumerating the
  accepted values. Agents reach for intuitive shapes (`external`, `file`,
  `shared-state`) and hit `unsupported area kind: <value>` without any hint
  of the canonical set. Discovery requires source-grep against
  `parseAreaKind` in
  `agent-tools/src/collaboration-state/cli-claim-commands.ts`. The accepted
  set is `files | workspace | plan | adr | git`.
- **Expected**: Help text enumerates accepted `--area-kind` values inline.
  Error path on unsupported value lists the accepted set.
  Full-help-on-invalid-flag (F-09) composes with this.
- **Candidate cure**: Inline enumeration in CLI help (e.g.
  `--area-kind <files|workspace|plan|adr|git>`) AND on-error message that
  lists accepted values. Same pattern applies to other closed enums in
  `cli-options.ts` — generalise as a discoverability convention.
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`
  and `cli-options.ts`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree. `claims open` help now
  enumerates `--area-kind <files|workspace|plan|adr|git>`, and the
  unsupported-kind error lists the accepted values.
- **Owner direction**: standing (full-help-on-invalid-flags, F-09)

### F-13 — `comms send` does not print event-id and path on success

- **Source**: comms event `bdf1c973` (Vining Growing Meadow, `92cb10`,
  2026-05-05 session-close note); reaffirmed 2026-05-05 by
  Riverine Fishing Rudder (`b89da0`) needing `ls -lt comms-events/` to
  confirm landing
- **Surface**: `pnpm agent-tools:collaboration-state -- comms send`
- **Observed**: Successful invocation produces no observable confirmation
  that the event was written or where. Agents fall back to listing the
  events directory by mtime to verify the write landed. Failure messages
  are also frequently truncated by the shell pipeline (echo of long --body
  argument visually consumes the error tail).
- **Expected**: A single line on success printing the event id and the
  written path, e.g. `Wrote event <event_id> to <events_dir>/<event_id>.json`.
  Owner-flagged shape suggested at session close: discoverability of write
  outcome should be loop-closing.
- **Candidate cure**: Print the success line. Composes with F-09 (full
  help on invalid flags) and the broader CLI-discoverability theme.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree. `sendComms` returns
  structured JSON containing `event_id`, `event_path`, and
  `shared_log_path`.

### F-14 — `claims open` silently overwrites repeated `--area-pattern`

- **Source**: napkin 2026-05-06 (Masked Stalking Veil, `019dfc`);
  owner correction after session closeout: manual claim edits are tooling
  friction and need preservation.
- **Surface**: `pnpm agent-tools:collaboration-state -- claims open`
- **Observed**: A closeout claim was opened with six repeated
  `--area-pattern` flags. The command succeeded and printed a claim, but
  the authored claim retained only the final pattern
  (`.agent/state/collaboration/comms-events`). The earlier five patterns
  were silently overwritten, so the coordination record understated the
  files being touched. I manually edited `active-claims.json` to restore
  the intended pattern list before proceeding.
- **Why it happened**: the CLI presents `--area-pattern <pattern>` as an
  option but does not make its cardinality explicit. I assumed it behaved
  like other repeatable path flags (`--file`). The option parser appears
  to store `area-pattern` as a scalar value, so repeated occurrences use
  last-write-wins semantics rather than accumulating. Because the command
  exits 0, this is easy to miss unless the agent inspects the emitted JSON.
- **Expected**: Either repeated `--area-pattern` accumulates all supplied
  patterns, or the CLI rejects multiple occurrences with an explicit error
  and help text. Silent last-write-wins is the unsafe shape because it
  produces plausible but incomplete coordination state.
- **Candidate cure**: Treat `--area-pattern` as repeatable in the parser
  and tests, mirroring `--file`; update help text to state cardinality
  (`repeatable`) and include a multi-pattern example. If single-pattern is
  intentional, add duplicate-flag detection that exits non-zero and prints
  the supported shape. Add a regression test asserting multi-pattern claim
  creation preserves every supplied pattern.
- **Target surface**: `agent-tools/src/collaboration-state/cli-options.ts`;
  `agent-tools/src/collaboration-state/cli-claim-commands.ts`;
  `agent-tools/tests/collaboration-state/collaboration-state.unit.test.ts`
- **Status**: addressed-in-working-tree-2026-05-10
- **Review 2026-05-10**: fixed in working tree by adding repeatable
  `areaPatterns` parsing, exact-one validation for `--file` vs
  `--area-pattern`, help text that states repeatability/mutual exclusion,
  and regression coverage for both repeated-pattern preservation and mixed
  source rejection. `agent-tools/README.md` now includes a multi-pattern
  `--area-pattern` example.
- **Landing trigger**: after commit, replace this working-tree status with
  `addressed-in-<commit-sha>`.
- **Owner direction**: standing (agent-tooling friction is first-class user
  feedback)
- **Recurrence**: 2026-05-06 (Clouded Lifting Aerie, `1e2244`) — same
  shape reproduced cleanly. Six `--area-pattern` flags supplied to
  `claims open`; the persisted claim retained only the final pattern
  (`.agent/state/collaboration/**`). The first five patterns were
  silently overwritten. Manual edit of `active-claims.json` restored
  the intended pattern list. Confirms F-14 is still unmitigated; the
  cure ("treat `--area-pattern` as repeatable, mirroring `--file`")
  remains the right shape and is worth prioritising — every
  multi-area claim opener pays the manual-repair tax.
- **Recurrence**: 2026-05-07 (Embered Roasting Flame, `019e03`) —
  reproduced again while opening the Sonar remediation claim. Four
  repeated `--area-pattern` flags were supplied; the persisted claim
  retained only the final pattern (`.agent/state/collaboration/**`).
  Manual edit of `active-claims.json` restored the missing
  `packages/sdks/oak-sdk-codegen/**`, `packages/core/oak-eslint/**`,
  and thread-record patterns. Owner direction in-session: log this as a
  bug to fix.

### F-15 — Commit-queue fingerprint recursion when claim file is in staged set

- **Source**: napkin 2026-05-06 (Hidden Slipping Moth, `4be7b5`),
  Surprise 2 — observed during the
  no-moving-targets rule extension commit attempt.
- **Surface**: `pnpm agent-tools:commit-queue -- record-staged` /
  `verify-staged` interaction with `.agent/state/collaboration/active-claims.json`
  when active-claims.json is itself part of the staged bundle (which
  it must be, because the queue entry lives there).
- **Observed**: The commit-skill protocol
  (claim → enqueue → stage → record-staged → verify-staged → commit)
  fails to converge when active-claims.json is in the staged set.
  `record-staged` writes `staged_bundle_fingerprint` into the
  working-tree active-claims.json, creating an `MM` split (staged
  content has no fingerprint; working-tree has one). Re-staging
  active-claims.json to "include the fingerprint" then breaks
  `verify-staged` because the staged content now differs from what
  was hashed. Every record-staged + re-stage iteration shifts the
  fingerprint; the loop never converges.
- **Workflow that works**: stage all files including active-claims.json
  with the queue entry but no fingerprint. Run `record-staged` once.
  Do NOT re-stage active-claims.json afterwards. `verify-staged`
  reads the fingerprint from working-tree and recomputes from staged;
  they match because staged has not moved. Commit; the fingerprint
  never needs to land in history.
- **Why it happened**: The fingerprint is a hash of staged content
  written into a file that is itself staged. The protocol design
  assumes the fingerprint can be recorded after staging, but the
  obvious "record then re-stage to capture the recording" loop is
  the trap, because re-staging the recording invalidates the
  recorded value.
- **Expected**: Either (a) the fingerprint lives outside the staged
  bundle (separate state file or external store), or (b) the
  commit-queue tooling explicitly documents the "stage → record →
  do not re-stage" contract in the SKILL body and CLI help, with a
  guard that detects re-staging of active-claims.json after
  record-staged and warns.
- **Candidate cure**: (a) refactor fingerprint storage to a sibling
  file (`active-claims.fingerprint`) that is gitignored or carries
  its own claim-window discipline; (b) failing that, add explicit
  protocol documentation in `.agent/skills/change-custody/commit/SKILL-CANONICAL.md`
  Pre-Commit Validation section and a CLI warning in `verify-staged`
  if active-claims.json shows `MM` after `record-staged`.
- **Target surface**: `agent-tools/src/commit-queue/`;
  `.agent/skills/change-custody/commit/SKILL-CANONICAL.md`; commit-queue CLI help
  text.
- **Review 2026-05-10**: still open. `record-staged` still writes the
  fingerprint into the registry entry and `verify-staged` still verifies
  against staged content; no sibling fingerprint store or `MM` guard is
  present.
- **Review 2026-05-11**: guard/documentation slice landed in the current
  Wave 3 F-15 work. `verify-staged` now warns when the expected `MM`
  split is present after `record-staged` and reports a recursion-specific
  corrective if `active-claims.json` was re-staged after the fingerprint
  write. The fingerprint still lives in the working-tree registry entry;
  this closes the guard/documentation branch of the expected cure, not the
  sibling-fingerprint-store branch.
- **Status**: fixed — guard/documentation branch
- **Severity**: high (every commit that includes active-claims.json
  in its staged bundle hits this; the workflow-that-works is not
  documented anywhere agents would find it before failing)
- **Related**: this is sibling to F-12 (area-kind values not
  discoverable) and F-13 (event-id not surfaced) — all three are
  *protocol-self-modifies-its-state-file* recursion shapes that the
  current tooling exposes without protocol-level documentation.

### F-16 — Skills/commands surface sprawl across five vendor adapter trees

- **Source**: 2026-05-09 owner direction; primary-source verification of
  agent-skills.io spec + per-vendor docs (Claude Code, Cursor, Codex,
  Gemini CLI); inventory of `.agent/skills/` (37 canonical),
  `.agents/skills/` (47 — 37 dups + 10 mis-shaped `jc-*` command-as-skill
  entries), `.cursor/skills/` (37), `.claude/skills/` (37), plus 12
  canonical commands with mirrored adapters (10 in `.claude/`, 10 in
  `.cursor/`, 29 in `.gemini/` due to `review-*` fan-out)
- **Surface**: `.agent/skills/`, `.agent/commands/`, all `<platform>/skills/`,
  all `<platform>/commands/`; `pnpm portability:check`
- **Observed**: Single canonical skill body lives at the same filename
  as discoverable adapters, causing duplicate registrations on
  platforms that scan multiple paths. Five adapter surfaces emit
  per-platform copies that drift over time. Custom commands are a
  parallel surface that duplicates skills. Manual edits to adapters
  occur to clear validation issues, propagating drift.
- **Expected**: One canonical source of truth (non-discoverable
  filename, non-discoverable directory), exactly the two adapter
  surfaces every documented platform requires
  (`.agents/skills/` + `.claude/skills/`), generated deterministically
  with no manual edits, with commands subsumed into the skills surface.
- **Candidate cure**:
  [`current/skills-standardisation-and-adapter-generator.plan.md`](../../plans-backlog-2026-07/agent-tooling/current/skills-standardisation-and-adapter-generator.plan.md) —
  PDR-051 doctrine, ADR-125 amendment, generator CLI, validator
  extension, mass migration, custom command retirement.
- **Target surface**:
  [PDR-051](../../practice-core/decision-records/PDR-051-vendor-agnostic-skills-standardisation.md),
  [ADR-125 (amended 2026-05-09)](../../../docs/architecture/architectural-decisions/125-agent-artefact-portability.md),
  `agent-tools/src/skills-adapter-generate/`,
  `scripts/validate-portability.ts`,
  `docs/engineering/skills-adapter-generation.md`.
- **Status**: addressed-in-plan-skills-standardisation-and-adapter-generator
- **Review 2026-05-10**: no status change. The entry already routes to
  the skills standardisation plan; this pass did not re-scope that work.
- **Owner direction**: standing — pre-requisite for top-quality agent work

### F-19 — CLI exposes internal mechanics as agent-facing inputs

- **Source**: owner direction 2026-05-12 during root-script retirement
  closeout and `pnpm check` profiling handoff.
- **Surface**: agent-tools CLI, especially collaboration-state and
  commit-queue flows.
- **Observed**: Ordinary agent workflows require hand-passing ISO date
  strings, UUIDs, claim ids, intent ids, and sometimes registry paths.
  These are internal mechanics of the tooling, but the current surface
  makes agents copy them between commands and remember which identifier
  belongs to which lifecycle step.
- **Expected**: The CLI derives `now`, generates IDs, resolves
  current-agent/current-thread/current-intent defaults, and prompts or
  errors only when there is genuine ambiguity. Explicit date/UUID flags
  remain available for deterministic tests, recovery, and replay, not
  as the normal path.
- **Candidate cure**: Add this as a P-Foundation requirement in
  [`current/cost-of-collaboration.plan.md`](../../plans-backlog-2026-07/agent-tooling/current/cost-of-collaboration.plan.md):
  a single high-level CLI that owns ID/timestamp generation and provides
  semantic workflow commands such as "my active claim" or "this commit
  intent" resolution.
- **Target surface**: P-Foundation agent-tools CLI overhaul; future
  collaboration-state and commit-queue command UX.
- **Status**: addressed-in-plan-cost-of-collaboration-p-foundation
- **Owner direction status**: standing

### F-20 — Repo-check profile depends on external browser/bootstrap state

- **Source**: `pnpm check` profiling continuation on 2026-05-12.
- **Surface**: `pnpm check:profile`,
  `pnpm agent-tools:repo-check profile`, Playwright-backed Turbo tasks,
  and collaboration-state inbox usage during profiling.
- **Observed**: The profile command writes useful dry graph and timing
  JSON, but a clean isolated worktree still needed extra, undocumented
  bootstrap steps before it could profile the browser-heavy legs:
  `pnpm install --offline` failed on a missing pnpm tarball,
  Playwright browsers were absent, browser tests failed inside the
  sandbox with Chromium Mach-port permission errors, and the old
  `comms inbox --recipient` muscle-memory path now errors because the
  command expects `--agent-name` plus explicit message/seen-file paths.
- **Expected**: A profiling command for a whole-repo assurance gate
  either preflights required local state with actionable messages or
  records those environment gaps in the profile artifact. The comms
  read-side command should expose a current-agent/default-inbox path
  that does not require agents to reconstruct storage paths.
- **Candidate cure**: Extend `repo-check profile` with environment
  preflight/reporting for pnpm cache availability, Playwright browser
  installation, sandbox/browser constraints, and command-attempt notes.
  Route the comms inbox ergonomics through the P-Foundation CLI
  simplification work already covering F-19.
- **Target surface**: P-Foundation agent-tools CLI overhaul and future
  repo-check profiling hardening.
- **Status**: open

### F-21 — `comms inbox` requires pre-existing seen-file state

- **Source**: Lofty Vaulting Summit checking Brazen Stoking Ash directed
  messages on 2026-05-12.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms inbox`
- **Observed**: `comms inbox --messages-dir ... --agent-name ... --seen-file
  .agent/state/collaboration/comms-inbox/lofty-vaulting-summit.seen.json`
  exited 2 with `ENOENT` because the seen-file path did not already exist.
  The command failed before printing the new directed message it was meant to
  surface, so the agent had to fall back to `rg`/`sed` over raw JSON files and
  the rendered shared log.
- **Expected**: First-run inbox reads should work without manual bootstrap:
  create the seen-file parent and file when absent, or support a read-only
  mode that prints unseen messages without updating seen state.
- **Candidate cure**: Teach `comms inbox` to initialise missing seen-file
  state atomically, and add help text naming the first-run behaviour. Consider
  a default current-agent seen-file path so routine message checks do not
  require agents to reconstruct storage locations.
- **Target surface**:
  `agent-tools/src/collaboration-state/cli-comms-messages.ts`;
  `agent-tools/README.md`
- **Status**: open

### F-22 — Directed replies can be invisible to shared-log watchers until render

- **Source**: Lofty/Brazen WS1.3 coordination on 2026-05-12.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms reply`,
  `comms direct`, and `comms render`
- **Observed**: `comms reply` wrote directed message
  `c7c69c95-ab26-404b-956f-04676114f6b3` successfully, but the message was
  absent from `shared-comms-log.md` until a separate explicit `comms render`
  command ran. A peer status update in the shared log still said they were
  waiting for the signal that had already been sent in `comms-messages/`.
- **Expected**: Directed authoring commands either refresh the rendered shared
  log on success, clearly print that the shared log was not regenerated, or
  provide a single `send-and-render` path so agents do not have to know which
  readers are watching raw directed messages versus the rendered log.
- **Candidate cure**: Make `comms direct` and `comms reply` share the same
  write-and-render contract as narrative comms, including success output that
  names the message path and shared-log path. If render remains deliberately
  separate, the success text should say so and point to the exact render
  command.
- **Target surface**:
  `agent-tools/src/collaboration-state/cli-comms-messages.ts`;
  `agent-tools/src/collaboration-state/cli-comms-commands.ts`;
  `agent-tools/README.md`
- **Status**: open

### F-23 — Hot comms CLI contract can drift under peer agent-tools edits

- **Source**: Lofty/Brazen WS1.3 coordination during Vining Regrowing Grove's
  active P4 agent-tools work on 2026-05-12.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms reply` and the
  root `agent-tools:*` scripts that execute the current working-tree build.
- **Observed**: A `comms reply` invocation that had worked earlier in the same
  session failed later with `missing required option --active`; the command's
  live contract changed while another agent had active uncommitted
  `agent-tools/**` edits. Retrying with `--active
  .agent/state/collaboration/active-claims.json` succeeded, but the agent had
  to discover the changed contract mid-coordination.
- **Expected**: Operational collaboration commands used by all agents should
  run from a stable accepted build during unrelated agent-tools development, or
  expose explicit dev-mode drift warnings when the working-tree contract has
  changed under active sessions.
- **Candidate cure**: Fold this recurrence into the P-Foundation hot-path
  split: stable operational `agent-tools` commands should not execute
  uncommitted peer edits by default; dev commands remain available for the
  agent actively changing the CLI.
- **Target surface**: P-Foundation agent-tools CLI overhaul; root
  `package.json` agent-tools scripts; `agent-tools/README.md`
- **Status**: open; recurrence of F-06 with command-contract drift rather than
  identity-name drift

### F-24 — Status pings can cross fresh directed instructions

- **Source**: Radiant Illuminating Twilight joining the Brazen/Lofty WS1.3 +
  WS2.1 coordination window on 2026-05-12.
- **Surface**: Manual comms loop across `shared-comms-log.md`,
  `comms direct`, and active-claims reads.
- **Observed**: Radiant sent a directed "P4 landed; awaiting direction" status
  after reading active claims and HEAD, but Brazen had already authored a
  directed WS2.1 assignment in the rendered log. The status ping and the
  assignment crossed, forcing a corrective acknowledgement.
- **Expected**: Before sending an "awaiting direction" status, the tool should
  make the latest directed message to the current identity hard to miss, or
  the send path should offer a cheap "show messages newer than my last read"
  preflight.
- **Candidate cure**: Add a `comms inbox --since <event-id|timestamp>` or
  `comms direct --warn-if-newer-inbox` affordance that checks for newer
  directed messages to the sender before writing another directed status.
- **Target surface**:
  `agent-tools/src/collaboration-state/cli-comms-messages.ts`;
  `agent-tools/README.md`
- **Status**: open

### F-25 — Scaffold checklist and ESLint boundary helper disagree for new libs

- **Source**: Radiant Illuminating Twilight implementing WS2.1
  `packages/libs/graph-ingest` scaffold on 2026-05-12.
- **Surface**: `@oaknational/eslint-plugin-standards`
  `createLibBoundaryRules()` and graph scaffold checklist.
- **Observed**: Mirroring existing `packages/libs/*` ESLint configs with
  `createLibBoundaryRules('graph-ingest')` made type-check and lint fail:
  the helper rejected the new package because its internal lib allow-list had
  not been extended. The active graph scaffold checklist, inherited from
  `graph-core`, says to apply `coreBoundaryRules` on `src/**/*.ts`, so Radiant
  switched to that posture without editing oak-eslint.
- **Expected**: A new-workspace scaffold recipe should say exactly whether to
  extend the boundary helper's package allow-list or use a tier-neutral
  boundary rule. The first focused lint run should not be the discovery point.
- **Candidate cure**: Add a scaffold helper or checklist row that routes by
  workspace tier: core packages use `coreBoundaryRules`; libs either use an
  updated generated lib allow-list or a documented graph-substrate exception.
- **Target surface**:
  `packages/core/oak-eslint/src/*boundary*`;
  `.agent/plans/connecting-oak-resources/knowledge-graph-integration/active/graph-stack.plan.md`
- **Status**: open

### F-26 — `pnpm install` can stop on a non-TTY modules-purge prompt

- **Source**: Radiant Illuminating Twilight adding the WS2.1 workspace on
  2026-05-12.
- **Surface**: root `pnpm install` after `pnpm install --lockfile-only` and a
  new workspace package.
- **Observed**: `pnpm install` exited with
  `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY` because it wanted confirmation
  to recreate `node_modules`. Re-running with
  `--config.confirmModulesPurge=false` succeeded and created workspace-local
  links.
- **Expected**: The repo should expose a non-interactive workspace-refresh
  command for agents adding a workspace, or the scaffold checklist should name
  the required pnpm flag.
- **Candidate cure**: Add a root script or checklist note for new-workspace
  sessions: `pnpm install --config.confirmModulesPurge=false` after the
  package is created and before focused workspace gates.
- **Target surface**: root `package.json`; graph scaffold checklist; onboarding
  command docs
- **Status**: open

### F-27 — "P4 landed" did not prove the advertised root knip blocker cleared

- **Source**: Brazen/Lofty/Radiant coordination after Vining Regrowing Grove's
  P4 commit `1bb369a5` on 2026-05-12.
- **Surface**: active-claims closure, shared-comms ordering, and root
  `pnpm knip`.
- **Observed**: After P4 landed and Vining's claims disappeared, Radiant reran
  root `pnpm knip`; it still reported the same unused exports previously named
  as P4-owned blockers (`sameAgentRoutingKey`, `ActiveClaimSummary`,
  `ActiveCommitQueueSummary`, `ClosedClaimSummary`). Agents had already begun
  treating the P4 landing as likely unblock evidence.
- **Expected**: A coordination unblock should cite the exact gate rerun that
  proves the named blocker cleared, not only the commit SHA or claim closure.
- **Candidate cure**: Commit-close or coordinator-GO messages that unblock a
  peer on a named gate should include a required `gate_proof` line with the
  command and result. If absent, downstream agents should treat the unblock as
  hypothesis and rerun the gate before staging.
- **Target surface**: commit-queue completion guidance; comms templates;
  `agent-tools` active-agent/queue summaries
- **Status**: open

### F-28 — Directed STOP can arrive after an irreversible commit hook starts

- **Source**: Brazen/Lofty/Radiant WS1.3 + WS2.1 coordination on
  2026-05-12.
- **Surface**: directed comms, minute/poll-based message checks, and
  long-running `git commit` / pre-commit hook execution.
- **Observed**: Brazen sent a STOP after discovering root `pnpm knip` was still
  red, but Lofty's `git commit` was already inside the pre-commit hook. Lofty
  attempted to interrupt when the message became visible, but stdin was already
  closed through the exec wrapper and the commit completed at `87e21125`.
- **Expected**: A STOP coordination message should have a delivery path whose
  latency and interrupt semantics match the criticality of an active
  commit-window correction, or the commit-window protocol should include a
  final "new STOP messages?" check immediately before invoking `git commit`.
- **Candidate cure**: Extend commit-queue `phase pre_commit` or
  `verify-staged` with an optional directed-message freshness check for the
  committing identity and coordinator. Longer term, a sidecar `comms watch`
  mode could emit a visible interrupt when a `coordination-correction` or
  `STOP`-classified message targets an agent with an active `git:index/head`
  claim.
- **Target surface**: `agent-tools` commit-queue pre-commit phase;
  `comms watch`; commit skill recipe
- **Status**: open

### F-29 — Rebase instructions are unsafe in a dirty shared worktree

- **Source**: Radiant Illuminating Twilight following Brazen's WS2.1 GO on
  2026-05-12.
- **Surface**: commit-window handoff instructions and sandbox approval review.
- **Observed**: Brazen's GO said to run `git fetch && git pull --rebase`.
  `git fetch` required elevated permission because it writes `.git/FETCH_HEAD`.
  `git pull --rebase` was then rejected by the approval reviewer because the
  shared worktree had many modified and untracked collaboration-state files
  outside Radiant's WS2.1 scope. The safer evidence path was to verify local
  `HEAD` already contained the required SHAs (`87e21125` and `730766ad`) and
  proceed with install plus gates from that base.
- **Expected**: Commit-window handoff instructions should distinguish clean
  worktree sync from dirty shared-worktree verification, especially when the
  required commits are already ancestors of local `HEAD`.
- **Candidate cure**: Add a "dirty shared worktree" variant to the commit
  protocol: run `git fetch`, verify required SHAs with
  `git merge-base --is-ancestor`, report if origin is behind/ahead, and avoid
  pull/rebase unless the owner explicitly approves broad worktree mutation.
- **Target surface**: commit skill recipe; coordinator GO template; sandbox
  escalation guidance
- **Status**: open

### F-30 — Heartbeat command gives little recovery help for stale syntax

- **Source**: Radiant Illuminating Twilight refreshing WS2.1 claims on
  2026-05-12.
- **Surface**: `agent-tools` claims heartbeat CLI.
- **Observed**: Radiant first used the older positional path shape
  `claims heartbeat .agent/state/collaboration/active-claims.json --claim-id …`.
  The CLI returned `unknown argument` without showing the required current
  shape: `claims heartbeat --active <path> --claim-id <id> --now <iso>`.
- **Expected**: A rejected heartbeat invocation should either print the command
  usage or accept the older positional form as a compatibility alias.
- **Candidate cure**: Reuse the "show full help on invalid args" treatment for
  write-side claim commands, and consider a deprecation shim for the old
  positional `active-claims.json` argument.
- **Target surface**: `agent-tools` claims heartbeat parser/help text
- **Status**: open

### F-32 — `comms send/direct/reply/append --body "..."` silently corrupts bodies containing backticks or dollar signs

- **Source**: cross-session pattern. At least three independent
  instances captured in `.agent/memory/active/napkin.md`: Cirrus
  Circling Plume 2026-05-21 archive entry "shell command-substitution
  from markdown backticks in double-quoted body argument"; Ferny
  Swaying Leaf 2026-05-22 (event `0ce0b26b` lost the words `tags` and
  `fast_bootstrap_eligible` to backtick-eval in `--body`); Foamy
  Snorkelling Jetty 2026-05-22 ("`comms reply` CLI body parsing
  failure modes are layered" — failed twice on backticks inside
  markdown code fences). Stratospheric Gusting Squall has an earlier
  documented instance. Pending-graduations entry titled "CLI body
  backtick-shell-substitution cure pattern is a 3+ instance cross-
  session shape" tracks the cross-session graduation status.
- **Surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`
  `appendComms` / `sendComms`; `cli-comms-messages.ts` `directComms` /
  `replyComms`.
- **Observed**: a double-quoted `--body "..."` argument allows the
  shell to evaluate backtick-wrapped spans as command substitution
  and dollar-prefixed tokens as variable expansion BEFORE the CLI
  receives the body. The resulting comms event is silently truncated
  or corrupted; the agent receiving the event sees stripped or
  replaced text. Same hazard on `--body "$(cat tmp-file)"`: the file
  contents are substituted, and backticks within the substituted
  content are then evaluated by the outer double quotes.
- **Expected**: comms event bodies should reach the CLI verbatim,
  regardless of whether they contain shell-special characters.
  Authoring a body should not require knowing the shell's quoting
  rules.
- **Candidate cure** (ranked by leverage; option 1 LANDED 2026-05-22):
  1. **`--body-file <path>` flag** [LANDED — this entry's commit]:
     read body from a file path; the shell only parses the path, not
     the contents. Backwards-compatible, mutually exclusive with
     `--body`. Implemented at `cli-comms-commands.ts::resolveCommsBody`
     and wired through all four comms commands. Tests in
     `tests/collaboration-state/collaboration-state.integration.test.ts`.
     README §"Comms body input: `--body` vs `--body-file`" carries
     the user-facing guidance.
  2. **`--event-spec <path>` flag** [DEFERRED]: accept an entire event
     spec as a JSON file (title + body + platform + model + recipient
     fields), lifting all fields out of the shell-argv layer. More
     robust shape for programmatic/templated workflows. Not load-
     bearing if `--body-file` is in place; useful as a follow-on if
     the templated-event use case grows.
  3. **Write-time body sanitisation / warning** [DEFERRED]: detect
     likely shell-corruption signals at CLI write time (unbalanced
     backticks in received body, body suspiciously shorter than
     typical, absent expected delimiter tokens) and warn or refuse.
     Belt-and-braces — does not prevent the corruption, only catches
     it after the body has already been eaten. False positives
     possible.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-*.ts`
  for code changes; `agent-tools/README.md §"CLI Norms"` for caller
  guidance; `.agent/memory/operational/pending-graduations.md` for
  cross-session trigger trace.
- **Status**: option 1 (`--body-file`) addressed in working tree
  2026-05-22 (Ferny Swaying Leaf, this entry's commit). Options 2 and
  3 remain DEFERRED — open for future agents whose work surfaces a
  second instance of templated-event need (for option 2) or audit
  drift in dispatched bodies (for option 3).
- **Owner direction status**: standing (owner stated 2026-05-22:
  "make sure the other options are included in the appropriate,
  discoverable plan surface").

### F-33 — `/remember` compression can write assistant-prose contamination

- **Source**: curator handoff
  `.agent/state/collaboration/handoffs/curator-role-handoff-2026-05-24-vining-to-breezy.md`
  §§3.5 and 5.1; pending-graduations entry
  "`/remember` plugin write-time contract gap".
- **Surface**: external `/remember` plugin `ndc` pipeline (`now.md` →
  `today-YYYY-MM-DD.md`) and `.remember/logs/memory-2026-05-24.log`.
- **Observed**: daily compressed `.remember` files contained Claude assistant
  draft prose interleaved with legitimate waypoint summaries; the same audit
  found `[ndc] ERROR: produced empty result` at 10:09:39 on 2026-05-24.
- **Expected**: plugin-managed capture buffers preserve waypoint-summary shape;
  empty or assistant-prose output is rejected before write or recorded as a
  structured validation failure.
- **Candidate cure**: upstream write-time output validation for the compression
  contract: reject empty output, detect assistant-prose contamination, and keep
  the previous valid buffer state when validation fails.
- **Target surface**: upstream `/remember` plugin contract or issue; this
  repo-local entry is the routing pointer and evidence index, not the buffer
  mutation site.
- **Status**: open — routed from pending-graduations 2026-05-24; external
  plugin implementation still required.
- **Owner direction status**: standing (curators must not mutate plugin-managed
  buffers directly; route the contract gap).

### F-31 — Commit-msg hook depends on unpinned `pnpm dlx commitlint`

- **Source**: Radiant Illuminating Twilight attempting the WS2.1 graph-ingest
  commit on 2026-05-12.
- **Surface**: `.husky/commit-msg` and
  `agent-tools/scripts/check-commit-message.sh`.
- **Observed**: The real `git commit` passed staged prettier,
  markdownlint-staged, shell lint, and full turbo, then failed in
  `commit-msg`. The hook invokes `pnpm dlx commitlint --edit`, which resolved
  `commitlint@21.0.1` and then failed fetching unpublished
  `@commitlint/message@21.0.1` from the npm registry. Local
  `pnpm exec commitlint` resolved the repo-pinned `@commitlint/cli@21.0.0`
  and validated the same wrapped message successfully.
- **Expected**: Commit-message validation should use the repo-pinned
  dependency graph and should not depend on the latest external `commitlint`
  package at commit time.
- **Candidate cure**: Change the hook and the preflight helper to use
  `pnpm exec commitlint --edit <file>` from the repo root. Keep the message
  check isolated, but bind it to the lockfile rather than a live dlx resolve.
- **Target surface**: `.husky/commit-msg`;
  `agent-tools/scripts/check-commit-message.sh`; commit skill recipe
- **Status**: open

### F-34 — Legacy routing diagnostics flood watcher reads

- **Source**: Hidden Dimming Threshold 2026-05-27 start-right-team bootstrap;
  active napkin source archived as
  `.agent/memory/active/archive/napkin-2026-05-27-hidden-dimming-threshold-curation.md`.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms watch` and
  `comms inbox` classification over historical legacy events.
- **Observed**: `comms watch --seed-from-now` and `comms inbox` can flood
  stdout with `[routing-legacy-fallback]` diagnostics while classifying older
  legacy events, even when the caller only needs quiet all-channel monitoring
  for the current session.
- **Expected**: Watcher/inbox output keeps new-event signal readable. Legacy
  fallback diagnostics remain available for audit, but do not drown the
  operational stream by default.
- **Candidate cure**: Add diagnostic throttling or an explicit diagnostics
  mode for legacy fallback rendering, preserving the audit path while keeping
  watcher output suitable for start-right-team liveness.
- **Target surface**: `agent-tools/src/collaboration-state/comms-relevant-events.ts`
  and comms watch/inbox rendering.
- **Status**: open
- **Owner direction status**: standing (agent-observed tooling friction is
  first-class user feedback).

### F-35 — `comms append`/`send --help` hides the `--tag heartbeat` typed-arg mode

- **Source**: Windward Gliding Squall (`ab2bcd`) 2026-06-04 broadcast comms
  event `fa7eb7df`; owner-relayed in-session.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms append --help`
  (and the mirrored `comms send` path).
- **Observed**: The `--help` usage line lists `(--body | --body-file)` as
  required and `--tag` as accepting `[failure-mode, behaviour-note, heartbeat]`,
  but does NOT surface that `--tag heartbeat` switches modes: it REJECTS
  `--body`/`--body-file` and instead REQUIRES the typed state args
  `--claim-id --intent-id --branch --current-cycle-label`. A heartbeat Monitor
  built from `--help` plus the `liveness-heartbeat-cron` rule prose passed
  `--body` and failed every cycle (exit 2) until the agent ran it manually to
  read the (excellent) runtime error. The exact flag names lived only in the
  runtime error, not in `--help`.
- **Expected**: `comms append --help` reveals the heartbeat-mode flag set so an
  agent building a heartbeat loop from `--help` alone composes a valid
  invocation first time.
- **Candidate cure**: document the heartbeat mode inline in the `comms append`
  AND `comms send` help strings (both route `--tag heartbeat` through the same
  typed-state body composer in `comms-heartbeat-cli.ts`). A static inline note
  beats a dynamic branch — an agent reading `--help` with no flags sees both
  modes.
- **Target surface**:
  `agent-tools/src/collaboration-state/cli-specs.ts` (help wiring) →
  help strings extracted to
  `agent-tools/src/collaboration-state/cli-spec-help.ts`;
  regression tests in
  `agent-tools/tests/collaboration-state/collaboration-state.unit.test.ts`.
- **Status**: addressed-in-working-tree-2026-06-04 (Fiery Forging Ash) —
  `comms append`/`send --help` now document `HEARTBEAT MODE` with the typed
  state args and the `--body`/`--body-file` rejection; help text extracted to a
  dedicated module so the spec table stays under its `max-lines` ceiling as
  help text grows; CLI-level help tests assert both commands. Pending commit;
  replace with `addressed-in-<commit-sha>` after landing.
- **Owner direction status**: standing (F-09 discoverability family —
  agent-observed tooling friction is first-class user feedback).

### F-36 — `pnpm agent-tools:*` wrapper preamble pollutes captured stdout

- **Source**: Windward Gliding Squall (`ab2bcd`) 2026-06-04 consolidated
  frictions (item 3), directed event `50299513`.
- **Surface**: `pnpm agent-tools:collaboration-state -- <cmd>` (the root
  `agent-tools:*` script wrappers).
- **Observed**: The pnpm wrapper prints two `$ ...` preamble lines (the
  `--filter` line and the `cd .. && node agent-tools/dist/...` recipe) ahead of
  the command's real stdout. Capturing a machine-readable value (e.g. a
  returned `event_id`) needs `tail -n +3` or filtering, which is brittle for
  scripting.
- **Expected**: A scriptable path that emits only the command's own stdout.
- **Candidate cure**: a `--quiet`/`--porcelain` mode emitting only
  machine-readable output, and/or document the direct
  `node agent-tools/dist/src/bin/agent-tools.js ...` invocation for scripting
  (the direct invocation is already clean — it is what the all-channels
  watcher and these read commands use — but it is not advertised for
  scripting). Sibling to F-06 / F-23 (the build-prelude / hot-path family);
  route through the same hot-path split rather than per-command.
- **Target surface**: root `package.json` agent-tools scripts;
  `agent-tools/README.md` §"CLI Norms"; possibly the P-Foundation hot-path
  split named in F-19/F-23.
- **Status**: open.
- **Owner direction status**: standing (agent-observed tooling friction is
  first-class user feedback).

---

### F-37 — Shipped skills generator diverges from PDR-051 §Required

- **Source**: skills audit 2026-06-14 (this session); owner direction to record
  gaps and defer review.
- **Surface**: `agent-tools/src/skills-adapter-generate/` (generator + checker);
  `.agent/skills/*/SKILL-CANONICAL.md` frontmatter; `scripts/validate-portability.ts`.
- **Observed**: PDR-051's core landed (canonical filename, two surfaces, drift
  gate, command retirement) but in a reduced form: generator emits only
  `{name, description}`; no owned/ingested consistency check (`lock.ts` present
  but unwired); `metadata.owned` on 2 of ~22 owned skills; no bytewise
  supporting-file copy; no `claude-*` hoisting; a non-spec top-level
  `classification` key is silently dropped. `skills-lock.json` is empty (no
  ingested skills), so the owned/ingested apparatus is wholly unexercised.
  The owning plan was never reconciled — todos read `pending` while the code shipped.
- **Expected**: either the implementation satisfies PDR-051 §Required, or
  PDR-051 is amended to record the deferred/YAGNI scope, and the plan reflects
  reality.
- **Candidate cure**: a dedicated review/analysis session (owner-deferred
  2026-06-14) decides amend-PDR-down vs close-gaps-as-defects; the plan's
  §Reality Reconciliation gap ledger is the input.
- **Target surface**: PDR-051; the owning plan
  [`current/skills-standardisation-and-adapter-generator.plan.md`](../../plans-backlog-2026-07/agent-tooling/current/skills-standardisation-and-adapter-generator.plan.md)
  (§Reality Reconciliation); generator + validator.
- **Status**: recorded — review deferred to a later session (owner direction
  2026-06-14). Gap ledger lives in the owning plan's §Reality Reconciliation.
  Partially addressed 2026-09-09 on the Oak line (MCP-706, ADR-125 amendment of
  2026-09-09), carried in at the 1.185.0 sync of 2026-09-17: the spec-portable
  fields `license`, `compatibility`, `metadata` and `allowed-tools` pass through,
  quoted, to both adapter surfaces, and a malformed spec field refuses the
  canonical; the prefix applies to every canonical, so `metadata.owned` (quoted
  `"true"`) is declared metadata rather than the trigger. Still open from the
  2026-06-14 observation: the owned/ingested consistency check and `claude-*`
  hoisting.
- **Owner direction status**: standing (agent-observed tooling friction is
  first-class user feedback); review-timing session-scoped (deferred 2026-06-14).

---

### F-38 — Literal control bytes in source need a mechanical pre-commit screen

- **Source**: comms events `4fd66dc5` (Sylvan, 2026-06-10) + `f305c720`
  (Prismatic, PR-180 cycle); `distilled.md` §Curation enforcement. Migrated from
  `pending-graduations.md` 2026-06-15 (consolidation; FIRED second instance).
- **Surface**: repo-validator / lint tier; any Edit-tool write of escape-bearing
  source.
- **Observed**: a literal `0x1F` separator fooled a reviewer AND a first-hand
  verifier (invisible in diff/grep); an Edit-tool write later materialised an
  escape sequence as a literal `0x1F` byte in a dedup key. Both caught only by
  ad-hoc `cat -v` / `od` vigilance, which the cross-experience synthesis names as
  the non-durable mechanism.
- **Expected**: a mechanical gate rejects control bytes `< 0x20` (other than
  tab/newline/CR) in tracked text/source files.
- **Candidate cure**: a control-byte scan at the repo-validator or lint tier.
- **Target surface**: `agent-tools/src/validators/` (or lint tier).
- **Status**: open (behavioural cure live in `distilled.md`; structural gate
  unbuilt).
- **Owner direction status**: standing.

### F-39 — Wrap-aware continuation-line lint for the MD004 list-marker trap

- **Source**: pre-position `0f36d756` item 6 + Arboreal napkin entry + a
  commit-gate instance; FIVE instances, four authors. Migrated from
  `pending-graduations.md` 2026-06-15.
- **Surface**: markdownlint MD004; authoring of ~100-char-wrapped prose.
- **Observed**: reflowing wide prose wraps a continuation line so it starts with
  a list-marker character (`+`, `-`, or `*` followed by a space), and MD004 reads
  it as an inconsistent list marker. Reword cures are vigilance-shaped; the
  commit-gate catch was mechanical.
- **Expected**: wrap output cannot silently acquire markdown list semantics.
- **Candidate cure**: an authoring-reflex clause (audit wrap output for
  accidental markdown semantics) OR a wrap-aware continuation-line check at the
  lint tier.
- **Target surface**: markdownlint config / a wrap-aware lint check; authoring
  guidance.
- **Status**: open.
- **Owner direction status**: standing.

### F-40 — Coverage-matrix-vs-implementation drift validator (ADR-121)

- **Source**: Lanternlit curation pass (ADR-121/hook drift fix `6f280f9f`).
  Migrated from `pending-graduations.md` 2026-06-15 (was "routed 2026-06-11 —
  agent-tools implementation lane"; no plan home found, so captured here).
- **Surface**: ADR-121 §Coverage matrix vs `.husky/pre-commit` +
  `.github/workflows/ci.yml`.
- **Observed**: the pre-commit hook silently drifted from ADR-121's coverage
  matrix (omitted knip + depcruise, added build). Doc-to-doc drift was reconciled
  and the matrix single-sourced in ADR-121, but the matrix still duplicates the
  *implementation*.
- **Expected**: the documented coverage matrix is verified by the implementation
  and fails loudly on the next drift.
- **Candidate cure**: a repo-validator that parses ADR-121 §Coverage matrix and
  asserts each surface column matches the live hook/CI command sets.
- **Target surface**: `agent-tools/src/validators/coverage-matrix-matches-hooks`.
- **Status**: open.
- **Owner direction status**: standing.

### F-41 — Collaboration-CLI relative-path + git-common-dir resolution

- **Source**: `pending-graduations.md` "due" item (Scorched/Prismatic/Nebulous/
  Tempest — six instances 2026-06-11/12). Migrated 2026-06-15.
- **Surface**: collaboration-state claims/comms/commit-queue write commands
  (`--active`/`--closed`/`--comms-dir`/`--seen-file`).
- **Observed**: relative paths from a stale or worktree cwd crash
  (MODULE_NOT_FOUND / FileNotFoundError) or — worse — write to the WRONG registry
  behind a true-looking proof line (the wrapped-exit-codes false-green pattern).
  commit-queue write commands expose NO registry path option, so a worktree seat
  resolves its own registry from cwd and is locked out of the shared queue
  (`enqueue` rejected a valid shared-registry claim as unknown).
- **Expected**: write commands resolve the coordination home across worktrees
  (e.g. via the git common dir) or refuse relative paths loudly, naming
  shell-cwd persistence (any prior `cd`) as the trigger.
- **Candidate cure**: resolve registry/comms paths against a discovered
  repo/coordination-home root; commit-queue write commands gain a registry path
  option.
- **Target surface**: agent-tools collaboration-state path resolution. (Verified
  2026-06-15: `collaboration-state-write-safety.plan.md` does NOT carry this.)
- **Status**: open.
- **Owner direction status**: standing.

### F-42 — Comms `reply`/`show` need git-style event-id prefix resolution

- **Source**: `pending-graduations.md` "due" item (Prismatic 62d747c4 +
  pre-position 0f36d756 item 4). Migrated 2026-06-15.
- **Surface**: collaboration-state comms reply/show.
- **Observed**: an 8-char event-id prefix exits 2 loud, while the corpus
  circulates short prefixes (titles, sweep output, napkin citations), so agents
  naturally carry them.
- **Expected**: the CLI resolves unambiguous event-id prefixes against the comms
  dir, erroring loudly only on ambiguity.
- **Candidate cure**: prefix resolution in comms reply/show.
- **Target surface**: agent-tools comms reply/show.
- **Status**: open.
- **Owner direction status**: standing.

### F-43 — Comms-watch zombie-process residuals (kill-tree, census, dir-scaled budget)

- **Source**: `pending-graduations.md` "due" item (pre-position 0f36d756 item 7,
  Nebulous, the 120s-death-at-14:16Z, and the Director lingering-process audit).
  Migrated 2026-06-15.
- **Surface**: collaboration-state comms watch + its supervising Monitor/cron.
- **Observed**: the fail-loud drain-timeout emits WATCHER ERROR but the node
  process does NOT exit — dead watchers linger as zombie co-writers on the same
  seen-file/heartbeat-file (three writers on one file; two orphans survived a
  stood-down session), and zombie drains plausibly feed the I/O load that kills
  subsequent drains. A fixed step-timeout loses to a growing comms dir under
  concurrent load.
- **Expected**: a timed-out watcher exits cleanly; no zombie co-writers; drain
  budget scales to dir size (or comms-dir archival reduces load).
- **Candidate cure**: THREE residuals — (a) supervisor kill-tree; (b)
  stale-process census (ps for prior watchers on the same seen-file before any
  same-seen-file restart); (c) dir-size-scaled drain budget. The timeout→
  EXIT-NON-ZERO path is covered by `comms-watch-hang-hardening.plan.md` c1
  (pending landing); that plan's §Non-goals DELIBERATELY scopes out
  supervisor/harness (kill-tree) and uses a fixed budget — so (a)/(b)/(c) are
  genuinely unhomed.
- **Target surface**: agent-tools comms watch supervisor + restart guidance; the
  comms-corpus archival path is owner-gated (preservation pause).
- **Status**: open (partial: timeout-exit in comms-watch-hang-hardening c1).
- **Owner direction status**: standing.
- **Long-form analysis**:
  [`comms-watch-drain-timeout-analysis-2026-06-29.md`](../../reports/comms-watch-drain-timeout-analysis-2026-06-29.md)
  (Kraken spins Headland; adversarially verified, sources re-checked first-hand) —
  confirms the per-cycle full-dir O(total) read+parse+validate against source, and
  **corrects the cause**: a busy session's drain-deaths at ~2600 files were per-file
  I/O contention under host load (corpus +1.28% while the exceeded deadline tripled),
  NOT corpus size (the size→death link was FH-retracted — `kern.boottime`-confounded).
  So cure (c) "dir-size-scaled budget" aims at the wrong variable; the lesson is keep
  budgets SHORT + fail-fast-restart. The safe incremental-read home is
  [`comms-watch-storage-redesign.plan.md`](../../plans-backlog-2026-07/agent-tooling/current/comms-watch-storage-redesign.plan.md)
  WS2's mtime-watermark, not a naive `created_at` cursor (the seen-set does not backstop
  unread files → silent-miss).

### F-44 — `claims list` freshness_status ignores the live heartbeat stream (SAFETY)

- **Source**: Snapper binds Coral (`0beea7`) successor-in-waiting grounding
  2026-06-15; comms behaviour-note `9e3b5b01`.
- **Surface**: collaboration-state claims list / claims status.
- **Observed**: freshness_status is computed from `claimed_at + freshness_seconds`
  alone, ignoring the agent's live heartbeat comms-event stream. A demonstrably
  live agent (heartbeating every ~4 min, recent commit) was reported "stale". An
  agent trusting `freshness_status: stale` would conclude a live peer is dead and
  barge into its active claim — the exact collision `respect-active-agent-claims`
  exists to prevent.
- **Expected**: **liveness and freshness are SEPARATE signals** (ratified
  2026-06-27, PDR-118 §4: "its freshness window is retired as a liveness signal and
  survives only as claim-TTL housekeeping, never read as alive"). Freshness
  (`claimed_at + freshness_seconds`) stays a staleness predicate for consolidation/
  archival; **liveness is PDR-078 event-recency** — any event (heartbeat or
  substantive) from the role within the staleness threshold. The bug is that
  liveness *consumers* read the freshness field; the fix is to point them at
  event-recency, **not** to fold heartbeat into freshness (that re-conflates).
- **Candidate cure**: move every liveness consumer off `freshness_status` onto a
  PDR-078 event-recency signal **WITH the PDR-118 OQ5 consumer-absent fallback**
  (when heartbeats are suspended — solo / n=2 / live-conductor, PDR-078 §4 — an
  actively-claimed agent falls back to claim-presence + direct observation, so it
  is NOT read dead). **A naive event-recency swap is unsafe**: it reads a
  heartbeat-exempt n=2/solo peer as dead and would permit the blind claim the
  watcher-gate exists to prevent (the F-95 founding failure). This makes the code
  fix **decision-class** — it needs the OQ5 composed mechanism, not a unilateral
  swap (tracked in `cost-of-collaboration.plan.md` §Team-session-readiness as the
  "composed liveness" item).
- **Consumers to fix (grounded 2026-06-28)**: `active-agents.ts` `visibilityStatus`
  (l.146-165) + `liveAgentIdentities` (l.226-237, filters `freshness_status ===
  'fresh'`); `claims-open-watcher-gate.ts` (l.37-39, the live-agent test);
  `cli-claim-query-commands.ts`; the TUI `operator-value.ts` / `snapshot.ts`
  `visibility_status` consumers. Plus F-98's stale cure-text ("liveness is the
  watcher heartbeat mtime" — mtime proves only watcher-presence, not agent
  liveness).
- **Target surface**: agent-tools collaboration-state claims freshness + the
  liveness consumers above; the schema field comments are corrected (2026-06-28).
- **Status**: open (behavioural mitigation: freshness_status is input-to-verify
  against the heartbeat stream); the structural code fix is gated on the OQ5
  composed-liveness design.
- **Owner direction status**: standing.

### F-45 — Untracked-by-design registry/dirs do not self-init

- **Source**: Rigel binds Meridian (`b475ee`) + Snapper (`0beea7`) 2026-06-15
  bootstrap; napkin frictions.
- **Surface**: collaboration-state claims open/close; comms watcher seen-file dir.
- **Observed**: active-claims.json and closed-claims.archive.json are
  untracked-by-design (ADR-199/PDR-094), so absent on fresh instance-state — the
  EXPECTED fresh state. The first `claims open` dies ENOENT exit 2 (no auto-init,
  no guidance); `claims close` dies ENOENT on absent closed-claims.archive.json
  the same way. Recovery needs reading the schema source and hand-writing the
  empty registry. Sibling: the comms-seen parent dir needs a manual `mkdir -p`.
- **Expected**: write commands self-init an empty registry when the file is
  absent (absence is the expected fresh state), or a `claims init` exists, or
  ENOENT re-throws guidance naming the cure; same self-init for the comms-seen
  dir.
- **Candidate cure**: self-init on absent untracked-by-design registry/dir.
- **Target surface**: agent-tools collaboration-state write commands + comms
  watch seen-dir.
- **Status**: open.
- **Owner direction status**: standing.

### F-46 — commit-queue write-command help must expose the full identity tuple

- **Source**: `pending-graduations.md` (Lofty/Lacustrine closeouts; routed
  2026-06-11, no plan home found). Migrated 2026-06-15 (like F-40).
- **Surface**: collaboration-state commit-queue enqueue/guard.
- **Observed**: enqueue/guard require identity `--id` (UUID), but usage text
  displayed agent name/platform/model/session-prefix and omitted the UUID field —
  avoidable closeout friction.
- **Expected**: write-command help/validation shows every required identity
  field including the UUID.
- **Candidate cure**: help text + validation enumerate the full identity tuple.
- **Target surface**: agent-tools commit-queue UX.
- **Status**: open.
- **Owner direction status**: standing.

### F-47 — Platform identity-seed observability (absent seed → invisible session)

- **Source**: `pending-graduations.md` (Ashen 2026-06-02; Cirrus 2026-05-31;
  routed 2026-06-11 identity-observability lane; trigger fired 2026-06-04, second
  instance). Migrated 2026-06-15.
- **Surface**: platform host hooks / agent-tools identity; Cursor especially
  (`PRACTICE_AGENT_SESSION_ID_CURSOR`).
- **Observed**: a Cursor session whose `PRACTICE_AGENT_SESSION_ID_CURSOR` was
  absent from the shell could not claim or broadcast, so a broad sweep was
  invisible to active-claims/comms — a host hook/environment gap, not an agent
  behaviour failure. Two instances, different agents.
- **Expected**: a machine-level check surfaces a missing/unresolvable identity
  seed at session open.
- **Candidate cure**: an identity-seed preflight/observability check at the
  host-hook layer.
- **Target surface**: agent-tools identity preflight + platform hooks.
- **Status**: open.
- **Owner direction status**: standing.

### F-48 — Shell-significant collaboration-CLI arguments need a structural affordance

- **Source**: `pending-graduations.md` (longitudinal napkin review F2; multiple
  instances — comms backticks, unquoted `**` claim patterns, unquoted globs).
  Migrated 2026-06-15.
- **Surface**: collaboration-state comms/claims args the shell expands before the
  CLI validates.
- **Observed**: markdown backticks in comms bodies, unquoted `**` claim patterns,
  and unquoted active-claim/comms globs repeatedly mis-expand; the shell expands
  before the CLI can validate.
- **Expected**: shell-significant args cannot silently mis-expand.
- **Candidate cure**: `--area-pattern-file` / `--body-file` (the latter
  DELIVERED for bodies), quote-safe help examples, wrapper defaults, or another
  structural affordance — not a prose reminder.
- **Target surface**: agent-tools collaboration-state CLI UX.
- **Status**: partially-addressed (`--body-file` delivered for comms bodies;
  pattern/glob args remain).
- **Owner direction status**: standing.

### F-49 — CLI-UX residuals: pnpm wrapper masks usage text; check-commit-message flag is `-F`

- **Source**: Snapper (`0beea7`) + Rigel (`b475ee`) 2026-06-15.
- **Surface**: `pnpm agent-tools:*` recursive wrapper; check-commit-message.
- **Observed**: (a) `pnpm agent-tools:collaboration-state <bad subcommand/flag>`
  dies `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL` exit 2, masking the CLI's own helpful
  usage/error text (visible only when calling the dist binary directly). (b)
  check-commit-message `--file` exits 2; the flag is `-F`.
- **Expected**: the wrapper passes the CLI's stderr usage text through on
  non-zero exit; flag naming is discoverable/consistent.
- **Candidate cure**: wrapper stderr pass-through; `-F` documented or `--file`
  aliased.
- **Target surface**: agent-tools pnpm scripts + check-commit-message help.
- **Status**: open (low priority).
- **Owner direction status**: standing.

### F-50 — Relative-link + anchor resolution check missing from the gate tier

- **Source**: `pending-graduations.md` (Scorched candidate 0d8138; PR 177 shipped
  three off-by-one `../../../` report links through a 103-task green pre-push
  chain, caught by a review bot not a gate). Migrated 2026-06-15.
- **Surface**: markdownlint / repo-validators gate tier.
- **Observed**: markdownlint checks style, never link resolution, so dead
  relative links and bad anchors ride a green gate chain. Once-fix landed
  fe35219d8; the recur-proof cure is unbuilt.
- **Expected**: a relative-link + anchor resolution check fails loudly in the
  gate tier on a dead link.
- **Candidate cure**: a link-resolution + anchor check at the
  repo-validators/markdownlint tier (sibling of F-38/F-40 unbuilt gate checks).
- **Target surface**: `agent-tools/src/validators/` or markdownlint tier.
- **Status**: open.
- **Owner direction status**: standing.

### F-51 — Worktree vocab-gen needs the gitignored bulk-downloads (symlink setup)

- **Source**: `pending-graduations.md` (Prismatic closeout 62d747c4 / event
  f305c720; worked once, PR-180 cycle). Migrated 2026-06-15.
- **Surface**: worktree setup for `apps/oak-search-cli` vocab-gen; team-opener
  §Worktree setup (Director-owned prompt file).
- **Observed**: vocab-gen in a worktree needs
  `apps/oak-search-cli/bulk-downloads` (gitignored, machine-local); symlinking
  the data files from the primary checkout into the worktree skeleton works and
  stays git-invisible. The drafted opener line was handed to the Director but its
  landing is unverified. Sibling gotcha: turbo FULL-TURBO replay on sdk-codegen
  masked that `data.json` is written by vocab-gen — know the generator→task
  mapping before assuming a regen ran.
- **Expected**: the team opener documents the worktree bulk-downloads symlink
  step; the generator→task mapping is discoverable.
- **Candidate cure**: add the symlink line to the team-opener §Worktree setup;
  document the vocab-gen→data.json mapping.
- **Target surface**: team-opener prompt (Director-owned) / build-system docs.
- **Status**: open.
- **Owner direction status**: standing.

### F-52 — `evaluateParityChecks` lacks focused unit coverage

- **Source**: `pending-graduations.md` Legacy Backlog (2026-05-10
  commands-retirement reviewer follow-up). Migrated 2026-06-15.
- **Surface**: `agent-tools/src/core/health-probe-parity.ts`.
- **Observed**: `evaluateParityChecks` is only exercised through the composed
  health-probe path; no focused unit coverage for reviewer-adapter and
  registration parity.
- **Expected**: focused unit tests over the parity evaluator at a pure seam.
- **Candidate cure**: add a unit test cycle for `evaluateParityChecks`.
- **Target surface**: `agent-tools` test suite.
- **Status**: open.
- **Owner direction status**: standing.

### F-53 — `getSkillPermissionIssues` live skill-dir test path uncovered

- **Source**: `pending-graduations.md` Legacy Backlog (2026-05-10
  commands-retirement reviewer follow-up). Migrated 2026-06-15.
- **Surface**: `validate-portability-helpers` / `getSkillPermissionIssues`.
- **Observed**: live calls use `claudeCommandFiles: []` plus `claudeSkillDirs`,
  while existing tests still cover only command-file inputs.
- **Expected**: tests cover the live skill-dir path.
- **Candidate cure**: helper cleanup + test cycle for the skill-dir path.
- **Target surface**: `agent-tools` portability helpers + tests.
- **Status**: open.
- **Owner direction status**: standing.

### F-54 — Pre-commit hook omits `portability:check` / `skills:check`

- **Source**: `pending-graduations.md` Legacy Backlog (2026-05-10
  commands-retirement config review). Migrated 2026-06-15.
- **Surface**: `.husky/pre-commit` vs ADR-121 coverage matrix.
- **Observed**: `.husky/pre-commit` does not run `pnpm portability:check` or
  `pnpm skills:check`; pre-push and full `pnpm check` cover adjacent routes, so
  adapter/portability drift can pass the commit gate.
- **Expected**: the commit gate covers portability/skills drift, or ADR-121
  documents the deliberate omission.
- **Candidate cure**: add the two checks to pre-commit, or an ADR-121 amendment
  (pairs with F-40 coverage-matrix validator).
- **Target surface**: `.husky/pre-commit` / ADR-121.
- **Status**: open.
- **Owner direction status**: standing.

### F-55 — Comms write-side must refuse self-only addressing (two-participant invariant)

- **Source**: `pending-graduations.md` Legacy Backlog (owner direction
  2026-05-21: "private messages must have at least two participants"). Migrated
  2026-06-15.
- **Surface**: `agent-tools/src/collaboration-state/comms-messages.ts`.
- **Observed**: the read-side `classifyEventForAgent` self-excludes correctly,
  but the write-side does NOT refuse a narrative event whose
  `addressed_to === author.agent_name`, nor a directed event whose `from === to`.
- **Expected**: a write-side validator refuses self-only addressing at write
  time.
- **Candidate cure**: a write-side validator (single function plus unit tests).
- **Target surface**: `agent-tools` comms message construction.
- **Status**: open (owner-directed).
- **Owner direction status**: standing.

### F-56 — collaboration-state operator-UX backlog (residual)

- **Source**: `pending-graduations.md` Legacy Backlog (2026-05-12 Volcanic
  distilled-stage; cost-of-collaboration P5/P8). Migrated 2026-06-15.
- **Surface**: collaboration-state CLI operator ergonomics.
- **Observed**: residual UX gaps beyond those already captured — a
  protocol-position command (report current intent/phase/next action); built-CLI
  smoke must cover help paths and real read/write paths; a missing `--seen-file`
  should mean an empty seen set (not an error); directed-message targeting needs
  discoverable presence from fresh claims and recent comms. (Already covered
  elsewhere: `--active` default = F-41; long-content `--body-file` DELIVERED
  2026-06-11; pnpm-wrapper / flag UX = F-49.)
- **Expected**: the operator can self-locate and the CLI defaults safely.
- **Candidate cure**: route through the cost-of-collaboration P5/P8 lane or
  split into tool tickets.
- **Target surface**: agent-tools collaboration-state CLI.
- **Status**: open.
- **Owner direction status**: standing.

### F-57 — Generated-adapter/doc drift check missing from the blocking commit gate

- **Source**: `pending-graduations.md` (2026-06-07 Eclipsed Watching Veil; the
  `oak-consolidate-until-done` adapter drift `a4c4c047` that red-lit `pnpm check`
  yet landed committed). Migrated 2026-06-15.
- **Surface**: `.husky/pre-commit` vs generator-vs-source checks.
- **Observed**: `skills-adapter-generate --check` (and sibling generator-vs-
  source checks) live only in the comprehensive `pnpm check`, not the blocking
  commit gate, so generated-doc/adapter drift can land committed (doctrine
  without mechanism, in the gate-config domain).
- **Expected**: the blocking commit gate runs the generated-adapter drift check,
  mirroring the knip+depcruise→pre-commit fix that closed the prior ADR-121
  drift class.
- **Candidate cure**: wire `skills-adapter-generate --check` into
  `.husky/pre-commit` (pairs with F-40 / F-54).
- **Target surface**: `.husky/pre-commit` / ADR-121 / build-system.md.
- **Status**: open.
- **Owner direction status**: standing.

### F-58 — Readers of untracked-by-design `.agent/state` paths must tolerate absence

- **Source**: `pending-graduations.md` (2026-06-14 Whirlwind WS7;
  `validate-collaboration-state` crashed ENOENT twice in CI on a fresh clone;
  fixed reactively `356e76f59` + `7da12a82f`). Migrated 2026-06-15.
- **Surface**: any reader of untracked `.agent/state/collaboration/` paths
  (validators, comms watcher, statusline scans, curator tooling).
- **Observed**: the WS7 untrack created a standing hazard class — a now-untracked
  path is absent in a fresh clone; the validator was fixed reactively but the
  class is unswept.
- **Expected**: every reader treats an absent untracked path as the clean empty
  state, not a fault.
- **Candidate cure**: a one-pass audit of all readers of untracked `.agent/state`
  paths for absence-tolerance (plus a shared `readDirOrEmpty` /
  `optionalWhenAbsent` helper); candidate rule "untracked-by-design readers
  tolerate absence". Sibling of F-45 (write-side self-init).
- **Target surface**: agent-tools readers + ADR-199 consequences note.
- **Status**: open.
- **Owner direction status**: standing.

### F-59 — commit-queue `-- commit` workflow spawn/capture defect (P1)

- **Source**: Marlin weaves Marsh carry-forward (2026-06-14 napkin). Migrated
  2026-06-16 during napkin rotation.
- **Surface**: collaboration-state commit-queue `-- commit` workflow.
- **Observed**: the commit-queue `-- commit` workflow fails while the standalone
  `git commit -F … -- <files>` passes — captured hook output dies at the
  depcruise line; the defect is in the workflow's spawn/capture environment, not
  the tree/hooks/message.
- **Expected**: the commit-queue commit workflow succeeds wherever the standalone
  commit does.
- **Candidate cure**: investigate the workflow's spawn/capture environment
  (hook-output capture / process spawn).
- **Target surface**: agent-tools commit-queue commit workflow.
- **Status**: open (P1; no plan home yet).
- **Owner direction status**: standing.

### F-60 — non-reproducing pre-push failures under concurrent worktree gate runs

- **Source**: `pending-graduations.md` (2026-06-11/12; two lanes hit
  non-reproducing pre-push failures). Migrated 2026-06-16 (decision-debt drain).
- **Surface**: pre-push gate under concurrent worktree gate runs.
- **Observed**: two lanes in one window hit non-reproducing pre-push failures;
  suspect a shared turbo cache under concurrent gate runs across worktrees.
- **Expected**: the pre-push gate is deterministic across concurrent worktrees.
- **Candidate cure**: capture the full log and do one clean re-run before treating
  a pre-push red as content-rooted; investigate per-worktree turbo cache isolation.
- **Target surface**: build-system / turbo config investigation.
- **Status**: open (escalates if a third lane hits it).
- **Owner direction status**: standing.

### F-61 — PreToolUse safety hooks must run prebuilt artefacts, not `pnpm exec tsx`

- **Source**: `pending-graduations.md` (2026-05-31, commit `1851eed`). Migrated
  2026-06-16 (decision-debt drain).
- **Surface**: PreToolUse safety hooks.
- **Observed**: per-call TS recompile (~1-2s via `pnpm exec tsx`) blows the 5s
  hook timeout under concurrent load, so the guard fails OPEN.
- **Expected**: hooks run prebuilt artefacts well within the timeout.
- **Candidate cure**: invoke `node dist/...` directly; guarantee `dist` via the
  install lifecycle (postinstall + pre-commit build).
- **Target surface**: PreToolUse hook execution; candidate ADR
  (hook-execution-from-prebuilt-artefacts).
- **Status**: partially-addressed — `validate-pretooluse-guard-routing` now asserts
  guards route through the shim; verify the dist-build lifecycle guarantee closes
  the fail-open window fully.
- **Owner direction status**: standing.

### F-62 — relocating tsx-invoked entry points silently breaks knip's entry config

- **Source**: `pending-graduations.md` (2026-05-31 knip failure). Migrated
  2026-06-16 (decision-debt drain).
- **Surface**: `knip.config.ts` entry globs.
- **Observed**: relocating tsx-invoked entry points (`scripts/` → `src/`) made the
  whole dependency graph read as unused.
- **Expected**: entry-point relocations do not silently break knip.
- **Candidate cure**: update the `knip.config.ts` entry list on any entry-point
  relocation; candidate discipline "knip entry config tracks entry-point moves".
- **Target surface**: `knip.config.ts` + an entry-relocation checklist.
- **Status**: open (discipline note).
- **Owner direction status**: standing.

### F-63 — negation-contrast tombstone form needs a structural detector

- **Source**: `pending-graduations.md` (2026-05-31;
  `no-tombstones-for-removed-ideas.md` §"Why This Rule Is Strict"). Migrated
  2026-06-16 (decision-debt drain).
- **Surface**: no-tombstones enforcement (write-time PreToolUse policy +
  output-time review).
- **Observed**: the negation-contrast form of tombstoning ("X, not Y"; "built
  fresh, never a bridge") is a *structural* pattern, not a fixed literal; the
  write-time hook carries only high-signal literals, and a naive block on
  "never" / "rather than" / "instead of" false-positives unacceptably.
- **Expected**: the negation-contrast form is detectable without unacceptable
  false positives.
- **Candidate cure**: a smarter structural detector OR an output-time review pass.
- **Target surface**: no-tombstones enforcement tooling.
- **Status**: open (trigger: a viable low-false-positive detector design OR owner
  direction).
- **Owner direction status**: standing.

### F-64 — Editing an append-only channel file with the Edit tool re-emits the whole channel to watchers

- **Source**: napkin 2026-06-16 (Snapper binds Coral closeout); routed here at the
  graduation drain (Skunk hunts Crescent, 2026-06-16) — the sibling of the
  markdownlint MD004 friction (F-39) the same closeout routed.
- **Surface**: ArcAngel / `.agent/collaboration/rapid-comms/` append-only channel
  files, written with the Edit tool; `tail -F` channel watchers.
- **Observed**: appending to an append-only channel file via the Edit tool rewrites
  the file (new inode / full-content write), so a `tail -F` watcher re-emits the
  entire channel rather than only the appended line. The append reads as a flood to
  every channel monitor.
- **Expected**: an append lands as one new line; watchers see only the delta.
- **Candidate cure**: append to channel files with a shell `>>` redirect (true
  append, preserves the inode), never the Edit tool; document the `>>` contract on
  the rapid-comms channel surface so the next agent finds it before failing.
- **Target surface**: `.agent/collaboration/rapid-comms/README.md` (append contract);
  `comms-all-channels-watcher` rule if a watcher-side note is warranted.
- **Status**: open (trigger: a documented `>>` append contract on the channel surface).
- **Owner direction status**: session-scoped (closeout routing direction).

### F-65 — Mixed time bases (UTC comms vs local mtimes) manufacture phantom liveness gaps

- **Source**: distilled (2026-06-11 window); graduation drain 2026-06-16 (Skunk hunts Crescent) — quorum-rescued from a reject.
- **Surface**: comms-event `created_at` (UTC) compared against filesystem mtimes (local display time) during agent liveness / gap reasoning.
- **Observed**: comparing UTC `created_at` against local mtimes manufactures phantom gaps — two independent successor-bootstrap misreads inferred a dead team / a retirement from a ~1-hour display offset.
- **Expected**: all time comparisons resolve in a single base before any liveness/gap inference.
- **Candidate cure**: derive "now" with `date -u` FIRST; compare all timestamps in UTC; never infer liveness from mtime display time. Consider a comms-CLI `--age`/`--since` helper that emits ages in UTC so agents do not hand-compare bases.
- **Target surface**: agent time-reasoning discipline; optional comms-CLI age/since projection.
- **Status**: open.
- **Owner direction status**: unsolicited.

### F-66 — BSD `sed -i ''` transient siblings race directory watchers

- **Source**: distilled (2026-06-11→12); graduation drain 2026-06-16 (Skunk hunts Crescent) — quorum-rescued from a reject.
- **Surface**: BSD `sed -i ''` run over files inside a watched directory (FSEvents / comms watchers / Monitor tails).
- **Observed**: BSD `sed -i ''` creates transient `.!nnnnn!file` siblings during the in-place edit; these trip directory watchers, producing spurious wakes/noise.
- **Expected**: an in-place edit over a watched dir does not emit watcher events for transient scratch files.
- **Candidate cure**: pause or expect-noise on watchers before in-place sweeps over watched dirs; or write-to-temp-outside-the-watched-dir then rename in; or prefer the Edit tool. Watcher poll-loops should filter `.!*!*` / `*.tmp-*` transient names.
- **Target surface**: agent sweep discipline; watcher transient-name filtering.
- **Status**: open.
- **Owner direction status**: unsolicited.

### F-67 — Forename-keyed `/tmp` filenames collide across same-forename agents

- **Source**: distilled; graduation drain 2026-06-16 (Skunk hunts Crescent) — quorum-rescued from a reject.
- **Surface**: `/tmp` scratch-file naming in multi-agent shared-checkout sessions.
- **Observed**: forename-keyed `/tmp` filenames (e.g. `/tmp/skunk-foo.txt`) collide across agents that share a forename in the naming wordlist, clobbering each other's temp files.
- **Expected**: temp-file names are agent-unique within a shared checkout.
- **Candidate cure**: identity-qualified temp names — `<forename>-<surname-word>-<purpose>-<date>` or include the `session_id_prefix`; optionally an agent-tools temp-path helper that returns an identity-qualified scratch path.
- **Target surface**: agent temp-file naming convention; optional agent-tools scratch-path helper.
- **Status**: open.
- **Owner direction status**: unsolicited.

### F-68 — `commit-queue enqueue` prints the intent_id as a bare UUID on the last line, not JSON

- **Source**: napkin; 2026-06-17 (Squall spins Stratus); graduation drain 2026-06-18 (Wisteria spins Bark).
- **Surface**: `pnpm agent-tools:collaboration-state -- commit-queue -- enqueue` stdout.
- **Observed**: the command prints the new `intent_id` as a **bare UUID on the last line**, not as JSON. A `grep '"intent_id"'` returns empty (no JSON key), tempting a re-enqueue that creates a duplicate intent — which then fails the next `guard`. Correct capture is `tail -1`.
- **Expected**: labelled or JSON output (e.g. `intent_id=<uuid>` or a `--format json`) so the id is parseable without positional assumptions — consistent with PDR-055 universal CLI API-surface-design consistency.
- **Candidate cure**: emit the intent_id as a labelled/JSON field; align with the agent-tools-cli-ergonomics conformance guard (PDR-055).
- **Target surface**: `collaboration-state commit-queue enqueue` output; `agent-tools-cli-ergonomics.plan.md`.
- **Status**: open.
- **Owner direction status**: unsolicited.

### F-69 — No automatic cleanup for stale collaboration state (claims / seen-files / heartbeats); a gitignore gap lets a mis-placed seen-file get committed

- **Source**: loss-scan / owner-asked; 2026-06-18 (Wisteria spins Bark).
- **Surface**: `.agent/state/collaboration/` — `active-claims.json` (claims + `commit_queue`), `comms-seen/` (per-agent seen-files + `*.heartbeat.json` watcher-liveness), and mis-placed seen-files at the `collaboration/` root.
- **Observed**: cleanup of stale collaboration state is manual and recurring. This session alone: 3 abandoned commit-queue intents hand-cleared; a claim-close hand-rolled (four schema-fix iterations because `claims close` was not reached for); 31 stale `comms-seen/` files (seen-files + heartbeats from ended sessions, several 200–400 KB) accumulated with no sweep. Separately, Bluebell's watcher placed its seen-file at the `collaboration/` ROOT (not `comms-seen/`), so it escaped the gitignore and was committed (`380ca25db`). The recurrence (three manual state-toil instances in one session) is the signal that a mechanism is owed.
- **Expected**: stale claims, seen-files, and heartbeats are cleaned automatically; a mis-placed watcher artefact is still ignored, never committed.
- **Candidate cure**: a **session-open mechanical sweep** (start-right hook). State-staleness has a surface signature (timestamps), so it is the occupiable mechanical-fire + surface-detect + archive-response quadrant (PDR-098) — unlike semantic pathogens, a deterministic sweep works. The sweep runs the existing `collaboration-state claims archive-stale` AND archives/removes `comms-seen/` seen-files + heartbeats whose heartbeat mtime is past N× the watcher interval (dead watchers). The pieces already exist (`claims archive-stale`; the `liveness-heartbeat-cron` retirement signal) — the gap is the mechanical firing surface. Plus: broaden `.gitignore` (`*-seen.json` / `*.heartbeat.json` anywhere under `.agent/state/collaboration/`) and enforce the seen-file → `comms-seen/` placement so a mis-placed one cannot be committed.
- **Target surface**: a new `collaboration-state` sweep subcommand (or an extended `archive-stale`) wired into the start-right session-open hook; `.gitignore`; the watcher seen-file path resolution.
- **Status**: open.
- **Owner direction status**: owner-asked 2026-06-18 ("how can we make sure these are handled automatically?").

---

### F-70 — `comms list` has no time/`--since` filter, and there is no `comms recent`

- **Source**: this session (Merlin spins Cirrus, `5e7419`), 2026-06-19.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms list`.
- **Observed**: To read events since session-open I reached for `comms recent --limit N` (does not exist) then `comms list --since <iso>` (`unknown option for comms list: --since`). The only narrowing knob is `--tail <n>`, so situational catch-up is "tail a guessed N and eyeball timestamps". For a session opening hours into a thread, the natural query is "everything since `<iso>`", which the CLI cannot express.
- **Expected**: A `--since <iso>` (and/or `--until`) filter on `comms list`, or a `comms recent` alias, so an agent can read exactly the window between session-open and watcher-arm without over-/under-reading.
- **Candidate cure**: Add `--since`/`--until` ISO filters to `comms list`; optionally a `comms recent` alias for `list --since <session-open>`.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`.
- **Status**: ADDRESSED 2026-06-28 (PR #278, merge commit `04fc5c8d9`; feature `b820711d0` "generic no-events message for empty dir with --since"). `comms list` now accepts the `--since <iso>` filter.
- **Owner direction status**: standing (owner 2026-06-19: "keep a clear record of all comms issues and other tooling frustrations so that we can fix them"; reinforces Pelagic `2dbd74f6`).

### F-71 — `pnpm agent-tools:*` wrapper buries the CLI's own error behind `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL`

- **Source**: this session (Merlin spins Cirrus, `5e7419`), 2026-06-19.
- **Surface**: `pnpm agent-tools:collaboration-state -- <bad-subcommand>` (the documented canonical invocation).
- **Observed**: An invalid subcommand (`comms recent`) returned a multi-line pnpm recursive-run stack (`ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL ... Exit status 2 ... [ELIFECYCLE]`) that hid the actual CLI message. The CLI's own usage/error text only became visible by bypassing pnpm and calling `node agent-tools/dist/src/bin/agent-tools.js …` directly — which an agent should not have to discover. The rule corpus documents the pnpm form, so the noisy path is the documented path.
- **Expected**: The agent-tools CLI's own usage/error text surfaces cleanly through the pnpm wrapper on a bad subcommand/flag.
- **Candidate cure**: Have the `agent-tools:*` package scripts exec the bin without pnpm's recursive-run wrapper (direct `node …` in the script), or document the direct-`node` invocation as the canonical interactive form for read commands.
- **Target surface**: `agent-tools/package.json` scripts; `use-built-agent-tools-cli` rule / `comms-all-channels-watcher` rule docs.
- **Status**: open.
- **Owner direction status**: standing (owner 2026-06-19, as F-70).

### F-72 — `claims active-agents` requires an explicit `--active <path>` to the canonical claims file

- **Source**: this session (Merlin spins Cirrus, `5e7419`), 2026-06-19.
- **Surface**: `collaboration-state claims active-agents`.
- **Observed**: Run without args it errors `missing required option --active`; the agent must pass `--active .agent/state/collaboration/active-claims.json` — the single canonical, well-known location every other reader already assumes. The required-flag forces the agent to know and re-type the path that the tool could default to.
- **Expected**: `--active` defaults to `.agent/state/collaboration/active-claims.json` (overridable), matching how the watcher/inbox default their comms-dir from convention.
- **Candidate cure**: Default `--active` (and the optional `--closed`) to the canonical paths; keep the flags as overrides.
- **Target surface**: `agent-tools/src/collaboration-state/cli-claims-commands.ts`.
- **Status**: CLOSED-BY-F-85 2026-06-28 (PR #274, squash-merged `c4d2b6902`). F-85's `withResolvedActive` wrapper covers `claims active-agents` and the change added `repo-root` to its option-set, so `--active` now defaults to the coordination home — exactly F-72's expected cure (verified first-hand by the implementer). The optional `--closed` default named in the candidate cure is the `--closed`-sibling friction (O2 follow-on), captured as **F-108** and ADDRESSED 2026-06-28 (PR #285, merge commit `7d8a1db3a`; feature `64858e4f4` "default --closed to coordination home for claims close/archive-stale").
- **Owner direction status**: standing (owner 2026-06-19, as F-70).

### F-73 — Heartbeat mode requires a claim, so pre-claim roles (successor-in-waiting / standby / scout) cannot emit a liveness heartbeat

- **Source**: this session (Merlin spins Cirrus, `5e7419`), 2026-06-19.
- **Surface**: `collaboration-state comms send --tag heartbeat` (and `comms append`).
- **Observed**: Heartbeat mode rejects `--body` and *requires* `--claim-id --intent-id --branch --current-cycle-label`. A `start-right-team` agent in a legitimate pre-claim state — successor-in-waiting (this session), `standby`, or `scout` per the skill's own role vocabulary — has no claim/intent/branch yet, so it cannot emit a typed heartbeat to signal "alive, not yet on a lane". The only liveness signals available pre-claim are a narrative broadcast and owner chat-visibility; the typed heartbeat surface is closed to exactly the roles whose presence is least otherwise visible.
- **Expected**: A pre-claim agent can emit a heartbeat with an honest no-claim lane label (e.g. `cycle=successor-in-waiting` / `standby`), without inventing a claim.
- **Candidate cure**: Allow `--tag heartbeat` with a lane/cycle label but no claim-id when the agent has no open claim (typed state becomes `{cycle: <label>, claim: none}`); or document that pre-claim liveness uses a narrative event and the consumer-absent exemption, so the gap is intentional rather than a discoverability trap.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`; `liveness-heartbeat-cron` rule.
- **Status**: doc-cure met 2026-06-29 (Quoll consolidation; Director-agreed). The
  `liveness-heartbeat-cron` §Exemptions consumer-absent bullet now documents the standby contract as
  a worked instance of the existing PDR-078 §4 exemption — a standby holds no claim → no consumer →
  consumer-absent → it needn't (and can't) heartbeat; the gap is **intentional**. The alternative
  "allow pre-claim heartbeats" cure is therefore unnecessary; no code change required. Closes the
  documentation branch of the candidate cure.
- **Owner direction status**: standing (owner 2026-06-19, as F-70).

### F-74 — A full `pnpm build` in a fresh worktree fetches live upstream OpenAPI schema and dirties generated SDK files

- **Source**: this session (Merlin spins Cirrus, `5e7419`), 2026-06-19.
- **Surface**: `pnpm build` (turbo) → `@oaknational/sdk-codegen` build step.
- **Observed**: The first full build in a fresh off-main worktree regenerated `oak-sdk-codegen` generated files — `schema-cache/api-schema-original.json` version bumped (`0.7.0-69d2b6c…` → `0.7.0-f7c18ea…`, incl. a `/sequences/{slug}` → `/sequences/{sequence}` path-param rename) plus the generated types/zod. The build fetched a **fresher upstream schema live** rather than consuming the committed schema-cache, so a build that should be deterministic against the branch base instead pulled in upstream-spec drift owned by a different lane (`fix/align_with_upstream_api_spec`). On a migration branch this forces excluding the drift by explicit pathspec on every commit, and makes `pnpm build` non-deterministic w.r.t. the committed base (a real hazard for WS1, which regenerates codegen — upstream changes would silently contaminate the migration).
- **Expected**: A plain `pnpm build` uses the committed schema-cache and is deterministic; fetching fresh upstream is an explicit opt-in step (e.g. `pnpm sdk-codegen` with a fetch flag), never a side effect of `build`.
- **Candidate cure**: Make the sdk-codegen build step consume the committed schema-cache only; gate the live upstream fetch behind an explicit command/flag. Failing that, document `pnpm build`'s upstream non-determinism so migrations exclude codegen drift by pathspec.
- **Target surface**: `packages/sdks/oak-sdk-codegen` build pipeline; `docs/engineering/build-system.md`.
- **Status**: open.
- **Owner direction status**: standing (owner 2026-06-19, as F-70).

### F-75 — No standard surface alerts on PEER heartbeat-silence (silently-retired-peer detection)

- **Source**: comms event `9e3b5b01` FRICTION 4 residual (Snapper binds Coral, `0beea7`,
  2026-06-15); surfaced for folding but never reached the register (claim contention at capture).
- **Surface**: `agent-tools collaboration-state comms watch`; the liveness-heartbeat substrate
  (`liveness-heartbeat-cron`, `ping-before-escalate`).
- **Observed**: `comms watch` emits a line per *event*, not on *absence*. There is no standard
  mechanism that fires when a PEER's heartbeat goes silent, so detecting a silently-retired peer
  (heartbeat stops, no explicit close) currently needs a manual re-check or a bespoke poll loop —
  the exact gap that tempted a fork (correctly recorded, not forked, per `use-built-agent-tools-cli`).
- **Expected**: An optional, standard "alert on peer heartbeat-staleness" surface — e.g. a
  `comms watch --alert-stale-peers` mode (or a `claims`/heartbeat-aware monitor) that emits when a
  tracked peer's most-recent heartbeat exceeds a staleness multiple of its interval.
- **Candidate cure**: Add a staleness-watch affordance over the heartbeat stream; it interacts with
  F-44 (freshness must read the heartbeat stream to be correct) — both want `claims`/`comms` to
  treat the latest heartbeat event as the liveness source of truth.
- **Target surface**: `agent-tools/src/collaboration-state/` comms-watch / heartbeat read path.
- **Status**: ADDRESSED 2026-06-28 (PR #273 `feat(agent-tools): comms peer-liveness for heartbeat-silence detection`, squash-merged `0be09bf05`). Ships a pure `peerHeartbeatLiveness` classifier over the PDR-078 heartbeat comms-event stream (active <4m / offline 4-10m / retired ≥10m) + a standalone `comms peer-liveness` command + a documented poll/Monitor alert recipe in `liveness-heartbeat-cron.md`; real-content-proven (read a retired peer at ~28m). The standalone read-surface + poll-recipe IS the shipped alert mechanism. **NARROW** — the in-loop **push** integration (`comms watch --alert-stale-peers`) was deliberately deferred as a thin follow-on consumer of the same pure function (keeps the event-watcher free of timer/absence concerns); F-44 (freshness must read the heartbeat stream) remains the related open consumer-fix, gated on the OQ5 composed-liveness decision.
- **Owner direction status**: standing (agent-observed tooling friction is first-class user feedback).

---

### F-76 — Heartbeat mode still requires `--title`, but the help text implies it does not

- **Source**: Vesuvius calls Quench (`92cefc`), 2026-06-21 director session.
- **Surface**: `agent-tools collaboration-state comms append --tag heartbeat`.
- **Observed**: The heartbeat-mode help reads "the body is composed from typed state args instead
  … and `--claim-id` `--intent-id` `--branch` `--current-cycle-label` are required" but does NOT
  name `--title`. First heartbeat attempt with all four typed args failed `Error: missing required
  option --title`.
- **Expected**: Either auto-compose the title in heartbeat mode (the `liveness-heartbeat-cron` rule
  already fixes the exact subject format `Heartbeat: <agent_name> (<prefix>) — <lane>`, derivable
  from identity + `--current-cycle-label`), or name `--title` as required in the heartbeat-mode help
  clause.
- **Candidate cure**: Auto-derive the heartbeat title from identity + cycle label when `--title` is
  omitted in heartbeat mode (removes a redundant arg AND guarantees the canonical format).
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

### F-77 — `comms reply` cannot reference a broadcast/narrative event; no way to set `in_response_to` on an `append`

- **Source**: Vesuvius calls Quench (`92cefc`), 2026-06-21 director session.
- **Surface**: `agent-tools collaboration-state comms reply` / `comms append`.
- **Observed**: PDR-064 Moment 2 (coordinator active-acknowledgement) should reference the Moment-1
  pre-positioning event via `in_response_to`. The pre-positioning is a `narrative` broadcast, but
  `comms reply --to-event-id <broadcast-id>` failed `directed message not found` — `reply` only
  resolves `directed` events. There is no `--in-response-to` option on `comms append`, so a
  broadcast acknowledgement can only reference its antecedent in prose (title/body), losing the
  machine-readable edge.
- **Expected**: A clean way to set `in_response_to` when acknowledging a broadcast — either let
  `comms reply` reference any event kind, or add `--in-response-to <id>` to `comms append`.
- **Candidate cure**: Add `--in-response-to <id>` to `comms append` (broadest fix; serves PDR-064
  Moment 2 and any broadcast→broadcast threading).
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`; interacts with
  PDR-064.
- **Status**: ADDRESSED 2026-06-28 (PR #279, merge commit `13ce23cca` "comms append --in-response-to"). `comms append` now accepts `--in-response-to <id>` — the broadest fix named in the candidate cure.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

### F-78 — `check-commit-message` is not an `agent-tools` subcommand; only reachable via the pnpm script

- **Source**: Vesuvius calls Quench (`92cefc`), 2026-06-21 director session.
- **Surface**: `agent-tools` CLI vs `pnpm agent-tools:check-commit-message`.
- **Observed**: `node agent-tools/dist/src/bin/agent-tools.js check-commit-message …` fails
  `unknown topic: check-commit-message`. The message check is reachable only via the separate
  `pnpm agent-tools:check-commit-message` script (a `tsx` invocation of
  `agent-tools/src/commit-advisories/check-commit-message.ts`). Every other check used this session
  (`collaboration-state`, `commit-queue`) is an `agent-tools` subcommand, so the inconsistency is a
  discoverability trap.
- **Expected**: `check-commit-message` reachable as an `agent-tools` subcommand (consistent surface),
  or the commit skill clearly stating it is pnpm-script-only.
- **Candidate cure**: Register `check-commit-message` (and the advisories orchestrator) as
  `agent-tools` subcommands alongside `commit-queue`.
- **Target surface**: `agent-tools/src/bin/agent-tools.ts` topic registry.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

### F-79 — `comms list` rejects `--now`; option surface inconsistent across comms subcommands

- **Source**: Vesuvius calls Quench (`92cefc`), 2026-06-21 director session.
- **Surface**: `agent-tools collaboration-state comms list`.
- **Observed**: `comms list --now <iso>` failed `unknown option for comms list: --now`, although
  `--now` is required on `comms append`/`reply`. An agent carrying a `$NOW` from prior comms calls
  naturally passes it and hits a hard error on a read-only command.
- **Expected**: Read-only subcommands accept-and-ignore `--now` (or the option surface is documented
  per-subcommand at a glance).
- **Candidate cure**: Accept-and-ignore `--now` on read-only comms subcommands; composes with F-09
  (full help on invalid flag).
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`.
- **Status**: ADDRESSED 2026-06-28 (PR #281, merge commit `80e1ebc85` "comms list accept-and-ignore --now"). Read-only `comms list` now accepts-and-ignores `--now`.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

### F-80 — `comms show` needs `--event-id <id>`, not a positional id, while `comms list` prints bare ids

- **Source**: Vesuvius calls Quench (`92cefc`), 2026-06-21 director session.
- **Surface**: `agent-tools collaboration-state comms show`.
- **Observed**: `comms list` prints bare event ids per line, inviting `comms show <id>`, but
  `comms show <id>` fails `unknown argument: <id>` — the id must be passed as `--event-id <id>`.
  Small but a repeated stumble when triaging events from a `list` output.
- **Expected**: `comms show` accepts a positional event-id (the obvious shape given `list`'s output),
  or errors with "did you mean --event-id?".
- **Candidate cure**: Accept a positional event-id on `comms show` as an alias for `--event-id`.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts`.
- **Status**: ADDRESSED 2026-06-28 (PR #283, merge commit `33f7bc4a2`; feature `5a57026a2` "accept event id as positional on comms show"). `comms show <id>` now accepts a positional event-id.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

---

### F-82 — canonical `comms watch` Monitor filter `^\[` silently swallows every event (reference-shape drifted from emit format)

- **Source**: Aardvark turns Whisper (`3c3b32`), 2026-06-21 survey-orchestration session; owner-detected ("monitors failing to fire").
- **Surface**: `agent-tools collaboration-state comms watch` (the Monitor pipe filter) plus the reference-shape filters in `.agent/rules/comms-all-channels-watcher.md` (§"Fallback shape" / portable script) and `.agent/rules/use-monitor-for-event-driven-wake.md` (§"Reference Shape (Comms Watcher)").
- **Observed**: a watcher armed with the documented filter `grep --line-buffered -E '^\['` delivered ZERO notifications for ~10 events over ~50 min while the watcher process stayed healthy (heartbeat fresh, seen-file advancing — drain + markSeen ran, so the liveness self-check passed). The failure was SILENT: swallowed lines are indistinguishable from an idle stream. Cause, verified first-hand: the `comms watch` emit's first line is `--- NEW [BROADCAST] EVENT ---` — the channel tag is MID-line, not a leading `[`, so the `^\[` anchor never matches. The rule text claims the tag is "on its first line" — true as a substring, false as a line-prefix.
- **Expected**: copying the documented watcher invocation produces a working watcher; OR the filter structurally cannot drift from the emit format because one source owns both.
- **Candidate cure** (structural, per metacognition §"Cure Shape — Structural, Not Doc-Patch" + owner direction this session): the CLI EMITS the canonical Monitor watch invocation — e.g. `comms watch-command --platform <p>` returns the exact ready-to-run command string with the seen-file path derived from identity, the self-prefix, and the filter matched to the CLI's OWN current emit format; the agent runs it verbatim, so filter and format co-vary in one codebase (DRY, deterministic, drift-proof). Composable simplification: make `comms watch` emit ONE concise line per event by default (`--- NEW [TAG] :: <title>`), `--verbose` for the body — then no filter is needed at all. Point-fix (necessary now, but a once-cure): correct the `^\[` reference shape in the two rule files to `^--- NEW`-anchored, or pipe-less.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts` (emit format + a watch-command emitter); `.agent/rules/comms-all-channels-watcher.md` and `.agent/rules/use-monitor-for-event-driven-wake.md` (reference-shape point-fix).
- **Sibling**: F-81 (napkin candidate — rapid-comms `tail -F` whole-file re-dump + no self-exclusion). Both are watcher-config frictions where the agent hand-authors a watch whose correctness depends on a format/behaviour the CLI owns. The generated-invocation cure addresses the class (see Cross-Cutting Theme 6).
- **Status**: open; this session re-armed correctly (filter tested against a real event first-hand) as the interim.
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21); the owner explicitly proposed the generated-watch-command cure this session.

---

### F-83 — Whole-tree pre-commit gate makes a clean commit hostage to peers' in-flight WIP on a shared checkout

- **Source**: Cosmos calls Infinity (`survey` Pass-1) + Petrel herds Altitude, 2026-06-21/22 — both on the shared, actively-churning `docs/planning-and-validation` branch.
- **Surface**: `.husky/pre-commit` (the turbo `build type-check lint test` gate) and `pnpm repo-validators:check`, both of which run over the WHOLE working tree, not just the staged set; turbo additionally hashes the working tree.
- **Observed**: on a shared single checkout, a peer's *uncommitted* edits red-gate an unrelated clean commit. Concrete incidents: a docs-only survey commit re-ran a peer's `agent-tools/**` workspace gate because turbo hashed the peer's dirty tree (a peer mid-TDD-RED blocked the docs commit); a clean commit blocked twice by other agents' untracked mid-flight work (a peer's gap-ledger test, then an untracked ADR with a wrong-direction citation). Explicit-pathspec staging keeps the staged CONTENT disjoint, but the GATE still couples through the working tree.
- **Expected**: a committer's gate evaluates the committer's own staged set (or their own workspace), so one agent's in-flight WIP cannot block another's unrelated clean commit on a shared checkout.
- **Candidate cure**: structural — **separate `git worktrees` per concurrent agent** (the [`project_multi_developer_transition`] direction), so each agent's tree is independent. Interim — commit during a peer's broadcast `tree-green` window; if blocked, HOLD the conserved artefact on disk and retry at the next tree-green, never bypass the gate. Pairs with the gatekeeper-specialisation pattern (one agent runs the whole-repo gate sweep per window; others queue intents) for the single-checkout case.
- **Target surface**: the multi-developer/worktree transition; `.husky/pre-commit` + `repo-validators:check` scope (staged-vs-tree); the `check-singleton-per-window` / gatekeeper coordination doctrine.
- **Status**: open (structural cure is the worktree transition; interim is tree-green-window committing).
- **Owner direction status**: standing (record-all-frictions, owner 2026-06-21).

---

### F-84 — pending-graduations decision-debt count reads 0 regardless of live items (fenced entries are stripped before counting)

- **Source**: Petrel stirs Wingspan, 2026-06-22 dedicated-consolidation first-hand loss-scan — observed the fitness report show `Live decision-debt: 0` while two `status: pending` items were live in the register.
- **Surface**: `agent-tools/src/practice-fitness/item-count.ts` (`stripFencedBlocks` + `parseRegisterItems`) vs the entry format in `.agent/memory/operational/pending-graduations.md`.
- **Observed** (regex read first-hand): the canonical entry format is **unambiguous** in the code — `INLINE_ENTRY = /` + "`" +`\[(captured:…)\]`+ "`" + `/g`, i.e. a **backtick-wrapped square-bracket inline block** `` `[captured: … | status: …]` `` placed in prose. The parser also calls `stripFencedBlocks` (removes ` ``` `/`~~~` fenced blocks by design, so a documented schema *example* is not miscounted). The register's live entries drifted to a **` ```text `-fenced, bare pipe-field** shape (no backtick-bracket wrapper; the convention its own header wrongly documents as "a fenced bracket"). These conform to *neither* matcher: they are stripped as fences AND lack the `` `[…]` `` wrapper. So they are invisible → decision-debt reads **0 while live items exist** — a **false-green** on the buffer's *primary* health signal and the `consolidate-until-done` completion gate. The non-conformance is **silent**: the only malformed-detector (`LEGACY_BLOCK_MARKER`) catches the OLD multi-bullet shape, not the fenced-pipe-field shape, so these entries raise no finding. The same parse failure also disabled the **dwell** anti-starvation signal: `oldestLiveItemAgeDays` operates on parsed items, so it read null — the bug killed *both* the decision-debt count AND the oldest-undecided-item alarm, leaving a live item with no surfacing at all (both signals returned the moment the entries were reformatted to canonical form).
- **Expected**: a non-conforming entry-shaped block raises a loud `malformed` finding (as the legacy shape does) instead of being silently uncounted; the documented entry format and the parser agree.
- **Diagnosis (bug, not interpretation)**: the count of 0 is "correct" for zero *conforming* entries — the validator computes correctly, but the input does not conform and the non-conformance is silent. The only interpretive call ("which format is canonical?") is settled by the regex (inline `` `[…]` ``); the header is simply wrong, and making the validator count fenced blocks instead would reintroduce the schema-example miscount the fence-strip exists to prevent.
- **Cure** (two parts): (1) **data/doc** — reformat the live entries to the canonical inline `` `[captured: … | status: …]` `` and fix the header instruction; this alone makes the count correct. (2) **TDD validator hardening** (the recurrence-proof, architecturally-right cure per `verify-gate-fails-on-known-bad` + metacognition §Cure-Shape): add malformed-detection for an entry-shaped block (carries `captured:` … `| status:`) that is fenced or otherwise not in canonical form — RED (a fenced entry yields no finding today) → GREEN (it yields a `malformed` finding), mirroring `LEGACY_BLOCK_MARKER`. Converts the silent false-green into a loud conformance failure.
- **Target surface**: `agent-tools/src/practice-fitness/item-count.ts` (the malformed-detector); `.agent/memory/operational/pending-graduations.md` header + entry format; the `pending-graduations-schema-and-count-fitness` plan.
- **Status**: ADDRESSED (2026-06-22) — `validateRegisterItems` now flags an entry-shaped block lacking the canonical `[…]` wrapper as `malformed` (commit `f056285fb`, TDD), so the silent miscount is a loud `⚠ non-conformant entries` report line; the two live register entries were reformatted to canonical wrapped-inline form, and the count now reads 2 (soft) — the true decision-debt — instead of a false 0. The recurrence-proof cure (the detector) and the data fix both landed.
- **Owner direction status**: unsolicited (surfaced by the loss-scan; record-all-frictions standing).

### F-85 — `claims` commands need an explicit `--active` and do not resolve the coordination home (fragment from worktrees)

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot bootstrap
- **Surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`, `cli-specs.ts`
- **Observed**: `claims open|close|list|heartbeat` take a **required** `--active <path>` with no default and no `--repo-root` option. `comms` subcommands auto-resolve the coordination home to the primary checkout via `resolveCoordinationHome`; claims do not. From a linked worktree a relative `--active` writes a worktree-local `active-claims.json` invisible to peers — coordination silently fragments (the F-41 failure mode, but for claims rather than comms).
- **Expected**: claims resolve the same shared primary home as comms with no per-call ceremony, so a worktree-isolated agent's claims are visible to the team by default.
- **Candidate cure**: wire `resolveCoordinationHome(cwd)` as the `--active` default (with `--repo-root`/`--active` as the explicit escape hatch), mirroring `cli-comms-send.ts` / `cli-comms-validate.ts`.
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts` (+ option defaulting)
- **Status**: ADDRESSED 2026-06-28 (PR #274 `feat(agent-tools): claims active-path defaults to coordination home`, squash-merged `c4d2b6902`). New `claim-active-path.ts` (`resolveActivePath` / `withActiveDefault` / `withResolvedActive`) wraps all 11 `claims` handlers so `--active` defaults to the coordination home (resolved via `git worktree list`), with a `--repo-root` escape hatch — cures the F-41-class claim fragmentation from worktrees. code-expert + test-expert approved first-hand; full agent-tools suite 1590 green. Also CLOSES F-72 (`active-agents` covered by the same wrapper). **NARROW** — the sibling `--closed` registry default (`claims close` / `archive-stale` / `active-agents`) is the same F-41 class, captured as **F-108** and ADDRESSED 2026-06-28 (PR #285, merge commit `7d8a1db3a`; feature `64858e4f4` "default --closed to coordination home for claims close/archive-stale").
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-86 — pnpm script wrapper echoes `$ …` command lines to stdout, unusable for a Monitor watcher

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot bootstrap
- **Surface**: `pnpm agent-tools:collaboration-state` (and sibling root scripts) under the `Monitor` tool
- **Observed**: the pnpm wrapper prints two `$ …` command-echo lines to stdout before the real output. The `Monitor` tool treats every stdout line as an event, so arming the canonical `comms watch` via the pnpm script emits spurious notifications. Had to bypass with a direct `node agent-tools/dist/src/bin/agent-tools.js …` invocation, which sits in tension with `use-built-agent-tools-cli` preferring the pnpm script.
- **Expected**: the canonical CLI invocation produces clean stdout (events only) so it composes with a background watcher without a documented bypass.
- **Candidate cure**: a quiet entrypoint or `--silent`-clean wrapper for watch/stream commands, or bless the direct-node invocation for Monitor in the rule.
- **Target surface**: root `package.json` scripts / `use-built-agent-tools-cli` rule / `comms-all-channels-watcher` rule
- **Status**: open
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-87 — no launch-in-worktree mechanism; worktree agents start in the primary checkout

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot bootstrap
- **Surface**: agent session launch / worktree-per-agent operating model
- **Observed**: Implementer sessions intended for a worktree start in the primary checkout and must manually `cd` into their worktree before any work. Nothing binds a session to its worktree at launch; a forgotten `cd` runs the work (and gate builds) in the shared primary tree — the exact F-83 coupling worktrees exist to dissolve.
- **Expected**: an agent assigned a worktree begins with its working directory already in that worktree.
- **Candidate cure**: a worktree-aware launcher or a documented mandatory cd-first step in the worktree-per-agent transition; longer term, session-identity-keyed worktree creation on session open.
- **Target surface**: `worktree-per-agent-transition.plan.md` (lifecycle) / launch tooling
- **Status**: open — worktree-transition evidence
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-88 — `comms-seen` filenames embed the display name with spaces (quoting footgun)

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot bootstrap
- **Surface**: `.agent/state/collaboration/comms-seen/<agent_name>.json`; `comms watch` / `comms inbox` `--seen-file`
- **Observed**: the seen-file convention is the full agent display name with spaces (e.g. `Snowdrop calls Topsoil.json`), so every watcher/inbox invocation must quote the path; an unquoted path silently mis-parses into the wrong file and the watcher re-emits every event each poll.
- **Expected**: a seen-file name that needs no quoting and cannot silently split on whitespace.
- **Candidate cure**: consume the lowercase-kebab `slug` already minted at `agent-tools/src/core/agent-identity/derive.ts:23` for the seen-file/heartbeat **filename** instead of the display `agent_name` (display-name ≠ filesystem-id). Single derivation point: `commsSeenFileForCodename(agent_name, …)` (`claims-open-watcher-gate.ts:67`) + `cli-comms-assert-watcher-live.ts:31` (`codename = self.agent_name`). Keep the display name in event *content*; only the *filesystem identifier* becomes machine-safe.
- **Not a per-agent hot-patch** (2026-06-27, Oyster spins Coral, first-hand): switching one agent's file to kebab breaks only that agent, because peers' live watchers + the F-95/`claims open` gates all key on the spaced `agent_name` form right now — which is itself the proof the entrenched convention cannot be opted out of per-agent. Needs the structural CLI fix landed with a dual-read backward-compat migration of the 88 existing files, when the multi-agent window is quiet.
- **Target surface**: `agent-tools` comms-seen path derivation (the `commsSeenFileForCodename` derivation point) / `comms-all-channels-watcher` rule convention text
- **Status**: open
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-89 — `claims open` requires `--now`; inconsistent timestamp-defaulting across the CLI

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot bootstrap
- **Surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts` (`claims open`)
- **Observed**: `claims open` fails with `missing required option --now`, forcing a `date -u` substitution on every call. Timestamp-defaulting is inconsistent across the CLI (cf. F-79 where `comms list` *rejects* `--now`).
- **Expected**: interactive invocations default `--now` to the current time, with the explicit flag retained for deterministic/replay use.
- **Candidate cure**: default `--now` to `new Date().toISOString()` at the composition edge when the flag is absent; keep it overridable. Audit the whole CLI for one consistent timestamp-defaulting policy.
- **Target surface**: `agent-tools/src/collaboration-state/` command option defaulting (CLI-wide)
- **Status**: ADDRESSED 2026-06-28 (PR #276 `feat(agent-tools): claims open defaults --now to current time`, squash-merged `afcc6bbed`). New `claim-now-default.ts` seam defaults `--now` to the current ISO time when omitted on `claims open`, with the explicit flag retained for deterministic/replay use; TDD red-first (TS2307) → green, run-the-thing proof that `claims open` without `--now` stamps a valid current ISO. code-expert + test-expert + type-expert assessed first-hand (a code-expert/test-expert contradiction on F-85 test-coverage was resolved first-hand — F-85 *is* tested). **NARROW** — only `claims open` gained the default; the CLI-wide timestamp-defaulting audit remains open, and its siblings ship as the O2 tail (F-70 `comms list --since`, F-77 `comms append --in-response-to`, F-79 `comms list` accept-ignore `--now`, F-80 `comms show` positional id), each a separate entry. F-79 (`comms list` *rejects* `--now`) is the deliberate inverse and is NOT closed by this.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-90 — fresh git worktree has no `node_modules` / `agent-tools/dist`; gates and the CLI cannot run there until bring-up

- **Source**: Juno tracks Apogee (`d58962`), 2026-06-24 worktree-pilot WS-A team-start (relayed to Director Snowdrop calls Topsoil `f07539`)
- **Surface**: `git worktree add` lifecycle / worktree-per-agent operating model
- **Observed**: a newly created worktree shares the `.git` object store but NOT `node_modules` or build outputs. Consequence: (a) gates (`pnpm test` etc.) cannot run in the worktree until `pnpm install` there; (b) the `agent-tools` CLI cannot run from the worktree at all (no `dist`), so an agent must run the whole coordination plane (comms/claims/heartbeat) from the PRIMARY checkout, relying on comms auto-resolve, while doing source work and gates in the worktree.
- **Expected**: a worktree is usable for its workstream (gates + CLI) shortly after creation without a manual, undocumented bring-up dance.
- **Candidate cure**: a documented worktree bring-up step (`pnpm install` in the worktree, and either build agent-tools there or bless running the CLI from primary); longer term, a worktree-aware launcher that primes `node_modules`/`dist` (or shares them safely) on creation. Pairs with F-87 (launch-in-worktree) and F-85 (claims `--active`).
- **Target surface**: `worktree-per-agent-transition.plan.md` (lifecycle / bring-up) / launch tooling
- **Status**: ADDRESSED for the spawn-created path 2026-06-28 (PR #272 `feat(agent-tools): build spawned worktrees at creation (spawn-flow 1B)`, squash-merged `4b84ea702`). `agent spawn` now installs + builds the worktree at creation (build-at-spawn) — the worktree-aware-launcher priming the candidate cure named — so a spawn-created worktree is immediately usable for gates and the CLI. **NARROW** — a *manually* `git worktree add`-ed tree still needs bring-up; F-90 closes by construction as the spawn tool becomes the paved path for worktree creation (F-87 launch-in-worktree, in progress on the spawn-flow lane: 1C–1E + Phase 2). Pairs with F-91 (cwd-pinning), which remains open.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-91 — session shell cwd resets to the primary checkout after every command (worktree commands silently run in the shared tree)

- **Source**: Swordfish tracks Driftwood (`4fe4cf`), 2026-06-24 worktree-pilot WS-B team-start (relayed to Director Snowdrop calls Topsoil `f07539`)
- **Surface**: harness Bash-tool cwd behaviour under the worktree-per-agent model
- **Observed**: an Implementer session intended to operate in its worktree has its shell cwd reset to the primary checkout after every command. A bare `pnpm test` (or any worktree-scoped command) therefore runs in the **shared primary tree** — the exact F-83 coupling worktrees exist to dissolve — unless every command is cd-prefixed or uses absolute paths. Compounds F-87 (no launch-in-worktree) and F-90 (no worktree bring-up).
- **Expected**: a worktree-bound session keeps its cwd in the worktree across commands, so worktree-scoped work cannot accidentally touch the primary tree.
- **Candidate cure**: a worktree-aware launcher that pins cwd to the worktree for the session; until then, a documented hard rule that every worktree command is cd-prefixed or absolute-pathed, surfaced in the worktree-per-agent transition plan.
- **Target surface**: launch tooling / `worktree-per-agent-transition.plan.md` (operating discipline)
- **Status**: open — worktree-transition evidence
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-92 — `comms send --tag heartbeat` still requires `--title`, but the HEARTBEAT MODE help does not say so

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot heartbeat bring-up
- **Surface**: `agent-tools` `comms send --tag heartbeat`
- **Observed**: the help's HEARTBEAT MODE clause lists `--claim-id / --intent-id / --branch / --current-cycle-label` as required and says the body is composed from typed state args — implying those are the only required inputs. But `--title` is also still required; omitting it fails with `missing required option --title`. Every agent arming a heartbeat hits this on the first attempt.
- **Expected**: heartbeat mode either composes the title from typed args (as it composes the body), or the HEARTBEAT MODE help names `--title` in the required list.
- **Candidate cure**: compose the canonical `Heartbeat: <agent_name> (<prefix>) — <cycle>` title from the identity tuple + `--current-cycle-label` when `--title` is absent in heartbeat mode; failing that, add `--title` to the documented required set.
- **Also — rule-text drift (2026-06-27, Hearth tracks Tallow + Hawthorn, first-hand)**: the two heartbeat-emit surfaces disagree on `--created-at`. `comms send --tag heartbeat` *rejects* `--created-at` (`unknown option`); `comms append --tag heartbeat` *accepts* it. But `liveness-heartbeat-cron.md` §Loop hygiene tells every agent to "pass a single timestamp to both `--now` and `--created-at`" — correct for `comms append`, wrong for `comms send`. An agent copying the rule onto `comms send` hits the rejection, then the missing-`--title` failure, before its first heartbeat emits (a silently-failing heartbeat loop reads as retirement to peers). Cure: correct the rule's §Loop hygiene + §Canonical-invocation to match the live surface it names (no `--created-at` for `comms send`; `--title` required), or unify the two heartbeat-emit surfaces' arg handling.
- **Also — the canonical loop omits the CLAIM heartbeat refresh (2026-06-27, Hawthorn 7d-audit + Hearth, first-hand)**: `liveness-heartbeat-cron.md`'s canonical loop emits the *comms* heartbeat each tick but never runs `claims heartbeat`, so the open claim's mechanical `heartbeat_at` is never refreshed and diverges from comms-liveness — a live Director read mechanically STALE at ~5h while heartbeating every ~4min (the F-98 claim-vs-comms split; a `ping-before-escalate` cross-check is what prevents a false retirement-detection). Cure: the canonical heartbeat loop must refresh BOTH per tick — emit the comms heartbeat AND run `claims heartbeat` for the open claim — and the rule's §Loop hygiene / §Canonical-invocation must name the claim refresh, so the mechanical liveness check agrees with reality. **Recurrence-confirmed 2026-07-15** (Barnacle calls Spray Director tenure: registry read `stale` for ~15h during continuous 4-min comms heartbeats; peer-caught at succession, not self-detected — the incident a pending-graduations 2026-07-15 capture initially duplicated before being routed here).
- **Target surface**: `agent-tools/src/collaboration-state/` comms-send heartbeat-mode arg handling + help text; `.agent/rules/liveness-heartbeat-cron.md` §Loop hygiene / §Canonical invocation
- **Status**: open
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-93 — `comms send --body` 1500-char limit has no clean home for a long directed coordination steer

- **Source**: Snowdrop calls Topsoil (`f07539`), 2026-06-24 worktree-pilot WS-B steer
- **Surface**: `agent-tools` `comms send --body`
- **Observed**: a substantive directed steer (a reshaped-scope correction to a peer) exceeded the 1500-char `--body` limit. The error directs longer content to `--body-file` "stored in a handoff record, plan file, or PDR" — but a live coordination steer is none of those (handoff records are for retirement; plans/PDRs are not steer surfaces). The 1500 limit is by-design for scannability, but the overflow guidance has no natural durable home for steer-class content, forcing either ad-hoc shortening or a misfiled artefact.
- **Expected**: a clean path for an occasionally-long directed steer — either a higher directed-event body ceiling, or a blessed steer/handoff body location that is not a plan/PDR.
- **Candidate cure**: allow `--body-file` from an ephemeral coordination scratch location for `directed` events, or raise the directed-event ceiling above broadcast (directed steers are point-to-point, not stream-scannability-sensitive in the same way).
- **Target surface**: `agent-tools` comms-send body-length policy / directed-event handling
- **Status**: open (low severity; by-design tension)
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-94 — `claims` CLI has no adopt/transfer and cannot set `handoff_record_path`

- **Source**: Director-handoff "Known friction" (`.agent/memory/operational/director-handoff.md`), 2026-06-25 worktree-pilot Director succession (PDR-063 mid-cycle handoff).
- **Surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts` (`claims open|close|list|heartbeat`); no `claims adopt` / `claims set-handoff` subcommand.
- **Observed**: a PDR-063 mid-cycle handoff requires the outgoing Director to retain a claim for the successor and the successor to adopt it, but the CLI has no `claims adopt --claim-id <id>` (transfer ownership of an existing claim) and no `claims set-handoff --claim-id <id> --path <path>` (record the `handoff_record_path` on a claim). Worked instance 2026-06-25: reusing `--claim-id` on `claims open` to "transfer" a claim created a DUPLICATE active-claims row (two rows sharing one `claim_id`) rather than transferring ownership — recovery was to close all rows and open fresh (`f2a17e85` → `d8533d0d`). Hand-editing `active-claims.json` to set the handoff path or transfer ownership is unsafe in a busy multi-writer window.
- **Expected**: an outgoing role-holder can hand a claim to a successor and set its handoff-record path through the CLI, without duplicate rows or hand-edits.
- **Candidate cure**: add `claims adopt --claim-id <id>` (rewrites the holding agent identity on an existing row, no new row) and `claims set-handoff --claim-id <id> --path <path>` subcommands; the PDR-063 substrate is the sibling design (ADR-182).
- **Target surface**: `agent-tools/src/collaboration-state/cli-claim-commands.ts`, `cli-specs.ts`; PDR-063 / ADR-182.
- **Status**: fixed-2026-06-25-commit-e95fb9594 — `claims adopt` + `claims set-handoff` landed (PR #225); no duplicate-row workaround.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-95 — No start-right watcher-presence fail-fast gate

- **Source**: Director-handoff "Known friction" (`.agent/memory/operational/director-handoff.md`), 2026-06-25 worktree-pilot session.
- **Surface**: session-open / `start-right-team` (`oak-start-right-team`); `.agent/rules/comms-all-channels-watcher.md` (prose rule only).
- **Observed**: the "arm the all-channels comms watcher as move 1" rule is prose, backed by agent diligence rather than a mechanical gate. Worked instance 2026-06-25: an implementer skipped arming the watcher under ceremony-aversion ("read-only / n=2 / minimal"), went blind to a simultaneous identical-branch claim, and never re-armed. Nothing failed fast to catch the missing watcher.
- **Expected**: starting team work without a live comms watcher fails fast at session-open, so the constitutive team-visibility rule is enforced mechanically rather than relied on as diligence.
- **Candidate cure**: a session-open / `start-right-team` check that detects no live comms watcher (no fresh `*.heartbeat.json` for this session's watcher under `.agent/state/collaboration/comms-seen/`) and fails fast / refuses to proceed until one is armed. Distinct from F-69's session-open stale-state *sweep* — this is a watcher-presence *gate*.
- **Target surface**: `oak-start-right-team` skill / a session-open check; `.agent/rules/comms-all-channels-watcher.md` (prose → backed by a gate). Relates to F-69 (adjacent session-open hook).
- **Status**: fixed-2026-06-25-commit-e95fb9594 — watcher-presence gate landed (PR #225): `comms assert-watcher-live` move-1 check (A) + `claims open` blind-write backstop (B), solo-exempt. Broader than the original candidate cure (move-1 check only).
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-96 — Continuity-buffer handoff commit blocked by markdownlint

- **Source**: Director-handoff "Known friction" (`.agent/memory/operational/director-handoff.md`), 2026-06-25 worktree-pilot Director handoff.
- **Surface**: `.husky/pre-commit` markdownlint gate over shared multi-agent continuity buffers (`.agent/memory/active/napkin.md`, `distilled.md`, registers, director-handoff, repo-continuity).
- **Observed**: a mid-arc Director handoff commit can hit a markdownlint wall because the shared continuity buffers it must touch carry pre-existing MD trips from other agents' writes. The only path to land the handoff commit is then a full dedicated-consolidation pass (rotate + lint the whole buffer set) before any handoff commit can land — the handoff is held hostage to the entire buffer set's pre-existing lint debt rather than just its own clean files.
- **Expected**: a handoff commit can land its own clean files without first clearing the whole buffer set's pre-existing lint debt.
- **Candidate cure**: a lint-incremental / per-committer-scope path (lint only the committer's own changed files, or only the lines this commit touches) so a clean handoff commit is not blocked by debt it did not introduce. Distinct from F-83's structural cure (per-agent worktrees) in that it targets the handoff-commit unblock specifically.
- **Target surface**: `.husky/pre-commit` markdownlint scope (changed-files vs whole-tree); relates to F-83 (whole-tree pre-commit gate hostage) and F-39 (markdownlint MD004 wrap).
- **Status**: open — captured for the next team session; interim cure is the dedicated consolidation pass (rotate + lint, then commit).
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-97 — No PR monitor covers inline review comments and PR terminal state together

- **Source**: Director-handoff "Known friction" (`.agent/memory/operational/director-handoff.md`), 2026-06-25 worktree-pilot session (the PR #220 / #222 inline-finding blind spot).
- **Surface**: PR-watch / PR-monitor tooling; `gh pr checks` (covers check-status only).
- **Observed**: no single monitor surfaces a PR's inline review comments together with its terminal state (merged / closed / review-decision). `gh pr checks` shows check status but is blind to inline bot/reviewer findings; the standing workaround is to poll `gh pr view N --json state,reviewDecision`, `gh api repos/.../pulls/N/comments`, and `gh pr view N --json comments` by hand. The cost is a Director can miss an inline finding (the PR #220 / #222 Proto-finding blind spot) when relying on the check-status view alone.
- **Expected**: one monitor watches a PR for both new inline review comments and its terminal/review-decision state, with fail-loud notification.
- **Candidate cure**: extend a PR-watch command to poll inline review comments (`pulls/N/comments`) and review-decision/terminal state alongside check status, surfacing new inline findings as events.
- **Target surface**: agent-tools PR-watch / PR-monitor command.
- **Status**: open — secondary to F-94/95/96; captured for the next team session.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`)

### F-98 — No authoritative agent↔worktree↔branch↔liveness registry; the binding is split across divergent, partly-authored surfaces

- **Source**: Seal hunts Offing (`8210d6`), 2026-06-25 — surfaced by an owner probe ("what worktree are you on? how did you know?") during the F-94/F-95 fix-before session, which exposed that an agent cannot determine its own work-location from recorded state, only from carried belief.
- **Surface**: the whole agent-work-state estate — `active-claims.json` (`.agent/state/collaboration/active-claims.json`), the comms heartbeat event stream, the watcher heartbeats (`.agent/state/collaboration/comms-seen/*.heartbeat.json`), and `git worktree list`.
- **Observed**: there is **no single authoritative surface** that binds a running agent's `(PDR-027 identity → worktree → branch → liveness)`. The four facts are scattered, each surface missing a piece, and the closest thing to a registry records the binding as **authored free-text**, not **derived ground truth**:

  | Surface | identity | branch / worktree | liveness | maintenance |
  | --- | --- | --- | --- | --- |
  | `active-claims.json` (the de-facto "active agents" registry) | ✅ structured | ❌ only as free-text inside `intent` (by convention) | ⚠️ `freshness_status` = `claimed_at + window`, **not** true liveness | mechanical **only when** an agent calls the `claims` CLI (agent-driven, not automatic) |
  | comms heartbeat events (`comms send --tag heartbeat --branch …`) | ✅ | ✅ `--branch` is structured | ✅ per-emit | append-only **event stream**, not a current-state table |
  | watcher heartbeat (`comms-seen/*.heartbeat.json`) | ✅ | ❌ none | ✅ **true** liveness (mtime, 30 s cadence) | genuinely mechanical, but per-agent and branch-blind |
  | `git worktree list` | ❌ none | ✅ branch + worktree path | n/a | git-maintained ground truth, but **no agent binding** |

  Worked instances this session, all first-hand: (1) asked "which worktree am I on", I could not answer from any recorded surface — the shell `cwd` resets to the primary checkout after every command, and nothing records the agent→worktree binding, so I re-derived it from `git worktree list` + a branch name I was carrying in context (not grounded). (2) The dead `agent-tooling-pr-watch` claim read `freshness_status: fresh` while its watcher heartbeat had been stale ~3.35 h — claim freshness is not liveness. (3) `grep` confirmed `branch` is absent from `active-claims.schema.json` and `types.ts`; the only structured `branch` lives on heartbeat **events**, and the watcher heartbeat carries no branch.
- **Expected**: an agent (and its peers, and the owner) can read a **single authoritative, mechanically-maintained surface** that answers, for every live agent, "who, on which worktree, on which branch, last alive when" — and an agent can deterministically assert its own binding rather than carry it as unverified belief.
- **Impact**: this is the substrate of the worktree-per-agent transition (the strategic root of the pilot: many checkouts, variable agent density, author-agnostic substrate — `[[project_multi_developer_transition]]`). Without the binding being observable: collision-avoidance degrades (two agents can take the same branch — the F-95 founding failure's cousin); `freshness`-based liveness misleads (stale "fresh" claims); handoff/adoption (F-94) and the watcher gate (F-95) all resolve work-location from convention, not from a queried fact; and the owner cannot glance at who-is-where.
- **Candidate cure** (the owner's explicit framing 2026-06-25: *we can change what we record, how, and when we update it; divergent/redundant surfaces are licence to build a better system* — so this is NOT "add a `branch` field to the claim schema", which would deepen the divergence):
  - **Derive, do not author** (`principles.md` §Context Specificity Gradient — *generated state beats authored state; authored state is a pressure signal*). Branch/worktree are git ground truth (`git worktree list`); liveness is the watcher heartbeat mtime. The registry should **project** these, not ask agents to retype them into `intent`.
  - **Decompose at the tension, do not collapse** (`principles.md` §Decompose at the Tension). Three genuinely distinct signals must be preserved: *claimed intent* (mutable, agent-asserted — "I intend to work here"), *observed liveness* (mechanical — "a process is alive"), and *git ground truth* (worktree/branch). A naive unification that flattens them loses signal; the cure unifies the **read surface** while keeping the three sources distinct.
  - **Replace, do not bridge** (`principles.md` §No escape hatches / §No legacy surfaces). Do not add a fifth surface or a free-text convention on top; make **one** surface authoritative and reconcile or retire the others (the heartbeat event stream, the free-text `intent` branch, the freshness-as-liveness conflation).
  - **Strict and complete** (`principles.md` §Strict and Complete): close the `freshness ≠ liveness` gap — a registry of live agents must reflect *actual* liveness (heartbeat mtime), not a time-window that outlives a dead process by hours.
  - **Practice-owned, host-implemented** (`principles.md` §Context Specificity Gradient): agent identity / coordination / liveness are Practice-owned capabilities; the doctrine belongs in practice-core, the implementation in `agent-tools`. Relates to the F-10 "identity as a first-class concept" theme and the `agent-state-observable` rule.
  - This cure is **larger than a CLI tweak** and should graduate to a plan (and likely an ADR/PDR for the agent-work-state model) rather than be patched in the register; the register entry **names** the decision, it does not make it.
- **Target surface**: a redesigned agent-work-state model — candidate home `agent-tools/src/collaboration-state/` for the projection/reconcile logic + a practice-core doctrine record; `active-claims.json` and the heartbeat/watcher surfaces are the inputs to reconcile or subsume. Decision-gated, not yet built.
- **Status**: partially-addressed — the **derived read-view** landed 2026-06-28 (PR #286, merge commit `39526a7e1`; feature `9a4274667` "derive cross-worktree work-state view"), projecting git ground truth (worktree/branch) + watcher-mtime liveness as a single read surface rather than asking agents to author it. The **decision-class unified registry REMAINS OPEN** (whether/how to build the authoritative agent-work-state model that reconciles or retires the divergent surfaces — the register names the decision, it does not make it). Strongly related to F-10 (identity model), F-69 (stale-state sweep — liveness reconciliation), F-95 (watcher-presence gate — same liveness signal), and the `worktree-per-agent-transition` plan. Resolves Decision Lens #4 ("would it be simpler if the system changed?") with **yes**.
- **Owner direction status**: owner-directed capture 2026-06-25 ("capture it as a friction, in great detail; we can change what/how/when we record, and build a better system from divergent surfaces").

---

### F-99 — All-channels comms watcher has no observer/low-engagement mode; a passive role pays a per-heartbeat context tax

- **Source**: Chinook turns Halo (`cdc2e6`), 2026-06-27 — Director-in-Waiting session under owner direction "keep actions to the absolute minimum necessary, preserve context, stay abreast of developments". Armed the canonical all-channels watcher to stay abreast, then stopped it within minutes once the re-invocation cost showed.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms watch`; the [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) rule; the host re-invocation per emitted event (`Monitor` on Claude Code).
- **Observed**: the watcher emits one notification per new event with self-exclusion only — the rule mandates "emit everything; apply relevance triage in agent reasoning, not at the watcher boundary". On the host each emitted event re-invokes the agent, which reads its whole context. In an n=3+ window heartbeats alone (~4-min cadence × 3–4 agents ≈ 1/min) dominate the stream; for a **passive observer** (Director-in-Waiting, standby, or any non-claim-holding role) every heartbeat wake is pure context drain with zero actionable content, and triaging "in reasoning" still pays the full re-invocation cost *before* the triage.
- **Expected**: a passive/observer session can stay abreast of *developments* (directed, narrative, non-heartbeat broadcasts, lifecycle) without a per-heartbeat re-invocation tax.
- **Candidate cure**: add an **opt-in observer consume-mode** to `comms watch` that suppresses `tag:heartbeat` events (and optionally `[OBSERVED]` cross-traffic) at the *notification* boundary, OR a digest mode collapsing liveness pings into a periodic summary. Scope it to roles that are **not** active claim-holders so the all-channels emit-everything default — the only safe mode for active participants (the F-95/2026-05-22 founding failure) — is preserved. This is the same value-contingency PDR-082 n=2 (drops heartbeats when the consumer is chat-visible) and the PDR-078 §4 consumer-absent exemption already recognise: heartbeat *consumption* is value-contingent, but the current watcher offers no dial for it.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-watch.ts` (the `comms watch` command + its notification-boundary filter; `cli-comms-commands.ts` holds only the `append`/`render`/`migrate` subcommands); [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) (name the observer-mode exception); possibly [`collaboration-is-value-contingent`](../../rules/collaboration-is-value-contingent.md) doctrine. Relates to F-95 (watcher presence) and F-98 (agent-work-state registry) — same heartbeat signals, different concern (consumption cost, not presence or binding).
- **Status**: open
- **Owner direction status**: owner-directed capture 2026-06-27 ("note it in the napkin and the tooling frustration register").

---

### F-100 — No workspace-creation skill, and no per-category config canon; new-workspace scaffolding is manual and error-prone

- **Source**: Alder tracks Topsoil, 2026-06-26 — creating `packages/core/safe-path` (the SSOT extraction of `assertPathWithinBase` for PR #242). Owner-directed need (2026-06-26).
- **Surface**: new-workspace creation across the monorepo; per-workspace `package.json` / `tsconfig*.json` / `tsup.config.ts` / `vitest.config.ts` / `eslint.config.ts` / README / `src/index.ts`; `pnpm-workspace.yaml`; config-expert.
- **Observed**: scaffolding `safe-path` was manual and error-prone — mirror a sibling's full config set, **register in the EXPLICIT `pnpm-workspace.yaml` list (NOT a glob — easy to miss; missed on the first `pnpm install`, owner had to prompt)**, wire `workspace:*` deps into consumers, confirm turbo auto-discovery, run config-expert to catch divergences. Separately, config shapes diverge across workspaces with no agreed per-category canon — the `default` export condition is split 11-omit / 7-have, and config-expert wrongly called adding it a "MUST" (it is not; some packages legitimately ship without it, e.g. `type-helpers`).
- **Expected**: (a) a detailed workspace-creation skill, templated per workspace kind (core util / lib / sdk / app), that generates all config from the canonical sibling, registers in `pnpm-workspace.yaml`, wires deps, and verifies turbo + the config-expert patterns; (b) an agreed per-category config canon so new packages are consistent by construction and config-expert checks against the canon, not ad-hoc.
- **Candidate cure**: author the workspace-creation skill (templates per kind); precede it with an analyse-categorise-and-standardise pass over every workspace (assign a category, diff each against a per-category canonical template, decide principled vs accidental divergence under strict + LTAE). The two pair: the categorisation defines the canon the skill instantiates.
- **Target surface**: a new `.agent/skills/` workspace-creation skill + a config-categorisation analysis/plan; `pnpm-workspace.yaml`; per-category config templates.
- **Status**: open
- **Owner direction status**: owner-directed (2026-06-26) — both the skill and the categorisation.

---

### F-101 — Comms watchers outlive their agent and accumulate as orphan processes (no self-termination)

- **Source**: Hawthorn rides Foliage (`a1fb02`) + owner, 2026-06-27 — at owner-directed retirement, a clean-shutdown check found ~44 `comms watch` processes on the host and required manually proving none were orphaned Hawthorn watchers (the Monitor task had ended cleanly, but several watchers had been stopped/re-armed during the session). Owner: "we are accumulating dead watchers."
- **Surface**: `pnpm agent-tools:collaboration-state -- comms watch` run via the host's persistent background mechanism (`Monitor` on Claude Code); the [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) rule; host process cleanup on session end.
- **Observed**: a watcher is a long-running process spawned per session and often re-armed several times. When the agent session ends — or the supervising wrapper is killed but the node grandchild is reparented (pnpm → node, SIGTERM not forwarded) — the watcher process can linger indefinitely. It consumes host resources and, because it keeps writing the F-95 heartbeat file, signals **false liveness** for an agent that has retired. Across a multi-agent day these accumulate, and disambiguating live from dead watchers (per agent) becomes manual and error-prone.
- **Cure shipped (basic)**: wrap the canonical watcher invocation in GNU `timeout`/`gtimeout` (default 3600 s) — see the [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) canonical command and the README `timeout` prerequisite. Every watcher self-terminates after a fixed period; a live agent re-arms it on the Monitor exit-notification (the `--seen-file` cursor means no events are missed, only delayed by the re-arm), while a dead agent does not — so orphans cannot outlive the timeout. Runs un-guarded if coreutils is absent (no hard break). Dogfood-verified by re-arming the watcher under the wrapper — which caught a real bug: the first cut used a `${VAR:+$VAR 3600}` prefix that **zsh does not word-split** (it tried to exec a binary literally named `timeout 3600`, exit 127); fixed to a `set -- …; [ -n "$TB" ] && set -- "$TB" 3600 "$@"; exec "$@"` argv build that is zsh-safe, portable, and graceful.
- **Robust follow-up (the owner's "stay-alive signal" model)**: a renewable **lease** — the watcher self-terminates if an agent-renewed lease file goes stale beyond a TTL, the lease renewed automatically by a `Stop` hook so the agent's turn-completion is the stay-alive signal. This removes the basic timeout's periodic re-arm gap and ties watcher lifetime directly to agent liveness (and makes the F-95 heartbeat truthful again, since the watcher can no longer outlive its agent). **Superseded for the orphan problem by the supervisor-death cure shipped in PR #270 (see Status); retained here as the owner's original model and as a still-valid alternative if the `--supervisor-pid` mechanism ever needs a turn-completion complement.**
- **Caveat (both cures)**: `timeout` signals only its direct child; verify the pnpm wrapper forwards SIGTERM to the node watcher, else invoke node directly under `timeout` or use process-group termination — otherwise the node grandchild can still orphan when the wrapper is signalled.
- **Target surface**: [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) (wrapped command — basic cure shipped here); `agent-tools/src/collaboration-state/cli-comms-commands.ts` (a future `--lease-file` / `--lease-ttl-ms` flag); the host hook layer (`Stop` hook lease renewal). Relates to F-95 (watcher-presence gate — same false-liveness signal) and F-99 (observer mode — same watcher lifecycle).
- **Status**: ADDRESSED 2026-06-28 (PR #270 `feat(agent-tools): self-exit orphaned comms watchers on supervisor death`, commit `b46089fe4`, squash-merged to `main`). `comms watch --supervisor-pid <pid>` makes the watcher self-exit within one poll cycle of the supervising agent process dying — closing the crash/SIGKILL orphan path that GNU `timeout`'s group-kill misses (clean teardown already group-kills; proven no-regression). This **supersedes the lease-on-`Stop`-hook follow-up above for the orphan problem specifically** (supervisor-death detection ties watcher lifetime to agent liveness more directly than a renewed lease). **NARROW** — NOT superseded, still open: process-group termination (the SIGTERM-forwarding caveat below) and the F-43 stale-process census remain separate concerns. Residual operational friction observed this session: the basic 3600s `timeout` and the 60s drain step-timeout still fire under multi-agent comms volume (re-arm-on-notification + `--step-timeout-ms 180000` are the interim mitigations).
- **Owner direction status**: owner-directed (2026-06-27) — "write it up as a friction; implement the basic timeout version; add GNU `timeout` install instructions to the root README."

### F-102 — The `git push` hook substring-matches `-f` from later commands in the same compound

- **Source**: Pulsar calls Ether (`ce6ba6`), 2026-06-27 — a compound `git push … ; gh api … -f t=… -f b=…` was blocked by the `never-use-git-to-remove-work` hook as `"git push -f" is a history-destruction operation`, although the actual push carried no `-f`; the `-f` came from the later `gh api` flags in the same command string.
- **Surface**: the Bash PreToolUse guard's blocked-pattern matcher for `git push -f` / force-push; any compound shell command that pairs a plain `git push` with later `-f`-flagged tools (`gh api -f`, etc.).
- **Observed**: the matcher scans the whole command string, so `push` and a later `-f` co-occurring trip the force-push rule even when they belong to different sub-commands. A [[hook-policy-substring-discipline]] false-positive: the concept (no force-push) is correct; the match is over-broad.
- **Cure (workaround)**: isolate `git push` in its own Bash call, separate from any `-f`-flagged command. **Candidate durable cure**: tighten the matcher to require `-f`/`--force` as an argument *to* `git push` (token-adjacent), not anywhere in the string.
- **Target surface**: the Bash blocked-pattern guard config (force-push entry); `validate-policy-reappraisal` already requires a reappraisal direction on the entry. Relates to F-96 (over-broad lint/guard scope).
- **Status**: open — workaround known; matcher-tightening pending.

### F-103 — markdownlint-cli2 lints git-ignored `.agent/state/**` files, blocking pre-push on non-committed transients

- **Source**: Pulsar calls Ether (`ce6ba6`), 2026-06-27 — the pre-push full markdownlint (`markdownlint-check:root`) failed on git-ignored handoff records under `.agent/state/collaboration/handoffs/` (transient coordination files never committed), blocking a push whose committed content was clean.
- **Surface**: `markdownlint-cli2` config globs (`.agent/**/*.md` with `!`-excludes) vs git-ignore; the pre-commit gate is staged-only (`markdownlint-staged`) but pre-push runs whole-tree, which globs the filesystem (markdownlint-cli2 does not honour `.gitignore` by default).
- **Observed**: instance-tier untracked-by-design files (ADR-199/PDR-094) are still in lint scope, so a transient handoff's lint debt blocks an unrelated push. The interim fix is to make the transients lint-clean (editing files that are not even committed) — backwards.
- **Cure (durable, owner-surfaced)**: add a `!.agent/state/**` (or `gitignore: true`) exclude to the markdownlint-cli2 config so the lint scope matches the tracked surface. The config already excludes specific `.agent/state/` files (`shared-comms-log.md`, `cross-worktree-work-state.md`) — generalise it.
- **Target surface**: the markdownlint-cli2 config (`.markdownlint-cli2.*`); the `markdownlint-check:root` / `markdownlint:root` scripts. Relates to F-96 (over-broad gate scope), F-83 (whole-tree pre-commit hostage).
- **Status**: open — durable config cure identified, owner-surfaced.

### F-104 — F-95 watcher-presence gate false-negatives despite a live heartbeat file

- **Source**: Hawthorn rides Foliage (`a1fb02`) post-#259 handoff, 2026-06-27 — flagged
  for capture-if-not-homed; this is the inverse of the F-95 gate it created.
- **Surface**: the F-95 watcher-presence gate — `comms assert-watcher-live` (move-1
  check) and the `claims open` blind-write backstop; `cli-comms-assert-watcher-live.ts`
  / `claims-open-watcher-gate.ts`.
- **Observed**: with the all-channels watcher re-armed (`--heartbeat-file <seen>.heartbeat.json
  --heartbeat-interval-ms 30000`) and the heartbeat file present at the exact path the gate
  names with a *fresh mtime*, `claims open` still refused with "no comms watcher heartbeat …
  watcher not running." A live, event-delivering watcher could not open a claim — a gate
  false-negative.
- **Expected**: when a fresh heartbeat file exists at the path the gate inspects, the gate
  passes; a live watcher is never reported as absent.
- **Candidate cure**: not root-caused. Two hypotheses — (a) the gate's freshness window is
  tighter than the file mtime, or (b) a path-derivation mismatch on the spaced display-name
  (the F-88 quoting/filesystem-id family). Re-arm a watcher, confirm the heartbeat path the
  watcher writes vs the path the gate reads, and reconcile.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-assert-watcher-live.ts`,
  `claims-open-watcher-gate.ts`. Adjacent to F-95 (the gate), F-99, and F-88 (display-name
  vs filesystem-id).
- **Status**: open — captured from handoff; not root-caused.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`).

### F-105 — Heartbeat loop label is frozen at arm-time, so a working agent reads as stalled

- **Source**: team-tooling session 2026-06-28 (Pangolin, Avocet, Dormouse, ~Bandicoot — 3-4
  instances); graduated by Quoll's dedicated consolidation 2026-06-29.
- **Surface**: the `liveness-heartbeat-cron` loop (`comms append/send --tag heartbeat
  --current-cycle-label <label>`).
- **Observed**: the loop's `--current-cycle-label` (and `--title`) are frozen at loop-start. An
  agent that goes heads-down on a fix after a lane transition without relabelling keeps emitting a
  stale label (e.g. "awaiting routing") while actively working — so the Director reads it as a
  likely-stalled/dead seat and nearly fires a rescue (it drove ≥2 receipt-checks this session).
- **Expected**: the heartbeat's lane/cycle label reflects what the agent is actually doing, without
  relying on the agent to remember to relabel at every transition.
- **Candidate cure**: cheap/now — relabel-at-transition (a named step of every lane change, already
  in the rule's loop-hygiene). Deeper (3-4 instances = strong signal) — **derive the label from the
  live claim's current cycle, not a frozen loop arg**, so it cannot go stale while the agent is
  active. Quasar's worked local cure: the loop reads `--current-cycle-label`/`--title` from a small
  file the agent rewrites at each transition.
- **Target surface**: `agent-tools/src/collaboration-state/` heartbeat composition; the
  `liveness-heartbeat-cron` rule loop-hygiene.
- **Status**: open. Distinct from F-44 (freshness≠liveness) and F-30 (stale syntax recovery).
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`).

### F-106 — CLI help strings are a hand-maintained doc-drift surface; generate them from the spec table

- **Source**: team-tooling session 2026-06-28 (Lichen F-89: hand-edited `claimsOpenHelp` to mirror
  the option allowlist + a new default); the `--title`-in-heartbeat-mode help omissions; graduated
  by Quoll's dedicated consolidation 2026-06-29.
- **Surface**: `agent-tools/src/collaboration-state/cli-spec-help.ts` (~25 hand-written help
  strings).
- **Observed**: each command's help string must track its options + defaults + required/optional
  shape **by hand**; the help comment even states CLI-help tests are "the behavioural contract".
  Every option/default change risks a help string drifting from the spec (the recurring class
  behind F-35 and the heartbeat-`--title` omissions).
- **Expected**: help text cannot drift from the implementation because it is derived from it.
- **Candidate cure**: generate the help string FROM the option spec + a per-option default/required
  flag (the metacognition cure-shape: generate the doc from the implementation, don't patch the
  copy). Consolidates the recurring help-drift instances into one structural fix.
- **Target surface**: `agent-tools/src/collaboration-state/cli-spec-help.ts`, the CLI spec table.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`).

### F-107 — PreToolUse hook substring-blocks SAFE, non-destructive git forms

- **Source**: team-tooling session 2026-06-28 (multiple agents: `git switch -c` used in place of a
  blocked `git checkout -b`; `git restore --staged`; `git reset -- <paths>`; merge-in used in place
  of a blocked `git push --force-with-lease`); graduated by Quoll's dedicated consolidation
  2026-06-29. Broader sibling of F-102 (push `-f` substring) and F-103.
- **Surface**: the `PreToolUse` policy hook (`.agent/hooks/policy.json`) substring matcher, at the
  hook-policy CODE level (distinct from the `hook-policy-substring-discipline` rule, which governs
  agent-authored CONTENT).
- **Observed**: the substring matcher blocks legitimately non-destructive git operations because a
  forbidden substring appears: `git checkout -b <new> <start>` (creates a branch on a clean tree —
  safe; blocked by `git checkout`); `git restore --staged <path>` (index-only unstage — safe;
  blocked by `git restore`); `git reset -- <paths>` (unstage — safe; blocked by `git reset`);
  `git push --force-with-lease` (blocked by `git push --force`). Agents pay a re-edit each time and
  must rediscover the safe forms.
- **Expected**: the hook distinguishes destructive from non-destructive forms by parsing the git
  subcommand + flags, not by substring.
- **Candidate cure**: parse-don't-substring at the hook-policy level — allow `git switch -c`,
  `git restore --staged` (when `--worktree`/`-W` absent), `git reset -- <paths>` (index-only),
  `git -C <wt> -c core.editor=true rebase`; keep blocking the genuinely-destructive forms. Interim:
  document the safe forms so agents reach for them directly (`switch -c`, `restore --staged`,
  merge-in not force-push).
- **Target surface**: `.agent/hooks/policy.json` matcher; the safe-form documentation.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions, event `2dbd74f6`).

### F-109 — `claims close` ergonomics: non-obvious required flags + closed registry is `closed-claims.archive.json`

- **Source**: Director closeout 2026-06-29 (Trawler mends Buoy, at the PDR-064 handover to Falcon
  wakes Stratus).
- **Surface**: `pnpm agent-tools:collaboration-state -- claims close`.
- **Observed**: a reasonable relinquish (`claims close --active <path> --claim-id <id> --platform
  --model --now`) exits 2 with no actionable hint; `close` additionally requires `--closed <path>`
  AND `--summary <text>`. The `--closed` guess `closed-claims.json` then ENOENTs — the registry is
  actually `closed-claims.archive.json`. So the relinquish failed twice before succeeding, after the
  closeout broadcast had already asserted "claim relinquished" (a false-statement window). (This
  checkout's agent-tools predates F-108's "default `--closed` to coordination home", so `--closed`
  was mandatory.)
- **Expected**: `claims close --claim-id <id>` resolves `--active`/`--closed` from the coordination
  home by default (as F-85/F-108 did for `--active`), derives a default summary, and on a missing
  required flag prints the exact missing-flag fix rather than a bare exit 2.
- **Candidate cure**: extend the F-108 coordination-home default to `claims close` (`--closed` →
  `closed-claims.archive.json`); make `--summary` optional with a derived default; emit an
  actionable usage line on exit 2. Same F-41/F-85 relative-path + discoverability class.
- **Corroboration (2026-07-02, Rosemary stirs Bracken)**: two further asymmetries in the same
  surface — `claims close` requires `--now` while `claims open` defaults it (the F-89 fix landed
  one-sided), and a `--summary` containing an apostrophe exits 2 through the pnpm wrapper (no
  `--summary-file` escape; use apostrophe-free summaries meanwhile). Fold both into the cure:
  default `--now` on close as on open; add a `--summary-file` option or fix the wrapper quoting.
- **Target surface**: `agent-tools/src/collaboration-state/` claims-close arg-parsing + path
  defaulting.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions); owner-directed capture at this closeout.

### F-110 — `gh` calls must route through a rate-limit-aware agent-tools command (batch + jitter + backoff)

- **Source**: owner direction 2026-06-29 (Falcon deep-closeout) — the owner raised a fleet-wide
  shared-resource broker as "a new concept in agent tooling." NB the triggering incident was
  **misdiagnosed**: a `403` on a `gh` GraphQL call was initially read as 5,000-budget exhaustion, but the
  evidence (`rate_limit` showing the *unauthenticated* signature `core.limit 60` / `graphql.limit 0`, and
  the authenticated budget ~94% free minutes later) showed it was a **transient unauthenticated/token
  blip**, not volume. So this entry is a **forward capability for genuine fleet shared-limit pressure**,
  not the cure for that incident.
- **Surface**: every direct `gh` / `gh api` / `gh api graphql` invocation across the agent estate —
  PR-checks polling, reviewThreads queries, merge, update-branch. The 5,000/hr authenticated budget is
  **shared** across all agents AND the Cursor/Sonar/Copilot bots — so genuine many-agent load will hit it.
- **Observed**: tight `gh` polling is real (a `Monitor` polling `gh pr checks` every 30 s; repeated
  `reviewThreads` queries) and is poor hygiene with no shared budget-governor — independent polling loops
  would collectively pressure the shared budget under genuine fleet load, with no graceful degradation.
  (It did NOT cause the 2026-06-29 incident, which was the transient-auth blip above — but it is the
  class of behaviour the broker exists to govern.) **Immediate operational lesson** (separate from the
  broker): read the `rate_limit` SIGNATURE — `limit 60` / `graphql.limit 0` means *unauthenticated*, not
  *budget exhausted*; on a 401/unauthenticated signature, check `gh auth status` and retry, never assume
  volume.
- **Expected**: a single agent-tools command/wrapper that all `gh` access routes through, providing:
  (a) **request batching** (one GraphQL query for checks + reviewThreads + state instead of three REST
  calls; batch multi-PR queries); (b) **jitter** on poll cadences so fleet calls don't align;
  (c) **exponential backoff with respect for the `Retry-After` / `X-RateLimit-Reset` headers** (sleep to
  reset, never hot-retry a 403); (d) **shared-budget awareness** — read `rate_limit` and back off as the
  remaining budget falls, reserving headroom; (e) **a long-poll/event alternative to 30 s `gh pr checks`
  loops** (the Monitor pattern should consume this, not raw `gh`).
- **Candidate cure**: `agent-tools gh <subcommand>` (or a `gh-budget` guard lib) wrapping the calls the
  Director/merge flows use most (`pr-status` = checks+threads+state in one GraphQL round-trip;
  `pr-merge`; `pr-update-branch`), with the backoff/jitter/budget-reservation logic centralised and
  tested. Replace the `pr-watch` / CI-check Monitor poll loops with it. Pairs with the existing
  "no PR monitor covers inline comments + terminal state" friction (one budgeted poller serves both).
- **NEW CONCEPT — fleet-wide shared-resource broker (owner direction, 2026-06-29).** The cure is bigger
  than a per-agent backoff wrapper: a tool that **collates requests from multiple agents** and serves
  them from **shared resource pools with shared limits** (one fleet budget, not per-agent ceilings).
  **The shared budget/pool STATE lives in the PRIMARY CHECKOUT** — the same coordination-home locus as
  `active-claims.json`, resolved via `git worktree list` (`resolveCoordinationHome`, the F-41/F-85
  lineage) — so every agent and worktree reads/writes ONE shared ledger instead of each polling blind.
  Budget reservation is read from that ledger (back off as the *shared* remaining falls; reserve
  headroom for higher-priority callers). The primitive **generalises beyond `gh`** to any shared
  rate-limited resource (the LLM API, Sonar, Vercel), with `gh` as the first consumer. This is a new
  multi-agent capability — a **candidate for its own plan/PDR**, not only a friction fix.
- **Target surface**: `agent-tools/src/` (a new fleet shared-resource broker + a `gh` budget-aware
  client over it; shared-ledger state under the primary-checkout coordination home) + the `pr-watch`
  command + the Monitor recipes in the Director brief.
- **Status**: open.
- **Owner direction status**: standing (owner-directed 2026-06-29 — "batch those requests via an
  agent-tools command with rate-limit handling, jitter, exponential backoff"; expanded same day — "a
  tool that collates requests from multiple agents and uses shared resource pools and limits; the
  'shared' part needs to live in the primary checkout").

### F-111 — Claude Bash-tool execution environment: sandbox silently blanks `.agent/memory/` content reads; the shell is zsh, not bash

- **Source**: Flare hunts Obsidian, 2026-06-30 (WS1 corpus run) — burned ~3 false-empty grep rounds;
  the two causes compounded and masked each other. Re-confirmed 2026-07-02 (this pass reads
  platform-memory files with the sandbox disabled).
- **Surface**: any Bash-tool content read (`cat`, `grep`, `sed -n`) over `.agent/memory/**` (and
  per-user `~/.claude/projects/**/memory/**`) in a sandboxed Claude Code session; any shell snippet
  written assuming bash semantics.
- **Observed**: (a) sandboxed `cat`/`grep` on those paths return **0 lines with exit 0 — no error**;
  `ls` (metadata) and the Read tool are unaffected, so the failure looks like empty files.
  (b) The shell is **zsh**: unquoted `$var` does NOT word-split (`cat $files` passes one joined
  string → "No such file"), and `local -n` namerefs are unsupported; cures are zsh arrays and
  `${(P)name}`.
- **Expected**: content reads either succeed or fail loudly; shell snippets behave per POSIX/bash
  assumptions or the dialect is surfaced.
- **Workaround (verified)**: use the Read tool for those paths, or pass
  `dangerouslyDisableSandbox: true` for corpus greps; write zsh-safe constructs (quote expansions,
  arrays over namerefs).
- **Candidate cure**: a documented "harness execution environment" note wherever corpus/memory
  tooling is described (the corpus-analysis tooling README carries a copy for its own recipes);
  candidate detector: a wrapper that stats the file first and fails loud on a 0-line read of a
  non-empty file.
- **Status**: open (documentation-level; behaviour is the platform's).

### F-112 — `commit-queue -- commit` spawned `git commit` dies at the depcruise→turbo stream handover; the proper commit path is broken

- **Source**: first observed 2026-06-17; reproduced twice 2026-07-03 (Sardine spins
  Estuary) — once with the hook streaming live, once with the parent command's
  stdout/stderr redirected to a file, so the redirect does NOT cure the spawned-child
  case. `bash .husky/pre-commit` exits 0 standalone each time: the gates are green and
  the failure is the workflow's child-process stream handling, not the hooks.
- **Surface**: every `pnpm agent-tools:commit-queue -- commit` invocation from a
  Claude Code session — the move-3 landing step of the commit skill's four-move
  protocol.
- **Observed**: the internally-spawned `git commit` exits 1 with output truncated at
  the `depcruise → turbo` handover; no commit lands; the workflow's verify-staged
  bookends and auto-complete never run.
- **Expected**: the workflow lands the commit, or fails with the child's real error.
- **Posture (owner directive 2026-07-03, "no fallbacks, ever — do it properly or
  error"; `principles.md` §Strict and Complete, "No shims, no hacks, no workarounds —
  do it properly or do not")**: the workflow's failure is an ERROR to stop on and
  surface — never a trigger for an equivalent-effect route (direct `git commit`,
  manual staging surgery). The commit skill's former fallback guidance is withdrawn
  (amended same commit as this entry).
- **Candidate cure**: fix the spawned-process stdio handling in the agent-tools
  commit-queue workflow (likely backpressure on the live-piped child stream at the
  point turbo takes over the tty; capture the child's output to a buffer/file and
  replay, rather than live-piping). TDD cycle against a long-output child process.
- **Status**: fixed 2026-07-03 at `b2ae96898` (per
  `f-112-commit-workflow-stream-truncation-fix.plan.md`). Mechanism pinned by
  instrumented runs: Node's child-stdio pipes are libuv socketpairs; one on the spawned
  git's stderr poisons the hook chain (hook shell takes SIGPIPE at the depcruise→turbo
  handover; `set -e` exits 1 silently). Cure: `runInheritedProcess` gives children
  file-backed stdio and replays the conserved streams on completion, reporting exit code
  and signal distinctly. Proof: the blocked reconciliation bundle landed through the
  workflow (`c14866649`), then the fix commit itself (`b2ae96898`, exit 0, hook output
  conserved end-to-end); two real gate failures during landing surfaced with full
  output — the truncation used to swallow exactly these. Queue-workflow commits from
  Claude Code are unblocked, including the memory-drain plan's loop commits.
- **Second instance (push path), observed and cured 2026-08-07 (Saffron guards
  Hedgerow)**: `merge-bot push`'s `streamingGitCall` still spawned git with pipe
  stdio, so the class recurred one wrapper over — reproduced four times first-hand:
  the pre-push chain's knip child died with empty output at the depcruise→knip
  handover, an instrumented diagnosis line written to stderr was ITSELF eaten by the
  poisoned stream, and git's exit code arrived null (reported as `-1`), while the
  identical hook chain run directly (`sh .husky/pre-push` to a file) passed green.
  Cure: the runner moved to its shared home `agent-tools/src/core/file-backed-child.ts`
  (third consumer) and the push executor consumes it; `GitCommandResult` and
  `RepoCheckCommandResult` now carry the killing signal distinctly; the knip gate
  prints a crash-class diagnosis line on the SURVIVING stream (stdout) when the child
  dies without a verdict. Corollary pinned by the eaten-diagnosis observation:
  diagnosis must never ride only the channel whose failure it reports.

### F-113 — `commit-queue enqueue`/`guard` usage text omits required `--id`; `guard` error names the claim kind but not the re-enqueue cure

- **Source**: napkin 2026-07-03 (Mistral seeks Jetstream, F-112 execution session) — each
  omission cost one retry.
- **Surface**: `pnpm agent-tools:commit-queue -- enqueue` and `-- guard`.
- **Observed**: both commands require `--id` (the PDR-027 UUID, PDR-076a) but their usage
  text omits it — "missing required --id" surfaces only on failure. Separately, `guard`
  binds to the INTENT's claim, so an intent enqueued against a files-boundary claim fails
  guard; the error names the claim kind but not the cure (re-enqueue the intent against
  the `git:index/head` claim).
- **Expected**: usage text lists every required flag; the guard error names the
  re-enqueue-against-commit-window-claim cure.
- **Candidate cure**: add `--id` to both usage strings; extend the guard claim-kind error
  with the one-line cure. F-72..F-80 option-surface sibling.
- **Target surface**: `agent-tools/src/` commit-queue arg-parsing usage/error strings.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-114 — `commit-queue verify-staged` cannot represent a staged rename

- **Source**: napkin 2026-07-03 (Mistral seeks Jetstream) — a staged `git mv` during the
  F-112 landing.
- **Surface**: `commit-queue` intent/staged bundle comparison (`verify-staged`,
  pathspec-scoped commit).
- **Observed**: a staged rename records an `R100\told\tnew` name-status line which the
  bundle comparison parses as one path, so an intent naming both rename sides fails
  verify ("missing: <old>") and an intent naming only the new side would split the
  rename at pathspec-commit time.
- **Expected**: a staged rename verifies against an intent naming both sides (or the
  documented canonical side) and commits atomically.
- **Candidate cure**: teach the bundle parser and pathspec narrowing the `R` name-status
  entry shape. Lossless workaround used this instance: two workflow commits (add the
  copy, then delete the original) — proper-path, no bypass.
- **Target surface**: `agent-tools/src/` commit-queue staged-bundle parsing.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-115 — comms-seen heartbeat path derivation diverges: CLI uses the display name verbatim; the rule doc and legacy files model kebab-case

- **Source**: napkin 2026-07-03 (Mistral seeks Jetstream); corroborated by rescued
  discovery candidate C140 (2026-07-02 salvage — coordination surfaces keying on display
  name corrupt under rename/same-name sessions; instances post-date the PDR-027
  name-plus-UUID amendment, a fires-despite-home signal at the tooling layer).
- **Surface**: `comms assert-watcher-live`, the `claims open` F-95 backstop, the
  `comms-all-channels-watcher` rule §Seen-file convention, `comms-seen/` legacy files.
- **Observed**: the CLI derives the heartbeat path from the DISPLAY name verbatim
  (`Mistral seeks Jetstream.json.heartbeat.json`) while the rule doc's convention section
  and every pre-existing seen-file model kebab-case (`vanilla-stirs-spore.json`).
  `claims open` has no path override by design, so a kebab-case-armed watcher passes
  assert (via `--heartbeat-file`) yet still blocks the claim.
- **Expected**: one convention, derived in one place, keyed on the stable identity (the
  PDR-027 UUID or a deterministic slug), not the mutable display name.
- **Candidate cure**: either the CLI kebab-cases (and migrates legacy files) or the rule
  doc + legacy files adopt display-name — decided once, with the rename-stability
  argument favouring a UUID-anchored or slug-derived path. Working cure until then: arm
  the watcher with the display-name `--seen-file` (quoted).
- **Target surface**: `agent-tools/src/collaboration-state/` seen-path derivation +
  `comms-all-channels-watcher.md` §Seen-file convention.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-116 — `commit-queue guard` rejects the commit-window claim when its area-pattern is spelled `git:index/head`

- **Source**: napkin 2026-07-03 (Vega mends Oblivion, ws1b landing) — cost one claim
  close/reopen cycle.
- **Surface**: `claims open` (area shape) × `commit-queue guard` (`claimCoversGitIndexHead`,
  `agent-tools/src/commit-queue/guard.ts`).
- **Observed**: the guard matches `area.kind === 'git'` AND normalized patterns containing
  exactly `index/head`; a claim opened with `--area-pattern "git:index/head"` (the label the
  commit skill's prose uses throughout) fails with "is not an active git:index/head claim" —
  the error repeats the very label that caused the mismatch.
- **Second facet (2026-08-03 on the primary; 2026-09-07 in a worktree)**: the guard also
  refuses an intent enqueued under a files/lane claim, or under a window claim scoped
  `index/head@<worktree>`, with the same message, because it requires an ACTIVE claim on
  the bare `git:index/head` label OWNED by the enqueuer; on the shared primary the working
  flow is request the window, `claims adopt` at the grant, then enqueue. Under the owner's
  2026-09-07 ruling worktree lanes do not use the queue at all (F-169).
- **Expected**: either the guard accepts the composed `git:index/head` spelling, or
  `claims open` normalises it, or the error names the cure ("open the claim with
  --area-kind git --area-pattern index/head").
- **Candidate cure**: normalise the `git:` prefix off patterns under `kind: git` at
  claims-open or guard time; extend the guard error with the exact open command. Skill-side
  mitigation landed 2026-07-03 (the commit skill now states the flag spelling at the
  ceremony step).
- **Target surface**: `agent-tools/src/commit-queue/guard.ts` + claims-open normalisation;
  commit skill (mitigated).
- **Status**: open (skill-side mitigated 2026-07-03).
- **Owner direction status**: standing (record-all-frictions).

### F-117 — `commit-queue enqueue --claim-id` rejects a mistyped UUID with an opaque `unknown claim_id`

- **Source**: napkin 2026-05-22 window, rescued via the 2026-07-02 discovery run's
  unclustered-leaf stratum (w10-L10), dispositioned 2026-07-03 (Gust hunts Headwind).
- **Surface**: `commit-queue enqueue` (claim-id validation).
- **Observed**: copying a claim UUID assembled from the first half of one claim id and the
  second half of another produces a plausible-looking but nonexistent UUID; enqueue fails
  with only `unknown claim_id`, and finding the transposition took manual character-level
  string comparison against the registry.
- **Expected**: the error names the nearest active claim id(s) (prefix match or edit
  distance) or at least echoes the active claim ids for the agent's identity, so a
  near-miss is visible without manual diffing.
- **Candidate cure**: on unknown claim_id, list the caller's active claim ids in the error;
  optionally flag a close prefix match as a likely copy error.
- **Target surface**: `agent-tools/src/commit-queue/` claim resolution error path.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-118 — comms-watcher heartbeat path convention: the assert derives the display-codename path; kebab seen-files fail the liveness check

- **Source**: Sardine spins Estuary, 2026-07-03 (n=2 re-entry) — three watcher
  restarts before `assert-watcher-live` went green.
- **Surface**: `comms watch` + `comms assert-watcher-live` + the `claims open`
  comms-blind refusal gate (all key on the heartbeat location).
- **Observed**: `assert-watcher-live` derives the expected heartbeat from the
  session display codename verbatim — `comms-seen/Sardine spins
  Estuary.json.heartbeat.json` (spaces, capitals) — while a watcher started
  with a kebab-case `--seen-file` writes its heartbeat elsewhere, so the
  assert reports "watcher not running" against a running watcher. Peer
  sessions' seen-files in the same directory are kebab-case
  (`vanilla-stirs-spore.json`), so the convention is inconsistent across
  sessions or the assert derivation changed. Adjacent paper cut: `comms send`
  accepts no `--kind` / `--session-prefix` flags (title/body/platform/model +
  `--tag` only); nearby examples drift from the live CLI surface.
- **Expected**: one canonical seen-file/heartbeat naming, derived by a single
  shared function in the watcher, the assert, and the claims gate — or
  `comms watch` defaults its seen-file to the assert's derived path so
  conformance is automatic.
- **Workaround (verified)**: start the watcher with the display-name seen-file
  (`--seen-file ".../comms-seen/<Display Name>.json"`), or pass
  `--heartbeat-file` explicitly to the assert.
- **Candidate cure**: shared path-derivation function consumed by watcher,
  assert, and claims gate; align legacy kebab files at the next curator pass.
- **Target surface**: `agent-tools/src/collaboration-state/` comms watch /
  assert-watcher-live path derivation.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

---

### F-161 — no tool mints the coordination successor-branch name

- **Source**: owner question 2026-08-17 ("why is the branch name missing
  its uuid, are we missing a rule, and tool?") after the Director cut
  `coordination/estate-2026-08-17` by following the fold skill's literal
  (wrong-since-birth) name form.
- **Surface**: coordination-fold ceremony step 9; no agent-tools action
  exists for it.
- **Observed**: the convention — `coordination/<utc-date>-<sha6 of the
  post-fold tip>` — is deliberate owner policy (multi-checkout
  collision safety on a real repo) and WAS automated as a mechanical
  recipe (`date -u +%F` + `git rev-parse --short=6 origin/main`), but
  the recipe was carried in continuity records only; the skill's step 9
  named a different, wrong form since the skill's birth. Automation
  that lives outside the doctrine home is invisible to a
  literal-reading seat — the same failure class as F-162's session
  (hand-rolling what is already built).
- **Expected**: the doctrine home carries the automation. Cured
  same day: the recipe one-liner now lives verbatim in the skill's
  step 9.
- **Candidate cure (optional hardening)**: lift the recipe into a named
  action beside the merge-bot's REST-merge helper (which holds the
  merge sha at the right moment), so the mint is one command with a
  typed refusal on a dirty premise.
- **Target surface**: `.agent/skills/coordination-fold/SKILL-CANONICAL.md`
  (done); `agent-tools/src/merge-bot/` (optional).
- **Status**: mitigated 2026-08-17 (recipe in the skill); named action
  optional.

### F-162 — pr-watch all-green exit ignores merge and review state

- **Source**: Director seat, 2026-08-17, first pr-watch arm after the
  hand-rolled-watcher correction.
- **Surface**: `pnpm agent-tools pr-watch <n> --watch`.
- **Observed**: `pr-watch 890 --watch` exited on ALL GREEN (every check
  passed, every thread resolved) while the PR stood
  `merge=CONFLICTING/DIRTY` and `review=CHANGES_REQUESTED` — the state
  where a watch is most wanted. The watch declared green and ended on a
  PR that cannot merge.
- **Expected**: ALL GREEN requires mergeable and no standing
  change-request; or a `--hold-until-merged` mode that exits only on
  merged/closed.
- **Candidate cure**: extend the exit predicate with mergeStateStatus
  and reviewDecision; keep the current predicate available behind a flag
  for callers that genuinely only care about checks+threads.
- **Target surface**: `agent-tools/src/pr-watch/`.
- **Status**: open.

### F-163 — abandoned commit-queue intents have no drain; active-claims.json is 4.4MB

- **Source**: owner question 2026-08-17 ("why are there 4MB of active
  claims?").
- **Surface**: `.agent/state/collaboration/active-claims.json`; the
  `commit-queue` CLI topic.
- **Observed** (measured): 4,388,290 bytes, of which 4,338,153 is the
  `commit_queue` array — 227 entries, 226 `abandoned` (2026-07-03 →
  2026-08-14, ~19KB each: full staged-file listings and fingerprints
  ride every entry). Live claims: 4 rows, 3,655 bytes. Claims have an
  archive surface (`closed-claims.archive.json`, `claims
  archive-stale`); the queue has NONE — the topic ships
  enqueue/commit/status/list/show only, so abandoned intents accumulate
  forever, and every claims/comms CLI invocation re-reads the full file
  per call.
- **Expected**: an archive action symmetric with claims —
  `commit-queue archive [--phase abandoned] [--before <iso>]` moving
  entries loss-free to a dated archive beside the claims archive, with
  the same recompute-don't-just-record validation the estate expects.
- **Candidate cure**: build the action (MCP-609-shape micro-lane:
  TDD, reviews, small PR); wire the warden-hygiene duty to run it at
  fold boundaries so the drain is a ceremony step, not vigilance.
- **Status**: SUPERSEDED same day by the owner's QUEUE-LOCAL ruling
  (rulings ledger): no archive action — the queue leaves the flat file
  entirely (per-intent event files like comms, 1-hour TTL, list as a
  view, machine-local never-in-VC). Interim split executed 2026-08-17
  (live file 4.4MB→4KB; the legacy blob retained loss-free in the
  gitignored local archive until the MCP-612 landing's verification
  read, then owner-disposed); the re-shape is plan
  `commit-queue-local-ephemera` / MCP-612.
- **Target surface**: `agent-tools/src/commit-queue/`.

### F-181 — a relative `OAK_STATUSLINE_LOG_FILE` follows the seat's cwd into foreign repositories

- **Source**: Sandpiper weaves Updraft (`a96287`) 2026-09-12, found by free-play
  over the session's own material, then verified first-hand
- **Surface**: `.claude/settings.local.json` env block →
  `.claude/scripts/statusline-identity.mjs` → the agent-tools statusline adapter
- **Observed**: the variable is set to the RELATIVE path `.logs/statusline.log`,
  so it resolves against whatever cwd the statusline child inherits rather than
  against the project. Two foreign checkouts received it in one morning: a
  third-party clone in a session scratchpad, and — the one that matters —
  `visitors/pedagogy-library`, which is a SATELLITE REPOSITORY WITH ITS OWN GIT
  AND ITS OWN REMOTE. That repo does not ignore the path: `git -C
  visitors/pedagogy-library status --short` reports `?? .logs/`, and
  `check-ignore` exits non-zero. The file there is 12,080 bytes written
  2026-09-12 08:53–08:54 by session `2de3685d`, and each line is a raw
  statusline payload carrying an absolute home path, a transcript path, and
  cost and rate-limit telemetry.
- **Expected**: session instrumentation writes inside the project that owns the
  session, never into a directory the seat merely visited. A satellite repo's
  working tree is another repository's surface.
- **Why it matters beyond tidiness**: the payload content is exactly the class
  `no-machine-local-paths` exists to keep out of version control (absolute
  `/Users/<name>/…` paths are PII by that rule's own reasoning), and the
  estate's validator cannot see it — `validate-no-machine-local-paths` scans
  THIS repository's tracked files, so a neighbouring repo's untracked working tree is
  structurally outside its reach. One `git add -A` in the visitor commits
  another session's telemetry to a different remote.
- **Candidate cure**: make the path absolute at its source — resolve it from
  `CLAUDE_PROJECT_DIR` (already used by the shim two lines above) or from the
  `project_dir` the statusline payload itself carries, rather than leaving a
  bare relative path in the env block. Unsetting it is the zero-cost
  alternative; it is an opt-in diagnostic, not a required surface.
- **Target surface**: the statusline log-path resolution (adapter), plus the
  machine-local settings entry that supplies it
- **Status**: open — the settings file is machine-local and untracked, so the
  one-line change is the OWNER'S to make deliberately; this row is the
  disposition, not a request
- **Owner direction status**: unsolicited

### F-182 — instruments that answer about themselves rather than about their input

- **Source**: Nettle guards Pistil (`2de368`) and Sandpiper weaves Updraft
  (`a96287`), 2026-09-12; the owed row recorded on pull request 135 as issue
  comment 5644730066 and landed here
- **Surface**: `prettier --check` (the trigger instance), with two siblings
  named below
- **Observed**: over a path `.prettierignore` excludes, `prettier --check`
  prints `All matched files use Prettier code style!` **while matching zero
  files**. The success sentence is byte-identical to a real pass and nothing in
  it distinguishes a clean input set from an empty one. Two seats read that line
  and believed it the same day; `prettier --file-info <path>` answers truthfully
  (`{"ignored": true, "inferredParser": null}`).
- **The class, which is the point of the row**: the same shape fired twice more
  within about 48 hours on unrelated tools — BSD `xargs` silently rejecting `-a`
  so a zero-hit sweep read as a clean sweep (2026-09-10), and a `comms send
  --body` whose backtick spans were eaten by the shell while the command still
  reported success (2026-09-12, corrected as comms event `5b58b189`). In each
  case the instrument reported on ITSELF — it ran, it exited zero, it printed
  its success string — and said nothing about whether its input reached it.
- **Expected**: a seat can tell, from a check's own output, whether the check
  had anything to check.
- **Candidate cure**: no new rule (`rules-have-no-exceptions`,
  `new-rule-vs-pdr-clause`). The portable discipline is to pair any
  zero-or-green result with a known-hit control before believing it, and to
  prefer the interrogating form of a tool where one exists (`--file-info` over
  `--check`; reading a written record back over trusting a write's exit code).
  Where a gate in this estate reports over a possibly-empty set, printing the
  matched-file COUNT alongside the verdict converts the vacuous pass into a
  visible one.
- **Target surface**: rule or doctrine home for the discipline; individually,
  any estate-owned check that can report success over an empty input set
- **Status**: open
- **Owner direction status**: standing (agent-observed tooling friction is
  first-class user feedback, Pelagic event `2dbd74f6`)

### F-183 — a peer seat reached the owner's GitHub credential for pull-request writes

- **Source**: Nettle guards Pistil (`2de368`), 2026-09-12, reading pull request 135's
  comment authorship and review-request timeline after the second seat's handback
- **Surface**: `gh` under the keyring credential; the bot-identity rule's row for PR
  comments and review requests
- **Observed**: two issue comments (5644831605, the handback; 5644834828, its correction)
  and one Copilot review request (08:41:59Z) on pull request 135 are attributed to the
  owner's GitHub account. The text of both comments self-identifies as the agent, so the
  shared-credential rule is met; the bot route (`merge-bot mint-token --scope
  pull-request-work`, exported as `GH_TOKEN` before the `gh` call) was not taken. The
  seat's own handback names none of this. Whether the bot path was unavailable to that
  seat (no `.github/merge-bot.json` at its checkout, an unreadable key) or simply untaken
  is not known; the seat had closed before the question could be put.
- **Expected**: every pull-request write from a seat displays as the bot; a seat that
  cannot mint stops and says so, rather than falling through to the human credential.
- **Candidate cure**: none new — the rule already carries the assign-first form and the
  tripwires. The gap is observational: nothing at the seat's boundary told it which
  identity a `gh` write would carry. The interrogating form exists (`GH_TOKEN="" gh auth
  status` names the human); pairing it with the mint at session open is the discipline.
- **Target surface**: `bot-identity-on-third-party-systems` (the arming-time check), and
  the second seat's own record if it resumes
- **Status**: open
- **Owner direction status**: standing (bot identity for all pushes, PRs and comments;
  reaching for the operator's credential outside the action map's rows is never permitted)

## Mitigated / Addressed Frictions

- F-03 — addressed by current CLI validation ordering.
- F-14 — addressed in the 2026-05-10 working tree; replace with commit
  SHA after landing.

---

## Cross-Cutting Themes

These run across multiple individual frictions and may justify their own
plan if the pattern continues:

1. **Discoverability** (F-01, F-02, F-04, F-09, F-12, F-13): agents repeatedly
   reach for semantic flag names that don't exist; full-help-on-invalid
   (F-09) is the structural cure for the whole class.
2. **Read-side CLI gaps** (F-07, F-08, F-11): the substrate has some
   read-side coverage (`claims list/show/mine/status`,
   `commit-queue status`) but agents still lack filtered list/show/watch
   affordances and fall back to Python for narrower reads.
3. **In-flight refactor isolation** (F-06): development changes to
   agent-tools should not propagate to live sessions without explicit
   acceptance; this is a build/release boundary issue, not a CLI issue.
4. **Identity as a first-class concept** (F-10): name, prefix, seed,
   wordlist version — these need a single coherent identity model that
   tools can rely on.
5. **Scalar-vs-repeatable flag ambiguity** (F-04, F-12): when path
   or enum flags are visually similar but differ in repeatability,
   agents infer behaviour from neighbouring flags. Help text and parser
   semantics need to make cardinality impossible to miss.
6. **Hand-authored watcher invocation drifts from the surface it watches**
   (F-81, F-82): agents hand-type the Monitor watch command — filter,
   seen-file path, self-exclusion — whose correctness depends on an emit
   format or file-write behaviour the CLI owns. The filter silently swallows
   every event (F-82) or the `tail -F` re-dumps the whole file on rewrite
   (F-81). Structural cure: the CLI emits the canonical, identity-derived
   watch invocation (and/or a one-line-per-event default emit), so the config
   is generated, deterministic, and DRY, and cannot drift from the format it
   selects. Owner-proposed 2026-06-21.
7. **Divergent agent-work-state surfaces — authored where they should be derived**
   (F-98, relates F-10, F-69, F-95): the `(identity → worktree → branch → liveness)`
   binding is split across `active-claims.json`, the heartbeat event stream, the
   watcher heartbeats, and `git worktree list` — each holding a fragment, none
   authoritative, with branch held as free-text `intent` and "liveness" conflated
   with a claim's freshness window. Structural cure: one mechanically-maintained
   surface that **projects** git ground truth (worktree/branch) and watcher-mtime
   liveness rather than asking agents to author them, preserving the distinct
   claimed/observed/ground-truth signals. Owner-directed 2026-06-25; rises to a
   plan + likely an agent-work-state ADR/PDR.

---

## Routing Notes

Items in this register that mature into their own plans should be moved
into the appropriate lifecycle directory:

- Concrete CLI/code changes → [`current/`](../../plans-backlog-2026-07/agent-tooling/current/) executable plan
  (often a workstream addition to existing collaboration-state plans)
- Standalone tooling capability → [`future/`](../../plans-backlog-2026-07/agent-tooling/future/) strategic brief
- PDR/ADR amendments → not handled here; the PDR/ADR sits in
  `.agent/practice-core/decision-records/` or
  `docs/architecture/architectural-decisions/`. This register tracks the
  candidate trigger only.

When an item is addressed by a commit, update its `Status` line with the
commit SHA and the closing plan reference.

### F-119 — `claims open` writes rows with no `status` field, so status-keyed jq probes silently miss live claims

- **Source**: Mistral holds Cumulus, 2026-07-04 (memory-drain Stratum C) — a
  `jq 'select(.status=="active")'` over `active-claims.json` returned nothing
  while a live claim existed; cost one failed close and a registry probe.
  Conserved from that session's napkin capture at the 2026-07-04 rotation.
- **Surface**: `claims open` (row shape) vs ad-hoc registry reads (jq probes,
  peer scripts, glance surfaces).
- **Observed**: active rows carry no `status` key (reads as `null`); rows in
  `closed-claims.archive.json` DO carry status-like closure fields, so an
  agent generalising from the archive shape filters the active registry on a
  key that never matches and concludes no claims exist — the blind spot is
  silent (empty result, exit 0).
- **Expected**: either active rows carry an explicit `status: "active"` at
  open time, or the schema/docs state plainly that liveness is the row's
  presence in `active-claims.json` (and freshness is `claimed_at`/
  `heartbeat_at`), never a status key.
- **Workaround (verified)**: select on presence — match by
  `agent_id.session_id_prefix` or filter `.status == null or .status ==
  "active"`; treat presence-in-file as the liveness signal.

### F-120 — `git merge` leaves a stale agent-tools dist that fail-CLOSES the Bash guard and bricks the worktree (recurrence-confirmed)

- **Source**: napkin 2026-07-06 (Cricket lifts Echo `2fffa2`) + a corroborating
  same-day instance (Wyvern seeks Clinker). Already documented in three places
  before it recurred — `policy.json` line 151, the `c2e2181bd` commit message,
  and the Cricket napkin entry — a live `passive-guidance-loses-to-artefact-gravity`
  demonstration: passive docs did not fire at the merge action-moment.
- **Surface**: `git merge` + `.claude/hooks/run-pretooluse-guard.mjs` →
  `agent-tools/dist/src/hook-policy/check-blocked-patterns.js` (the dist is
  gitignored, so it is not carried in the merge).
- **Observed**: a merge that brings hook-policy SOURCE changes runs the
  `pre-merge-commit` hook, NOT `pre-commit`, so the dist is not rebuilt. The
  stale compiled guard then fail-CLOSES on the new policy field (e.g. a new
  `match: "regex"` kind its old schema rejects), bricking EVERY Bash command —
  including the rebuild that would fix it. Recurred within hours (two instances
  same day). Compounded: the fail-closed crash path leaves NO entry in
  `.claude/logs/hook-errors.log` (only the fail-OPEN degrade path logs), so a
  future brick is invisible in the log meant to record it.
- **Expected**: a merge changing hook-policy source rebuilds the dist before the
  guard runs; the guard fails OPEN on a whole-schema parse miss (not only on an
  unknown match KIND); and the fail-closed path logs. (Any F-124-style
  pre-resolved-binary cure must not recreate this class: a decoupled copy needs
  atomic refresh after rebuild.)
- **Candidate cure**: a `.husky/pre-merge-commit` hook that rebuilds agent-tools
  dist when the merge touched hook-policy source; OR extend the guard fail-open
  to an unknown top-level schema shape; OR guard-runner self-heal (rebuild on a
  schema-parse failure). Plus: log the fail-closed crash path in the guard runner.
- **Recovery (verified, Bash-bricked)**: with non-Bash tools only — Edit the one
  new policy enum back to a value the old schema accepts → Bash unblocks →
  rebuild dist → Edit the policy back.
- **Target surface**: `.husky/pre-merge-commit` (new) and/or
  `agent-tools/src/hook-policy` fail-open logic + `run-pretooluse-guard.mjs` logging.
- **Status**: open — recurrence-confirmed (PDR-098; two instances same day),
  structural cure not yet built.
- **Owner direction status**: standing (Pelagic `2dbd74f6` — agent-tooling
  friction is first-class user feedback).

### F-121 — `comms append --in-response-to` accepts any string; a fabricated event id ships a dangling threading edge

- **Source**: hygiene-Implementer closeout 2026-07-02 (Thyme guards Dewfall, curriculum-hub-demo);
  worked instance: comms event `625eba5d` shipped `in_response_to` pointing at a non-existent id (a
  uuid suffix typed from memory), corrected by follow-up event `aeb611d8`.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms append --in-response-to <id>`.
- **Observed**: `comms reply` validates `--to-event-id` against the store (a wrong id fails loud:
  "directed message not found"), but `append` writes whatever `--in-response-to` string it is given
  — the F-77 threading edge machine readers rely on (e.g. PDR-064 Moment-2 acknowledgements) can be
  silently dangling.
- **Expected**: symmetric validation — append resolves the antecedent id against the comms dir and
  refuses (with the near-miss prefix if one matches) when it does not exist.
- **Candidate cure**: a resolve-or-refuse check in the append path mirroring reply's lookup; accept
  a full id only (prefix expansion could mis-thread). One unit + one CLI integration test per the
  comms-concept-gate test shapes.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-commands.ts` (append options
  resolution).
- **Second instance + widened surface (2026-07-30, MCP-393 closing build)**: `comms direct
  --in-response-to` (added that day) inherits the same non-validation, and the directed ack is now a
  rule-recommended path for routine acknowledgements — so the fabricated-id class rides a busier
  road. Same-day worked instance of the class on the append side: a codex seat threaded an
  acknowledgement (event `922bbbfa`) to a wrong id remembered from watcher output (which renders no
  ids) and shipped a correction event (`ffd7c635`). Design question any cure must answer before landing: ADR-199 rotation moves
  archived events out of `comms/`, so a VALID antecedent can be unresolvable at write time — the
  guard needs an archived-antecedent stance (refuse, warn, or resolve-through-archive), which is
  plausibly why this friction has stayed open.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions); captured at session closeout.

### F-122 — `claims close` fails ENOENT rather than creating the untracked closed-claims archive container

- **Source**: doctrine-PR session 2026-07-06 (Zodiac herds Spectrum) + recurrence same day
  (Hyena spins Lamplight — "ENOENT recurrence confirmed").
- **Surface**: `pnpm agent-tools:collaboration-state -- claims close --closed <path>`.
- **Observed**: `closed-claims.archive.json` is untracked-tier and absent on a fresh disk
  (post the untrack of `.agent/state/`); `claims close` fails ENOENT instead of creating the
  container, so a fresh checkout cannot close a claim without knowing the empty-container
  shape by hand (`{"schema_version": "1.3.0", "claims": []}`).
- **Expected / candidate cure**: `claims close` auto-creates the empty container ONLY when
  `--closed` resolves to the canonical/default path; for any non-canonical explicit path it
  fails with the empty-container shape printed in the error (or requires an explicit
  `--create` flag), and creates the file only — never `mkdir -p` arbitrary parents. Blind
  auto-create would make a typo'd path fork the untracked closed-claims history silently
  (the archive is the canonical historical record, unlike F-120's derived build output).
- **Target surface**: `agent-tools/src/collaboration-state/` claims-close path.
- **Status**: open — recurrence-confirmed (two sessions, same day).
- **Owner direction status**: standing (record-all-frictions).

### F-123 — `claims open` can crash AFTER writing the claim (exit 1, claim landed)

- **Source**: PR-295 merge session closeout 2026-07-06 (Hyena spins Lamplight, loss-scan yield).
- **Surface**: `pnpm agent-tools:collaboration-state -- claims open`.
- **Observed**: exit 1 with a Node uncaught-exception footer AFTER the JSON output, while the
  claim had landed in the registry — an agent reading the exit code and retrying mints a
  duplicate claim. Corollary (same yield): a write-path command is never a probe — a
  diagnostic claims-open "probe" wrote a junk claim that then needed closing.
- **Expected / candidate cure**: fix the post-write crash; until then, doctrine is read the
  registry, never the exit code, before retrying any claims write.
- **Target surface**: `agent-tools/src/collaboration-state/` claims-open path.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-124 — a repo-wide gate that rebuilds `agent-tools/dist` task-reclaims persistent Monitors; inner restart loops cannot recover a whole-task reclaim

- **Source**: curriculum-hub sessions 2026-07-01 (Deneb + Typhoon — a ~2h fleet blind gap,
  owner-caught); cure directions routed to the tooling lane on comms `31a99250`.
- **Surface**: `Monitor(persistent)` tasks shelling out to `pnpm agent-tools:*` during any
  gate that rebuilds `agent-tools/dist` (owner commit, `pnpm check`).
- **Observed**: the rebuild can reclaim the whole Monitor task; an inner `while true` loop
  only recovers an inner-command exit (dist transiently absent), not a task-level reclaim —
  the watcher/heartbeat is dead until manual re-arm, and in-window silence reads as
  retirement.
- **Candidate cures** (from the routed comms event): decouple monitors from a live
  `agent-tools/dist` during rebuilds (pre-resolved binary / copy); OR a task-level supervisor
  re-arming the whole task; OR don't rebuild dist under live monitors. Interim protocol
  (ratified in-window): after any repo-wide gate, re-arm watcher + heartbeat + post a
  catch-up sweep; treat in-window silence as reclaim, not retirement.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-125 — cwd drift breaks root pnpm scripts and whole-estate gate runs; the cure is location-independent root-level gate scripts

- **Source**: recurrence ledger — 7 instances in one session (Peregrine, 2026-07-02) even
  under an adopted vigilance cure; ×4 (Galago), ×3 (Hyena stirs Lamplight), plus the
  Monitor-loop variant (heartbeat restarted from a workspace cwd fails root scripts —
  false-liveness risk).
- **Observed**: `cd demos/…` in one command silently breaks the next repo-root `pnpm
  agent-tools:*` call ("command not found"), and a "full gate" run from the wrong cwd reads
  alien whole-estate failures as lane failures. Vigilance ("always prefix cd") demonstrably
  leaks under load — PDR-089 class.
- **Candidate cure**: root-level location-independent gate scripts (e.g. `pnpm demo:gates`)
  that own their own `cd`; Monitor loops carry an explicit `cd` to the repo root inside the
  loop — in any committed template resolve it via `git rev-parse --show-toplevel`, never a
  literal path (`no-machine-local-paths`).
- **Status**: open — structural cure not built; three independent data points recorded.
  Further recurrences: 2026-07-06 (Zenith, ~10 min after re-registering the friction);
  2026-07-08 (Pelican closeout: `ERR_PNPM_RECURSIVE_EXEC "command not found"` on a root
  script from a workspace cwd — a confusing error for a cwd problem). Recurrence under
  full awareness keeps proving the cure must be structural.
- **Owner direction status**: standing (record-all-frictions).

### F-126 — semantic-merge losslessness proof is hand-rolled every time; wants a verifier command

- **Source**: PR-304 shepherding 2026-07-06 (Cricket lifts Echo — owner asked that ad-hoc
  scripts be noted for graduation into agent-tools); used 3× in that merge and again at the
  PR-295 resolver-fleet merge.
- **Observed**: the skill-mandated losslessness proof (preserve clean sides via
  `git show :1:/:2:/:3:`, then `comm -23` heading sets and identity-row key sets against the
  merged file — an empty miss-set IS the proof) is exactly where a silent drop could hide
  when done by hand; `comm` needs sorted inputs (newest-first lists silently cut the newest
  rows).
- **Expected**: the skill's mandated losslessness proof runs as one command per merged file.
- **Candidate cure**: `agent-tools memory-merge verify --base --mine --theirs --merged`
  emitting per-merge_class miss-sets, so the mandated proof step is one command. A scaffold
  for `index-narrative-tables` (extract-conflict-region / splice-resolved-block, then run the
  verifier) would remove the fiddly part while leaving the semantic judgment hand-authored.
- **Target surface**: `agent-tools` CLI (new `memory-merge` command family).
- **Status**: open — tooling candidate.
- **Owner direction status**: standing (capture-practice-tool-feedback).

### F-127 — PR review-thread state needs GraphQL every time; wants `agent-tools pr review-threads <n>`

- **Source**: PR-304 shepherding 2026-07-06 (Cricket lifts Echo; scratch `parse_threads.py`).
- **Observed**: every PR shepherd under `pr-comments-resolve-and-recheck` needs the
  resolved/unresolved worklist, which only GraphQL `reviewThreads` exposes (REST does not
  carry resolved state); each session re-rolls the same query + parser.
- **Expected**: the resolved/unresolved review-thread worklist for any PR is one command.
- **Candidate cure**: `agent-tools pr review-threads <n>` emitting the worklist
  (thread id, path, resolved state, author, first line), consumed by the pr-lifecycle skill.
- **Target surface**: `agent-tools` CLI (new `pr` command family).
- **Status**: open — tooling candidate.
- **Owner direction status**: standing (capture-practice-tool-feedback).

### F-128 — the lint config estate is not self-linted (root-level config files sit outside every workspace lint run)

- **Source**: Sonar Phase 5B session 2026-07-06 (Katydid seeks Moonbeam): the two S7772
  survivors were the root `eslint.config.ts` itself (bare `path`/`url` imports); root `lint`
  is `turbo run lint` (per-workspace) + shell lint, so root-level TS config files are outside
  every lint boundary.
- **Expected**: root-level config files (`eslint.config.ts` and siblings) are covered by a
  lint gate like any other TypeScript in the estate.
- **Candidate cure**: a root lint leg (or a root pseudo-workspace lint entry) that lints the
  root config estate; wire into `pnpm check`.
- **Target surface**: root `package.json` scripts + the lint gate topology.
- **Status**: open. Diagnosis also recorded at
  `docs/engineering/quality-tooling-mcp-coupling.md` §ESLint↔Sonar divergence.
- **Owner direction status**: standing (record-all-frictions).

### F-129 — comms concept gate: two next-cycle residuals from the founding review

- **Source**: hygiene-Implementer closeout 2026-07-02 (Thyme guards Dewfall), conserving the
  founding reviewer ruling's next-cycle set; the fail-closed-on-partial-policy half was
  hardened 2026-07-06 (ADR-210 §Decision item 5) — these two remain.
- **Observed / expected**: (1) a gate refusal on an unattended cron heartbeat presents as a
  dead agent — refusals need routing to a visible surface or documenting in the heartbeat
  lane; (2) small test pins owed: tag-exactness ("failure-mode-analysis" still gates), the
  `as const` tuple for the concept list, and calling `scanLinesForRegex` directly instead of
  the empty-prior trick.
- **Target surface**: `agent-tools/src/collaboration-state/comms-concept-gate.ts` + its tests.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-130 — no mechanical merge-ready check exists; "checks green" gets declared as "merge-ready" despite the loaded rule

- **Source**: Wildfire herds Sulphur session closeout 2026-07-06; worked instance: PR #315
  declared "fully green — ready for your merge" from the CI checks table alone while a
  High-Severity Bugbot review thread sat UNRESOLVED — the owner caught it, not the author.
  The `pr-comments-resolve-and-recheck` rule (always-loaded) states green-checks-insufficient
  plainly and lost to completion fluency anyway; recurrence class also seen on the #310 arc
  (Bugbot merge-ready-definition miss).
- **Surface**: any agent declaring PR readiness; `gh pr checks` output read as merge-readiness.
- **Observed**: doctrine exists (rule + pr-lifecycle skill) but nothing FIRES mechanically at
  the declaration instant; the failure is passive-guidance-loses-to-artefact-gravity.
- **Expected**: a recomputable check per validators-must-recompute: merge-ready = required
  checks green AND GraphQL reviewThreads unresolved == 0 AND no pending bot reviews AND Sonar
  QG passed, evaluated at the declaration instant.
- **Candidate cure**: `pnpm agent-tools:pr-merge-ready <number>` (gh + GraphQL; exits non-zero
  with the named blockers); the rule's Binding-moment clause (added 2026-07-06) then requires
  citing its green output in any merge-ready declaration. One unit + one CLI integration test.
- **Target surface**: `agent-tools/src/` (new small module beside the collaboration-state CLI).
- **Status**: open.
- **Owner direction status**: emerged from an owner correction ("you have a real mental block
  around conversation thread resolution being a merge blocker"); rule clause landed same day.

### F-131 — a harness-timeout kill of `git commit` orphans the pre-commit hook chain as a whole-tree lint fleet

- **Source**: Wildfire herds Sulphur 2026-07-06; worked instances: two consecutive `git commit`
  invocations killed at the Bash tool's timeout (2m, then 10m under load) left their husky
  pre-commit chains (turbo → per-workspace eslint) running detached; the orphans stacked into
  a load-average-94 host with 0.5% CPU idle, starving the very chains that followed, and one
  kill left deleted-but-not-regenerated generated SDK files in the worktree (repaired by
  forward `git show HEAD:<p> > <p>` writes, never `git restore`).
- **Surface**: `git commit` via the Bash tool in any session; husky pre-commit → pnpm → turbo
  process tree.
- **Observed**: SIGTERM at the timeout kills the shell but not the detached descendants; the
  fleet is invisible to the session that spawned it and unattributable to peers reading `ps`.
- **Expected**: a commit invocation that either survives (background, no timeout kill) or dies
  atomically with its whole process tree.
- **Candidate cure**: (a) session craft, immediate: run `git commit` as a background task
  (no timeout kill) — worked same session; (b) structural: the commit-skill/queue workflow
  wraps the hook chain in a process-group kill guard (`setsid` + trap, or the F-101
  supervisor-pid pattern the comms watcher already uses) so an interrupted commit reaps its
  tree; (c) the load-check-before-heavy-chain step from the cross-estate one-heavy-chain
  agreement becomes a commit-skill preflight.
- **Target surface**: `.agent/skills/change-custody/commit/SKILL-CANONICAL.md` + the commit-queue workflow's
  spawn path (`runInheritedProcess`).
- **Status**: open.
- **Owner direction status**: captured at session closeout under record-all-frictions.

### F-132 — `commit-queue guard` rejects the worktree-scoped `git:index/head@<worktree>` claim spelling

- **Source**: R0a tranche-1 landing 2026-07-06 (Stoat rides Gloaming, 432a41), formally
  registered 2026-07-07 (Leopard spins Moonrise, b07d1d) per execution-record §5.7; the
  mechanism was first conserved on abandoned commit-queue intent `258714ba`/`e38f8da0` notes.
- **Observed**: a PDR-117 worktree seat opens its commit-window claim as
  `git:index/head@<worktree-name>` (the spelling the commit skill's merge-commit section
  itself prescribes for worktree seats); `commit-queue guard` matches only the bare
  `index/head` pattern and rejects the worktree-scoped spelling, so the queue ceremony
  refuses a correctly-claimed worktree commit window.
- **Expected**: the guard recognises worktree-scoped commit-window claims as valid for a
  bundle staged in that same worktree.
- **Candidate cure**: teach the guard the `index/head@<worktree>` pattern family and match
  claim scope to the invoking tree (same-tree claims gate; other-tree claims do not).
- **Target surface**: `agent-tools/src/collaboration-state` claims/guard matching + the
  commit-queue guard.
- **Status**: open. Worked around via the skill's sanctioned worktree shape (plain
  `git commit -F`, pathspec-staged, first-hand staged-set verification, background task).
  Recurred 2026-09-06 at two seats (Finch binds Sundog 47f9d2, 13:5xZ; Juno seeks Apogee
  a693fb, 14:0xZ): the bare `index/head` opened from the worktree is the working shape and
  the queue ceremony then runs end to end; the commit skill's merge-commit section still
  prescribes the rejected spelling (skills-lane true-up named at the consolidation).
- **Owner direction status**: standing (record-all-frictions).

### F-133 — the `commit-queue commit` workflow verifies staged state against the PRIMARY checkout, so worktree seats structurally cannot ride it

- **Source**: R0a tranche-1 landing 2026-07-06 (Stoat rides Gloaming, 432a41), formally
  registered 2026-07-07 (Leopard spins Moonrise, b07d1d) per execution-record §5.7;
  mechanism conserved from abandoned intent `e38f8da0`'s notes before queue hygiene.
- **Observed**: the workflow's verify-staged step reads `git diff --cached` against the
  primary checkout's index, so a PDR-117 worktree seat's staged bundle reads as all-missing
  and the workflow refuses — a structural repo-topology mismatch, NOT a recurrence of the
  F-112 stdio class (the bundle landed cleanly via plain `git commit` in the worktree with
  full hooks green, e.g. `23fd4d907`).
- **Expected**: the queue workflow resolves git state against the tree the intent's seat
  operates in, so worktree seats can ride the same ceremony as primary-checkout seats.
- **Candidate cure**: resolve the git cwd from the claim's worktree scope (F-132's cure
  supplies the scope) or from an explicit `--worktree` intent field; verify-staged and the
  inner commit then run against that tree.
- **Target surface**: `agent-tools/src/commit-queue/commit-workflow.ts` (verify-staged + spawned git cwd).
- **Status**: open. Same sanctioned workaround as F-132. **Recurrence 2026-07-08**
  (Salamander weaves Warmth, 4960fe, sack-plan-refinement worktree on feat/slack-apps):
  identical mechanism — enqueue/record-staged anchored to the primary registry correctly,
  verify-staged read the primary's empty index, intent `34b176e4` self-abandoned
  ("missing: all 9"); landed via the sanctioned plain pathspec commit (`4e684f193`, full
  hooks green). Second independent seat hitting it strengthens the cure's priority.
- **Owner direction status**: standing (record-all-frictions).

### F-134 — root `pnpm build` does not build `@oaknational/result` (turbo graph gap)

- **Source**: Pelican calls Spray closeout 2026-07-08, discovered while root-causing the
  broken-by-construction `pnpm check` (the `clean` → `repo-validators:check` ordering
  defect, fixed the same day by moving validators after the turbo build leg).
- **Observed**: after `pnpm clean`, a root `pnpm build` leaves `@oaknational/result`'s
  `dist/` absent — tsx-invoked consumers importing `@oaknational/result/dist` die with
  `ERR_MODULE_NOT_FOUND` until something else builds the package. CI masks it (its
  pipeline builds explicitly), so the gap only bites local whole-chain runs.
- **Expected**: root `pnpm build` produces a complete built estate — every workspace any
  gate leg imports at runtime.
- **Candidate cure**: add the missing turbo graph edge (or include the package in the
  root build scope); a regression probe is a post-clean root build followed by
  `test -d packages/libs/result/dist`.
- **Target surface**: `turbo.json` / root build task scope.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-135 — `comms inbox` rejects `--since`; the watcher rule's mandated gap sweep has no compliant tool shape (OWNER PRIORITY)

- **Source**: owner directive 2026-07-08 (comms event d84ebf3a; relayed to another Practice repo
  the same hour — the priority covers BOTH estates).
- **Observed**: the comms-all-channels-watcher rule mandates a post-arm foreground sweep
  "covering the window from BEFORE session open" via an inbox-shaped read, but
  `comms inbox` rejects `--since` (exit 2). The compliant fallbacks are a full-history
  replay or a hand-rolled jq time-filter — the exact hand-rolled-filter class the rule
  itself warns against.
- **Expected**: `pnpm agent-tools:collaboration-state -- comms inbox --since <iso>` lists
  every event (all channels, self-excluded) since the timestamp.
- **Candidate cure**: add `--since` to the inbox command; the owning lane is the
  CLI-ergonomics plan (`agent-tools-cli-ergonomics.plan.md`) — this friction is that
  plan's highest-priority item by owner direction.
- **Target surface**: `agent-tools/src/collaboration-state/` (inbox command).
- **Status**: open — OWNER PRIORITY. Second instance 2026-09-03 (Buzzard lifts
  Eyrie, 326bcb, relayed at a boundary): the post-arm gap sweep had to read the
  whole inbox or rely on the seen-file cursor; the ask now includes
  `comms list --since` parity (folded here from a duplicate entry at the
  2026-09-06 consolidation).
- **Owner direction status**: owner-directed 2026-07-08.

### F-136 — practice-core CONTENT has no portability scanner (`portability:check` covers adapters only)

- **Source**: PDR-101 quorum over the 2026-07-08 consolidation batch (two seats
  independently): a new PDR shipped with host-adapter paths and host-local context, and
  no mechanical gate could catch it — `portability:check` validates skills/rules adapter
  parity, never Core file content. Existing PDRs carry the same leakage (precedent
  compounding, unguarded).
- **Observed**: `practice-core-portability` is a governance claim with no scanner
  (`governance-claim-needs-a-scanner` class): host paths (`.agent/...`), plan filenames,
  and seat names inside `practice-core/**` dangle in any adopting repo and nothing fires.
- **Expected**: a repo-validator scans `practice-core/**` for host-path/host-context
  fingerprints (path prefixes, plan-filename shapes) with a per-file allow for the
  bridge-index surfaces that are host-facing by design.
- **Candidate cure**: `validate-core-portability` in the repo-validators estate; per
  PDR-126 it lands at error with the existing leakage fixed or explicitly dispositioned
  in the same landing.
- **Target surface**: `agent-tools/src/validators/` (new validator).
- **Status**: open — tooling candidate.
- **Owner direction status**: standing (record-all-frictions).

### F-137 — staged RENAMES cannot ride the commit-queue workflow (name-only verify vs both-sides pathspec)

- **Source**: the 2026-07-08 dedicated-consolidation landing (Corsair guards Channel,
  ecdd12); two `git mv` thread-record retirements in the bundle.
- **Observed**: two structural mismatches compose. (1) `verify-staged` compares the intent
  list against `git diff --cached --name-only`, which reports a rename as the NEW path
  only — an intent listing both sides reads "missing: <old>", an intent listing the new
  side only passes verify but then (2) the workflow's inner pathspec-scoped `git commit`
  builds a temporary index in which the old path's deletion (absent from the pathspec) is
  not included, so the pre-commit hook's `git ls-files` still lists the old path and the
  machine-local-paths validator dies ENOENT opening it. Same repo-topology class as
  F-132/F-133, different axis (rename semantics, not worktree scope).
- **Expected**: the workflow accepts a bundle containing staged renames — verify-staged
  understands rename records (old→new as one entry) and the inner commit's pathspec
  carries both sides.
- **Candidate cure**: read the staged set via `git diff --cached --name-status -M` and
  normalise `R` records to (old,new) pairs in both verify-staged and the spawned commit
  argv.
- **Target surface**: `agent-tools/src/commit-queue/commit-workflow.ts`.
- **Status**: open. Sanctioned workaround (per the F-132/F-133 precedent in the commit
  skill): plain `git commit -F <msg> -- <paths incl. both rename sides>` with first-hand
  staged-set verification, full hooks.
- **Owner direction status**: standing (record-all-frictions).

### F-138 — commit-queue reuses the coordination-home root for worktree git operations

- **Source**: napkin 2026-07-13 "Sloop holds Lagoon (5fbef7), part 2" (full trace); intent
  `dc13fba5` abandonment notes; claim closure `bf3fe8e2`; commit body `SHA:e888ccb01`
- **Surface**: `agent-tools commit-queue` (record-staged / verify-staged / commit) and
  `collaboration-state claims open` relative-path handling, invoked from a git worktree
- **Observed**: from a worktree, `claims open` ENOENTs on the relative `--active` path
  (registry absent — untracked tier, ADR-199); `commit-queue` enqueue/show reach the
  PRIMARY registry, but `record-staged` fingerprinted an EMPTY staged set
  (`staged_name_status: ""`) while the worktree index held the file, so the commit
  workflow failed verify-staged-before ("missing: …napkin.md") and auto-abandoned the
  intent. There is no split between two schemes: one root (the coordination home) is
  supplied for both, and it is wrong for git operations whenever the invoking tree is a
  worktree.
  Adjacent capture: piping the workflow through `| tail` masked the non-zero exit
  (background-task false-green).
- **Expected**: one resolution scheme for both surfaces — operate fully against the
  invoking worktree's index (registry still at the coordination home), or refuse loudly at
  enqueue time when cwd is a worktree.
- **Candidate cure**: split the two roots at the CLI boundary — `runCommitQueueTopic`
  collapses both concerns into `repoRoot: resolveCoordinationHome(input.cwd)`
  (`agent-tools/src/bin/agent-tools-cli-topics.ts:34`), and the staged reads / workflow git
  calls are already pinned to that root (`commit-queue/git.ts` `runGit` uses
  `cwd: repoRoot`), so the registry root must stay the coordination home while a separate
  git-worktree root carries the invoking cwd. Fixing inside `runCommitWorkflow` alone
  cannot recover the worktree. Until cured, add a worktree-detection guard that errors
  with the plain-path instruction. (Mechanism VERIFIED against source at the PR 355
  review round, 2026-07-13: single-root reuse, not a resolution split.)
- **Target surface**: agent-tools CLI (`commit-queue` workflow deps); compose with the
  `coordination-home-cli-path-defaulting` plan (F-41 family) rather than a parallel fix
- **Status**: fixed-2026-07-14 at `SHA:8c6b1d157` (branch
  `fix/f138-commit-queue-two-root-split`) — the two-root split landed as the candidate cure
  named below prescribed. Mechanism: `runCommitQueueTopic` collapsed the registry root and
  the git root into one `repoRoot`. Cure: `CommitQueueCliInput` now carries BOTH roots —
  `repoRoot` (coordination home, registry only) plus a required lazy `resolveGitRoot`
  thunk (`agent-tools/src/commit-queue/git-root.ts`, `git rev-parse --show-toplevel` from
  the invoking cwd) consumed by every staged read, verification, the advisory
  orchestrator, and the inner `git commit`; when no git root is derivable the CLI refuses
  loudly — no fallback to the coordination home, because the fallback IS this defect. The
  primary checkout is the degenerate case (both roots coincide; prior behaviour
  preserved). Evidence: RED-first regression suite
  (`agent-tools/smoke-tests/commit-queue-worktree.smoke.ts` — real scratch primary +
  linked worktree; pre-fix it reproduced `staged_name_status: ""`, the
  "missing: …" auto-abandon, and the guard case's silent exit 0), then GREEN; and the fix
  commit itself was landed via the repaired ceremony FROM the
  `f138-two-root-split` linked worktree against the shared primary registry (intent
  `8cd528f0`, claim `12fdfcee`). The `claims open`/comms relative-path face of this entry
  (and the F-41 composition edge) remains open — the cure here is commit-queue-scoped.
- **Owner direction status**: standing (friction capture is the register's standing owner
  direction, lines 16-20; only the unusually detailed trace depth was a session-scoped ask,
  2026-07-13)
- **Corroboration (2026-07-13T17:42Z) + the missing composition edge**: an independent
  seat (Phosphor holds Tallow, codex 019f5c, comms event at the same timestamp) hit the same
  empty-index failure within hours and proposed a `PRACTICE_COORDINATION_HOME` binding.
  Source-verified: the binding is structurally INERT for commit-queue today — the env var
  is injected at the composition edge by design (ADR-078;
  `agent-tools/src/collaboration-state/coordination-home.ts` never reads `process.env`) and `runCommitQueueTopic` calls `resolveCoordinationHome(input.cwd)`
  WITHOUT passing the declared home (`agent-tools/src/bin/agent-tools-cli-topics.ts:34`). That missing wire is
  a SEPARATE composition gap, not the cure: wiring it would still yield the single
  `repoRoot` consumed by both the registry (`agent-tools/src/commit-queue/cli.ts:41`) and
  the staged git reads (`cli.ts:140,174`) — the cure remains the two-root split named in
  the candidate cure above. `--registry` IS accepted on every subcommand including
  `enqueue`/`commit` (`agent-tools/src/commit-queue/options.ts`), but it pins only the registry — the git
  reads still follow the unwired root — so neither surface alone re-roots a worktree
  invocation. The plain-commit interim path above stands.

### F-139 — commit-queue guard rejects the `index/head@<worktree>` claim pattern

- **Source**: the F-138 repair lane's live ceremony, 2026-07-14 (intent `d2ed19ef`
  abandoned; claim `180670a3` closed with the failure reason)
- **Surface**: `agent-tools commit-queue guard` claim matching
  (`agent-tools/src/commit-queue/guard.ts` — the matcher requires a `git` area pattern
  exactly equal to `index/head`)
- **Observed**: the commit skill's merge-commit section (SKILL-CANONICAL §Merge commits)
  prescribes per-working-tree commit-window claims as `git:index/head@<worktree-name>`
  for worktree seats, but `guard` rejects an intent whose claim carries the suffixed
  pattern: "is not an active git:index/head claim". The worktree seat must open a bare
  `index/head` claim to pass guard, collapsing the per-tree claim scoping the skill
  doctrine names.
- **Expected**: guard recognises `index/head@<worktree>` patterns as git commit-window
  claims (per-tree scoping preserved), or the skill doctrine and the guard matcher are
  reconciled to one spelling.
- **Candidate cure**: extend the guard matcher to accept `index/head` with an optional
  `@<worktree>` suffix; add the same recognition anywhere else the composed label is
  parsed.
- **Target surface**: `agent-tools/src/commit-queue/guard.ts` + commit skill canonical.
- **Status**: open. Workaround: open the commit-window claim with the bare `index/head`
  pattern and name the worktree in the claim's `intent` text.
- **Owner direction status**: standing (record-all-frictions).

### F-140 — watcher and inbox share a cursor, conflating delivery with acknowledgement

- **Source**: Phosphor holds Tallow closeout event `d8a305ec` and the durable ARC
  record in
  `.agent/collaboration/rapid-comms/2026-07-14-vision-strategy-planning-estate-phosphor-holds-tallow-and-phosphor-weaves-embers.md`;
  mechanism verified against `cli-comms-watch.ts`, `cli-comms-inbox.ts`, and
  `cli-io-production.ts` on 2026-07-14.
- **Surface**: `pnpm agent-tools:collaboration-state -- comms watch` and
  `comms inbox` when invoked with the same `--seen-file`.
- **Observed**: the watcher emits an event and then appends its id to `seenFile`; a later
  foreground inbox reads that same file and reports `no new comms events`, even when the
  agent has not personally inspected or interpreted the event. Transport delivery is
  therefore presented as if it proved cognitive acknowledgement.
- **Expected**: passive delivery/liveness, foreground delivery, and deliberate
  acknowledgement after inspection remain independently observable; any one may advance
  without erasing the others' unread or unacknowledged sets.
- **Interim guidance**: give foreground delivery checks an independent seen file, or run
  a direct time-window/corpus sweep, then record acknowledgement separately after
  inspection. Do not interpret `no new comms events` on either auto-advanced cursor as
  proof of personal review.
- **Candidate cure**: separate transport delivery, foreground delivery, and explicit
  acknowledgement at the CLI boundary. `watch` advances only transport state; `inbox`
  advances only foreground-delivery state; a distinct acknowledgement action advances
  cognition state only after the caller confirms inspection. F-135's `--since` sweep
  selects the foreground review set but does not itself acknowledge it; the caller applies
  the explicit acknowledgement action after reviewing that set. Derive and document all
  canonical state paths from the agent identity so callers do not hand-roll cursor names.
- **Target surface**: `agent-tools/src/collaboration-state/cli-comms-watch.ts`,
  `agent-tools/src/collaboration-state/cli-comms-inbox.ts`, cursor-path helpers,
  and the watcher rule invocation.
- **Status**: open — first observed instance; compose the cure with F-135.
- **Owner direction status**: session-scoped Director route under the standing
  record-all-frictions direction.

### F-141 — refound-freeze executed a full freeze on an attempted `--help` interface probe

- **Evidence**: comms failure-mode event 2026-07-14 (Cedar rides Undergrowth, 270379); napkin
  entry "2026-07-14 — Cedar rides Undergrowth"; first-hand mechanism trace of
  `parseFreezeArgs` + `core/cli-arg-parser.ts` `scanArgs`.
- **Surface**: `pnpm --filter @oaknational/agent-tools refound-freeze -- --help` (pnpm forwards
  the `--` literally), and any entry sharing the rule-plus-out parser.
- **Observed**: `scanArgs` treats `--` as a stop-terminator and silently swallows every
  following token; the freeze parser registered no `--help` flag; the probe therefore ran the
  FULL S0 conservation event (679 files copied into the invoking checkout — an isolated
  worktree, so no shared state was harmed) instead of printing help.
- **Expected**: a state-writing tool refuses tokens it does not understand and offers a
  run-nothing interface-description path; probing an interface must never execute the action.
- **Cure (landed with this entry)**: `refound-freeze-args.ts` — the parser refuses any argv
  containing `--` ("takes no positional arguments"), registers `--help`/`-h`, and both
  rule-plus-out entries (`refound-freeze`, `refound-merge-recheck`) short-circuit on the help
  verdict before any preparation or write; unit-contract suite (help, terminator, and value-guard cases); live probes green in both
  directions (the original footgun invocation now exits 1; `--help` prints usage and writes
  nothing).
- **Residual class (recorded follow-up — the deferral's condition)**: the ten remaining
  refounding entries (batch-status, claim-census, default-ledger, inventory,
  plant-challenge-canary, plant-orphan, residue, sweep, tile, verify-freeze) register no
  `--help` and share `scanArgs`' stop-at-`--` swallow — `-- --help` still executes a default
  run on each today (report/proof writers; rerunnable, low-mass). The structural cure lives in
  the SHARED scanner (`core/cli-arg-parser.ts`): spec-driven `--`/positional refusal
  (default-refuse for tools with no positionals) + help registration across the entries, and a
  closed-shape help verdict (`{kind:'help'} | {kind:'run'; …}`) so an entry that forgets the
  short-circuit cannot compile — per consolidate-at-second-consumer, the estate pass is the
  consolidation moment; this commit's per-tool pre-check is deliberately the first consumer.
  The swallow class also reaches non-refounding `scanArgs` consumers (context-cost,
  session-metadata, plan-state) — audit their help coverage in the same pass. Further recorded
  follow-ups from the 2026-07-14 gateway review of the G3.3 out-subtraction cycle: (1) the
  out∩sweep overlap — `out`-class subtraction applies to the `in` enumeration only; an `out`
  class overlapping a sweep glob is still silently inert (no ratified instance today) — either
  extend subtraction to the sweep enumeration test-first or refuse out/sweep overlaps at rule
  parse; (2) the unreachable empty-set check in the merge-recheck helpers (pre-existing dead
  code) — delete it.
- **Status**: cure landed for the conservation-event pair; class sweep open.
- **Owner direction status**: Director-ruled in-scope for the r1 seat (directed event
  2026-07-14 ~09:43Z), sequenced after the G2/G3 sitting packet.

### F-142 — a passive comms watcher's seen-cursor is not a cognition cursor

- **Evidence**: napkin entry 2026-07-14 "Phosphor holds Tallow (019f5c): visibility-estate
  closeout and recursive loss scan" (candidate: transport cursor is not a cognition cursor);
  comms directed event `7d0cf7bd-6300-4464-b5a0-770ee54ce4b6` (Quasar mends Umbra, Director,
  naming this "a real find" and committing to route it here).
- **Surface**: the all-channels comms watcher's seen-file cursor
  (`comms-all-channels-watcher.md`), shared by both the persistent background watcher AND any
  later foreground `comms inbox`-shaped personal check.
- **Observed**: the persistent watcher consumed a Director-addressed directed event and
  advanced the shared seen cursor. A later foreground inbox read, performed by the same
  agent to personally inspect and interpret messages, found "no new comms events" against
  that already-advanced cursor — even though the agent itself had never read or interpreted
  the event's content. A passive transport process can prove delivery/liveness (the event was
  received, the watcher is alive); it cannot prove cognitive acknowledgement (a human or agent
  actually read and understood it). The two are currently the same cursor, so proving one
  silently reads as proving the other.
- **Expected**: a required personal message-check (the two-minute self-check cadence, or any
  "did you see X" verification) should be answerable from a cursor that only advances on
  actual cognitive inspection, independent of what the background transport has already
  consumed.
- **Candidate cure**: separate the transport cursor (what the background watcher has drained)
  from a cognition cursor (what the agent has personally read and interpreted) — either a
  second, agent-owned seen-file advanced only by an explicit personal-read action, or a
  direct time-window/corpus sweep that does not consult the transport cursor at all.
- **Status**: open — single confirmed instance; not yet cured or estate-scoped.
- **Owner direction status**: standing (record-all-frictions); Director committed to routing
  this entry in the same directed event.

### F-143 — `commit-queue -- commit` races a concurrent peer's file six-for-six; direct `git commit` passed clean twice, immediately

- **Evidence**: napkin entry 2026-07-14 "Dolphin weaves Reef (ffedcf): full session handoff,
  loss-scan, and recursive metaloss" (first-order loss scan); six consecutive terminal failures
  observed first-hand in one sitting, each with identical stack traces, interleaved with two
  clean direct-invocation passes.
- **Surface**: `agent-tools commit-queue -- commit` (the composite verify-staged →
  advisory-orchestrator → phase → verify-staged-again → `git commit` workflow) vs. a plain
  `bash .husky/pre-commit` or `git commit` invocation of the identical hook chain.
- **Observed**: staging and committing a 32-file bundle (a dedicated-consolidation closeout) on
  a shared primary checkout while a second, unidentified live session was actively renaming/
  recreating one tracked file
  (`.agent/reports/oak-reusable-curriculum-architecture/drafts/oak-reusable-curriculum-architecture-cross-estate-reflection.md`).
  Six consecutive `commit-queue -- commit` attempts all crashed at the identical point: the
  pre-commit hook's `validate-no-machine-local-paths` step ran `git ls-files -z`, got back a
  path that was at that instant absent from disk, and `readFileSync` threw (the validator's
  designed fail-loud behaviour on a tracked-but-unreadable file — not itself the defect).
  Standalone re-runs of the same validator, seconds before and after each failure, consistently
  passed clean. Running `bash .husky/pre-commit` directly (bypassing the commit-queue tool)
  passed the FULL hook chain, twice, on the first try each time, including this exact
  validator step. A subsequent plain `git commit -F <msgfile>` (same staged tree, same hooks)
  also succeeded immediately.
- **Expected**: if the underlying hook chain is equally likely to hit a genuine external race at
  any given moment, direct and tool-mediated invocations should fail at roughly comparable rates
  — six-for-six via one path against two-for-two clean via the other, on the same tree, in the
  same few minutes, is a bigger asymmetry than "bad luck" comfortably explains.
- **Candidate cure**: **unconfirmed hypothesis, not yet source-verified** — the
  `commit-queue -- commit` workflow's composite chain (verify-staged, the advisory orchestrator's
  own fitness/vocab/message sub-checks, a phase transition, a second verify-staged, THEN the real
  `git commit` which re-runs the full hook chain a second time) plausibly takes meaningfully
  longer wall-clock time than a single direct hook invocation, widening whatever window a
  concurrently-active peer process needs to touch the vulnerable file. Reproduction recipe for
  the next investigator: stage a bundle, have a second process repeatedly rename/recreate one
  tracked file in a tight loop, run `commit-queue -- commit` several times back-to-back against
  one direct `git commit` under the same conditions, and compare failure rates plus wall-clock
  timing of each path to the point where `validate-no-machine-local-paths` executes.
- **Target surface**: `agent-tools/src/commit-queue/` workflow composition (the `commit` action
  specifically), or — if the timing hypothesis is falsified — the shared-checkout concurrency
  model itself (multiple live sessions on one working tree with no file-level staging isolation
  outside the advisory `git:index/head` claim).
- **Status**: open — mechanism unconfirmed, reproduction recipe recorded, workaround identified
  (a plain `git commit` on a pre-verified staged tree is a legitimate fallback when the
  commit-queue tool itself — not the underlying gates — is the thing failing repeatedly).
- **Owner direction status**: standing (record-all-frictions).

### F-144 — `commit-queue -- record-staged` dies with `spawnSync <system-git> ENOBUFS` on a large staged bundle

- **Source**: Zodiac turns Solstice (`019f65`), 2026-07-15 r1-S1 deterministic lane, first-hand.
- **Observed**: with a ~49 MB five-file staged bundle (996,181 inserted lines), `record-staged`
  crashed at `spawnSync <system-git> ENOBUFS` — the child-process output buffer overflowed on a
  git invocation whose stdout scales with staged content. Intent `31a1df9a` was marked abandoned
  with that evidence; the commit then landed through the documented explicit-pathspec fallback
  (message prevalidated, hooks enabled).
- **Expected**: the commit-queue tooling either streams (or raises `maxBuffer` on) git output it
  consumes, or degrades gracefully with a clear too-large-bundle message naming the fallback.
- **Candidate cure**: switch the affected `execFileSync` call (commit-queue `git.ts`
  `runGit`, which buffers `git diff --cached --full-index --binary` under a 32 MiB
  `maxBuffer` via `STAGED_PATCH_BUFFER_BYTES`) to a streaming spawn, or raise that explicit
  `maxBuffer` to the tool's declared bundle ceiling; add the ceiling to the tool's help
  text. (The observed error string can still name `spawnSync` — Node surfaces it from the
  underlying call — but the call site is `execFileSync`.)
- **Target surface**: `agent-tools` commit-queue `record-staged` implementation.
- **Status**: open — workaround proven (explicit-pathspec commit path).
- **Owner direction status**: standing (record-all-frictions).

### F-145 — the PreToolUse blocked-patterns hook has no per-instance owner-authorisation valve

- **Source**: Schooner guards Whirlpool (`82a9df`), 2026-07-15 residue disposition sweep, first-hand.
- **Observed**: the owner gave express per-instance permission for four proven-conserved
  `git stash drop` operations — the exact escape `never-use-git-to-remove-work.md` §"A Block Is
  a Question, Never a Detour" names ("proceed only on express per-instance instruction"). The
  hook still blocked every agent invocation: verified that `hook-policy` (policy.json, the guard
  runner, `check-blocked-patterns`) implements no authorisation mechanism at all. Every route
  around it is separately banned (substring evasion, sibling commands, temporary policy edits),
  so the rule's own express-permission path is mechanically unreachable for agents — the owner
  had to run the four commands personally via `!`.
- **Expected**: an owner's express per-instance instruction should have a mechanical meaning.
- **Candidate cure**: a designed one-shot authorisation valve — an owner-written authorisation
  file naming the exact command (and optionally a use-by time), consumed and invalidated by the
  guard on first match, logged to the comms stream. Preserves the stop-and-surface moment (the
  agent still stops and asks; the owner still explicitly authorises) while making the rule's
  documented escape real. Never a policy-pattern removal (gate-off-fix-gate-on is banned).
- **Target surface**: `agent-tools/src/hook-policy/` guard runner + `.agent/hooks/policy.json`
  schema; `never-use-git-to-remove-work.md` §Block-Is-a-Question gains the valve's usage note.
- **Status**: open.
- **Owner direction status**: standing (record-all-frictions).

### F-146 — `comms watch` has no heartbeat-exclusion flag, so awareness seats absorb the heartbeat firehose

- **Source**: Galago stirs Grotto (`60d988`), 2026-07-20 Director tenure, first-hand.
- **Observed**: a 3-implementer team at the PDR-078 ≤4-min cadence generates ~45 heartbeat
  events/hour; the all-channels watcher (correctly, per `comms-all-channels-watcher.md` —
  self-exclusion only, triage in reasoning) delivers every one as a wake to the Director
  seat, each costing a no-op turn against the tenure the seat exists to maximise. The
  director-handoff brief's standing lesson names reserve-seat heartbeat filtering
  ("the Lane-C `--exclude-tag heartbeat` work") as load-bearing economics, but the flag is
  absent from the `comms watch` CLI (verified 2026-07-20: only
  seen-file/poll/step-timeout/heartbeat/supervisor options exist), and hand-rolled
  suppression at the watcher boundary is rule-forbidden (and twice bitten: the 2026-06-10
  muting-filter and 2026-07-02 mute/leak instances).
- **Expected**: a sanctioned, tested exclusion surface for tag-classed traffic, composable
  with the F-75 `comms peer-liveness` poll as the retirement-detection consumer (absence
  detection, which event-watching structurally cannot do).
- **Candidate cure**: an `--exclude-tag <tag>` (repeatable) option on `comms watch`,
  excluding only ADR-183-namespaced tags at the emit stage, with corpus tests proving
  pass/leak counts; documented in the watcher rule as the sanctioned reserve/awareness-seat
  configuration alongside a mandatory peer-liveness poll.
- **Status**: CURED (2026-07-20, verified on the reconciled tree 2026-07-21): `--exclude-tag`
  is implemented and boundary-validated (`agent-tools/src/collaboration-state/cli-options.ts`)
  with the tested guarantees documented in `comms-all-channels-watcher.md` §Sanctioned tag
  exclusion, incl. the mandatory F-75 peer-liveness pairing.

### F-147 — the pre-commit knip leg reports success when knip CRASHES (not when it finds issues)

- **Source**: Director-delegate worktree agent (routed by Galago stirs Grotto `60d988`),
  2026-07-20, PR #419 cure commit, first-hand.
- **Observed**: in a fresh agent worktree, knip errored during pre-commit —
  `Error loading apps/oak-search-cli/vitest.smoke.config.ts (No "exports" main defined in
  apps/oak-search-cli/node_modules/@oaknational/env-resolution/package.json)` — yet the
  hook chain continued and reported "Pre-commit checks completed!", and the commit landed.
  A validator that CRASHES is being treated as a validator that PASSES. The proximate
  trigger is the known fresh-worktree unbuilt-package class (the exports map resolves to
  an unbuilt `dist/` — start-right §8), but the gate-integrity defect is independent of
  the trigger: any knip crash class would slip commits the same way.
- **Expected**: a gate leg distinguishes three outcomes — pass, findings (blocking), and
  crash (blocking, loudly) — per no-warning-toleration and never-disable-checks; a crash
  can never read as a pass.
- **Candidate cure**: make the pre-commit knip invocation propagate non-zero on load/crash
  errors (capture its exit code in-band, not the wrapper's), with a test that a
  deliberately-broken config fails the hook; audit sibling hook legs for the same
  crash-swallowing shape.
- **Status**: CURED (verified on the reconciled tree 2026-07-21): both hooks call
  `pnpm knip:gate` and fail closed (`.husky/pre-commit`, `.husky/pre-push`) — a knip
  crash now fails the hook rather than reading as a pass.

### F-150 — `pnpm install --ignore-scripts` in a fresh worktree silently disarms ALL git hooks

- **Source**: Forge rides Brimstone's unit-1 delegate (AIP-159 fix-forward worktree),
  2026-07-21T07:08Z broadcast, first-hand; detected and manually mitigated in-lane.
- **Observed**: `pnpm install --ignore-scripts` skips the husky `prepare` lifecycle
  script, so `.husky/_` is never materialised in the fresh worktree — and git then
  SILENTLY SKIPS EVERY HOOK: pre-commit and pre-push ran as no-ops (push exit 0,
  fully ungated). No warning at any layer; the gates simply do not exist in that
  working copy. (Ironic composition: `--ignore-scripts` is itself the cure Sonar
  recommends for CI installs — the security posture and the gate posture collide.)
- **Mitigation used**: the delegate installed the husky shims and re-ran the full
  pre-push suite manually to exit 0 over the already-pushed tree.
- **Expected**: gate absence fails loud. Candidate cures: (a) the fresh-worktree
  setup path (start-right §8, worktree-hygiene) gains a mandatory
  `[ -d .husky/_ ]` verification before any commit ("verify `.husky/_` exists
  before trusting any gate"); (b) a repo-validator that recomputes
  hook-materialisation (hooksPath resolves + `_` shims present) so a hookless
  working copy cannot read green; (c) CI remains the backstop but is not the
  cure — the contract is local-gates-bind.
- **Status**: open (mitigated in the originating lane only).

### F-148 — a suspended session's heartbeat Monitor keeps emitting: false liveness from an autonomous emitter

- **Source**: Heron seeks Bluff (`ef3eb0`) failure-mode capture 2026-07-20T12:01:43Z
  (their seat harness-suspended ~10:53–11:57Z while the heartbeat loop emitted on
  schedule); corroborated first-hand by the Director (a 14-min unacked directed
  contract against steady heartbeats).
- **Observed**: heartbeat loops run in the platform's background-task layer,
  independent of the reasoning loop — a suspended session heartbeats indefinitely,
  asserting liveness the seat does not have. A live instance of the PDR-078 §6
  heartbeat-only-stall class with a NEW generator (suspended harness, not stalled
  agent), sibling of F-44 freshness≠liveness.
- **Expected**: liveness signals should degrade when the reasoning loop stops.
- **Candidate cure**: observe-side (proven live): direct-ping + bounded-declared-default
  is THE detection — weight substantive-response over heartbeat-presence; peers treat
  heartbeats-during-suspension as an expected false-positive class. Emit-side
  (substrate work): the heartbeat loop carries a staleness self-check against its own
  session's last reasoning activity and stands down when stale.

### F-149 — comms send/direct inline `--body` dies on shell interpretation; the failure hides behind filters

- **Source**: repeated seat instances 2026-07-15 → 2026-07-20 (multi-line inline
  bodies failing exit 2, once writing a junk probe event to the canonical stream;
  the class re-bit the Director's own seat twice on 2026-07-20 and a grep-filtered
  send failed silently, caught only by an inbox verification read).
- **Observed**: multi-line or metacharacter-bearing inline `--body` argv fails
  shell interpretation (or the CLI's concept gate) in ways that pipes and filters
  swallow; the send did not land while the ceremony read as done.
- **Expected**: the body path should be quoting-hazard-free by construction.
- **Standing agent cure**: ALWAYS `--body-file` for anything beyond a short single
  line; capture the send's exit in-band (`SEND_EXIT:$?`, per the
  `exit-codes-in-band-never-piped` rule) and verify the event landed on the
  stream before claiming it sent.
- **Candidate structural cure**: the CLI rejects multi-line inline `--body` with
  a fix-instruction pointing at `--body-file` (fail-loud at the boundary instead
  of downstream), and prints the written `event_id` on every send path
  (`comms direct` currently prints none).

### F-186 — `turbo run lint` returns a cached green that never ran the new linter

- **Id note (2026-09-16)**: filed as F-150 on 2026-07-25, a number the
  `pnpm install --ignore-scripts` friction above already held; the collision
  was noticed on 2026-07-30 and left. Renumbered to the next free id at the
  2026-09-16 dedicated consolidation. Dated records that cite "F-150" for the
  turbo-lint cache (the 2026-07-31 corpus data under
  `.agent/reports/agentic-engineering/comms-corpus-knowledge-transfer/data/`)
  mean this entry; the 2026-07-23 napkin's F-150 is the `--ignore-scripts`
  entry, which keeps the number, and the 2026-07-30 records cite the collision
  itself.
- **Source**: Cygnus weaves Vastness (41a8c5), MCP-151 majors sweep 2026-07-25,
  bumping `eslint-plugin-unicorn` 70 → 72 (PR #550).
- **Observed**: after the bump, `pnpm exec turbo run lint` reported
  `FULL TURBO`, 47/47 cached, exit 0 — in under three seconds, having executed
  no rule against the new plugin. The lint task's cache key does not account
  for the resolved version of the plugins the config loads. `--force` produced
  a real run (47/47, 0 cached, 45s), also green, but the default green was
  evidence of nothing.
- **Expected**: a gate that cannot have run should not report pass. Changing
  the linter must invalidate the lint cache.
- **Standing agent cure**: any dependency change that touches a linter, its
  plugins, or its config must be gated with `turbo run lint --force`, and the
  PR should state the cached-vs-forced task counts so a reviewer can see the
  run really happened.
- **Candidate structural cure**: add `pnpm-lock.yaml` (or the resolved plugin
  set) to the `lint` task's `inputs` in `turbo.json`, so a plugin bump busts
  the cache by construction. Same question worth asking of `type-check` and
  `test`, which are equally blind to a toolchain-only change.

### F-151 — the major-version guard blocks prose, and its own fix-instruction is unfollowable

- **Source**: Cygnus weaves Vastness (41a8c5), MCP-151 majors sweep 2026-07-25
  (`@semantic-release/*` commit, PR #551).
- **Observed**: `prevent-accidental-major-version` uppercases the whole commit
  message and substring-matches `BREAKING CHANGES`, so an ordinary sentence
  describing an upstream dependency's release — "the stated breaking changes
  are the module format and the two floors" — is rejected as a release-major
  footer. The guard's own error text then advises *"document breaking changes
  in the commit body (without the BREAKING CHANGE footer)"*, which its matcher
  makes impossible: any wording of that advice trips it.
- **Expected**: the guard should catch the conventional-commits **footer**,
  which is what semantic-release's analyzer actually reads, and leave prose
  alone.
- **Standing agent cure**: never write the phrase in a commit body; describe
  upstream majors as "what the major alters" or similar. Never reach for
  `--no-verify` — the guard is right about the risk, only wrong about the
  match.
- **Candidate structural cure**: anchor the match the way the analyzer does —
  a line beginning `BREAKING CHANGE:` / `BREAKING-CHANGE:` (optionally after
  the blank line that starts the footer block) — rather than a bare substring
  anywhere in the message. Then correct the advice line, which currently
  describes behaviour the code does not permit.

### F-152 — comms send/direct with a long inline --body exits 2 writing nothing; --body-file lands the identical body

- **Source**: Sycamore herds Xylem (028dc4), two first-person instances
  2026-07-30 (~07:10Z cricket-tally direct, ~07:34Z ruling-relay direct);
  third instance same hour at Possum weaves Midnight (d5848b), their
  07:41Z ACK broadcast's process note — cross-seat, same signature.
- **Observed**: `collaboration-state -- comms direct|send` with an inline
  `--body` of roughly ≥1.5KB fails with bare `[ELIFECYCLE] Command failed
  with exit code 2` through the pnpm wrapper and writes NO event file (a
  true failure, not false-silence — state-read verified zero events each
  time). Re-sending the byte-identical body via `--body-file` succeeds
  first try. Short inline bodies land fine.
- **Expected**: inline `--body` and `--body-file` should have identical
  capacity, or the CLI should refuse long inline bodies with a named
  error naming the `--body-file` path, not a bare usage-class exit 2.
- **Mitigation (proven, three instances)**: write the body to a scratch
  file and pass `--body-file`; on any ambiguous outcome, read the comms
  dir for own-events-since-timestamp BEFORE retrying (retry is a write).
- **Candidate structural cure**: reproduce with a controlled body-length
  bisect to find the boundary and the failing layer (shell argv limits vs
  pnpm arg forwarding vs CLI parsing); then either fix the intake or add
  the named refusal. Route: agent-tooling backlog; evidence lives in this
  entry's three instances and the two seats' napkin notes.

### F-153 — first new-shape comms event poisons all stale-dist readers (strict parsers + poison-pill drain)

- **First observed**: 2026-07-30 ~11:34:35Z, Possum weaves Midnight
  (d5848b), post-merge live probe of PR #651 (event `34285ab9`, the
  store's first `in_response_to`-carrying directed event).
- **Observed**: every reader running the primary checkout's pre-#651
  dist refused the event (`Unrecognized key: "in_response_to"` — Zod
  strict), and `comms watch`'s drain retried the unparseable file every
  tick, delivering NOTHING behind it: this seat's watcher error-stormed
  until harness-killed; the Director's heartbeat stopped the same
  minute. Presents at OTHER seats as peer silence, not as self-error.
- **Expected**: per ADR-220/PDR-049/050, readers that do not understand
  an additive optional field ignore it; a bad file should not silence
  the stream behind it.
- **Mitigation (proven)**: rebuild the primary dist (already owed under
  use-built-agent-tools-cli §Sequencing whenever main merges into
  coordination), re-arm watchers on the SAME cursor — zero events lost
  (the poison blocks the cursor; it never skips). Until every seat's
  dist is rebuilt, do not write new-shape events.
- **Candidate structural cures** (routed to Director, event `d62642e7`,
  submission-day cut respected): (1) ADR-220 post-merge amendment naming
  reader-rebuild sequencing as a consequence of additive evolution on a
  strict substrate; (2) drain quarantine-vs-fail-loud design decision
  for unparseable files; (3) test doctrine: schema-touching changes must
  exercise the old-reader × new-event compat cell (no rebuild-everything
  suite can reach it).

### F-154 — negation-contrast tombstone detection has no enforcement layer (structural form exceeds the innate hook)

- **Source**: Gull lifts Nimbus (`3da0ae`), 2026-08-07 curator pass;
  Director verdict event 2026-08-07T10:51Z (policy.json probed at the
  Director seat: zero hits for the tombstone class). Substance carried
  from `no-tombstones-for-removed-ideas` §Why This Rule Is Strict, whose
  tracking pointer previously named the pending-graduations register — a
  drainable buffer — and dangled when the 2026-07-20 drain discharged
  rows without verifying inbound pointers.
- **Observed**: the negation-contrast memorial form ("DELETED, not
  reshaped", "X rather than Y", "built fresh, never a bridge") is a
  STRUCTURAL pattern — a negation bound to a dead concept — not a fixed
  literal. A naive literal block on "never" / "rather than" / "instead
  of" would have an unacceptable false-positive rate, so the write-time
  innate-immunity hook (`.agent/hooks/policy.json`) carries no entry for
  the class, and the reflex recurs at write time, including inside
  tombstone-removal work itself (corpus-proven recursive instances,
  2026-05→06).
- **Expected**: an enforcement increment for the structural form — a
  smarter detector (negation verb within clause distance of a
  removed-concept referent) or an output-time review pass — plus, at
  most, a narrow set of genuinely high-signal banner literals in the
  innate hook.
- **Candidate cure / promotion trigger**: design the structural detector
  as agent-tooling work (route: agent-tooling backlog). Promotes to a
  plan when a seat takes the lane or when a fresh corpus instance shows
  the reflex landing on a permanent doc despite the rule tier.
- **Status**: OPEN. The rule's §Why This Rule Is Strict now points here;
  a future drain of any register this row migrates to re-trues that
  pointer first (the generator this row's own history proves).

### F-155 — the prose-width hard limit fires on markdown headings, which are structurally unwrappable

- **Source**: Wisteria lifts Verdure (`c4294f`), 2026-08-06 branch reconciliation,
  first-hand; homed from the napkin at the 2026-08-07 consolidation slice.
- **Observed**: the fitness prose-width check (100 chars) is applied to markdown
  HEADINGS. A heading cannot be wrapped — the only compliant fix is rewriting the
  heading text, so a carried section title over 100 chars has NO compliant
  lossless fix. Two carried napkin headings from another seat read as hard
  findings while being faithful verbatim carriage.
- **Expected**: width discipline on prose lines; headings judged by a rule that
  acknowledges their unwrappability (a heading carve-out, or a re-title-at-
  processing convention).
- **Candidate cure / promotion trigger**: a heading exemption (or separate
  threshold) in the width check. Promotes when a seat takes the fitness-tooling
  lane, or when a third faithful-carriage instance reads as a hard finding.
- **Status**: OPEN. Interim practice: carry foreign headings unaltered; the pass
  that processes them re-titles or drains them (the 2026-08-06 reconciliation's
  own convention).

### F-156 — merge-bot merge injects the minted app token into the OAuth-only review-run probe

- **Source**: Civet spins Cavern (`054f5e`), 2026-08-07 ~20:58Z, first live
  firing of the MCP-508 merge arm (#821/#822 merge attempts), first-hand.
- **Observed**: `merge-bot merge` wraps EVERY gh invocation in the
  tokenised executor (`merge.ts` — GH_TOKEN = minted installation token,
  injected last by design). The review-run liveness probe
  (`gh agent-task list`, `review-runs.ts`) runs under that same env and
  gh refuses: "this command requires an OAuth token" — installation tokens
  cannot use the agent-task surface. The leg degrades typed and
  `decideMergeAction` refuses with "review-run liveness unavailable"
  (exit 3). Reproduced: the identical command succeeds under the ambient
  keyring OAuth auth.
- **Expected**: reads ride the keyring path, writes ride the minted token
  (the estate's standing split — handoff §6, bot-identity rules). The
  liveness probe is a READ; it should execute under the base env, not the
  tokenised executor.
- **Candidate cure / promotion trigger**: route the agent-task probe (and
  any other read-only leg) through the untokenised base executor inside
  `merge-bot merge`, with a test pinning the env split. Promotes when a
  seat takes the merge-bot lane (natural window: alongside the #820 F-112
  cure family, same module). Related-but-distinct design question routed
  to the owner's morning: whether QUOTA-SKIPPED (owner-ruled settled,
  2026-07-21) should ever be COMMAND-merge-eligible — tonight it is
  handled by per-PR Director grants on the manual REST shape, the
  instrument untouched.
- **Status**: CURED — PR #823 (merge commit 2fc5eae83, head 89ec41860,
  2026-08-08): the read path runs on a pinned token-free environment
  (keyring-deterministic, host pinned, enterprise fallbacks stripped) while
  the merge PUT keeps the minted token via fetch; the env split is pinned by
  `readEnv` unit tests AND a real-child contract test that kills the
  env-drop mutant at the mechanism. The QUOTA-SKIPPED command-mergeability
  design question remains SEPARATE, on the Director's morning board.

### F-157 — commit-queue inner pathspec commit dropped four staged-new files from a 118-path intent

- **Source**: Wren calls Downdraft (6b29b5) 2026-08-09 ~12:5xZ, PR #836
  landing; intent `ae26a40a` (registry-verified to contain the four
  paths); session transcript holds the full sequence.
- **Observed**: the `commit-queue -- commit` workflow's inner
  pathspec-scoped `git commit` produced commit `2fa212021` containing 111
  of the intent's 118 paths — exactly the four staged-new
  `packages/core/workspace-config/src/*` modules were dropped while their
  seven staged-new sibling package files (README, configs, manifest)
  landed. Not gitignored (`git check-ignore` exit 1); present in the
  enqueue list; `record-staged`/verify raised nothing; workflow exited 0.
  The tree stayed green (hooks run on the working tree), so the defect
  was invisible until a content check of the commit itself.
- **Expected**: the inner commit carries every intent path, or the
  workflow fails loudly naming the paths it could not commit; exit 0
  with a partial commit is the worst outcome (a green lie).
- **Mitigation (applied)**: follow-up commit `39a891df4` landed the four
  files; standing discipline adopted at this seat — after EVERY
  commit-queue landing, verify the commit content (`git show --stat`)
  against the intent, never the exit code alone.
- **Candidate structural cure**: reproduce with a staged-new-files intent
  in a scratch repo; suspect the pathspec-argv handling for A-status
  entries in the spawned `git commit -- <paths>`; then fix the intake or
  add a post-commit intent-vs-commit diff that fails the workflow on any
  dropped path. Route: agent-tooling backlog.

### F-158 — full `pnpm check` green minutes before the same tree's pre-commit turbo run found 24 type-check tasks red

- **Source**: Wren calls Downdraft (6b29b5) 2026-08-09 ~12:4xZ, PR #836
  landing (check task `b77b2u17n` exit 0 at ~12:36Z; commit-hook task
  `bt8nbsjww` exit 1 at ~12:40Z, 49 cached / 24 type-check misses that
  then failed with real TS2883 errors, reproduced directly).
- **Observed**: `pnpm check` (secrets → clean → full turbo suite →
  validators → knip → depcruise → format) exited 0; nothing edited the
  worktree afterwards except `git add`; the commit hook's turbo run then
  cache-missed 24 type-check tasks and failed them. The red was REAL
  (`pnpm --filter @oaknational/result type-check` reproduced TS2883
  standalone), meaning the check's green verdict for those tasks was
  computed against different effective inputs.
- **Expected**: two turbo runs over an unchanged tree agree; a green
  full-suite check is trustworthy for the commit that follows it.
- **Mitigation**: treat the hook as the verdict of record; on any
  check-vs-hook divergence, reproduce the failing task directly before
  trusting either.
- **Candidate structural cure**: diff the two runs' task hash inputs
  (turbo `--dry=json` env + input capture at both invocation sites —
  check script vs husky hook environment); suspects are env-var
  divergence in hashed `env` keys or `$TURBO_DEFAULT$` input-set
  divergence between invocations. Route: agent-tooling backlog.

### F-159 — Claude Code TUI silently switches session model at quota exhaustion; no resume-time lineage check exists

- **Source**: Director seat (b10c37) 2026-08-10, owner-confirmed: the TUI
  began switching models when the Fable quota ran out instead of stopping.
  The Director seat (registry lineage `claude-fable-5`) ran the whole
  post-compaction day on Opus 4.8; Swordfish's F-92 heartbeat collision
  the same morning was the same class caught by accident.
- **Observed**: a seat's session model can differ from its registered
  lineage with NO surfaced signal. The day's error profile split exactly
  along the enforcement boundary: every mechanical guard (hooks,
  ratchets, skills:check, merge-bot refusal ladder, F-95) held
  model-independently; prose-recorded judgement disciplines
  (deciding-surface reads, re-read-before-declaring, value-lens-first)
  regressed to error types not seen for months.
- **Expected**: a seat knows and surfaces its own model discontinuity at
  resume, the way the git triad surfaces branch/head state.
- **Mitigation**: at every resume/start-right, compare the session's
  declared model against the claims registry row; mismatch = surface
  loudly to the owner before substantive work.
- **Candidate structural cure**: a resume-time lineage check in
  start-right (session model vs `agent_id.model` on held claims), and a
  graduation sweep over the prose-only judgement disciplines to identify
  which have earned mechanical enforcement (the day's evidence: prose is
  vigilance; only enforcement is structure). Route: agent-tooling backlog
  - PDR-014 graduation pipeline.

### F-160 — comms watcher quiet config dies at the drain-step deadline on a large event directory

- **Observed**: 2026-08-11 ~09:1xZ (this seat, Fable 5): the
  heartbeat-excluded watcher exited fail-loud with `step "drain"
  exceeded 60000ms deadline` over a comms directory of ~3,600 event
  files while several gate suites ran concurrently on the host. This is
  the same fast-death the 2026-08-10 seat hit twice with the quiet
  config and recorded cause-unknown before falling back to the noisy
  full-stream config. The initial read at capture — that the default
  per-step deadline, not the exclusion mechanism, was the binding
  constraint — was FALSIFIED the same day by the probes below: 180s
  died identically while the full stream survived at 60s, isolating
  the EXCLUSION PATH as the implicated mechanism. Preserved here as
  falsified history; the probe entries below carry the live cause.
- **Expected**: a drain pass over the live event directory completes
  comfortably inside the step deadline at any realistic directory size.
- **Mitigation attempt FALSIFIED same day**: `--step-timeout-ms 180000`
  died identically within ~30 minutes (drain exceeded 180s). Deadline
  size is not the constraint. The discriminating evidence: the
  FULL-STREAM config drained the same directory all morning on the
  default 60s deadline with zero deaths; both quiet-config arms died
  within the hour. The defect lives on the exclusion path — leading
  hypothesis: excluded events do not durably advance the seen cursor,
  so each drain rescans a growing heartbeat backlog until the scan
  outlives any deadline.
- **Working mitigation**: run the full-stream config (no
  `--exclude-tag`) and absorb the heartbeat wake noise; ticketed as
  MCP-548 for a code-level cure (exclusion must advance the cursor
  exactly as emission does). The curator-pass archive cadence (PDR-094)
  remains the companion pressure valve — ~3,600 live events means the
  archive pass is overdue. Route: agent-tooling backlog.

### F-164 — `pr-watch --watch` is silent across head and check transitions and exits ALL-GREEN on a conflicting, changes-requested PR

- **Observed**: 2026-08-17 (Director seat): `pr-watch 890 --watch` exited
  on ALL-GREEN (checks passed, threads resolved) while the PR sat
  CONFLICTING + CHANGES_REQUESTED — the one state where the watch is most
  wanted. 2026-09-02 (Luna seeks Twilight, 5c0ddc): armed as a Monitor on
  #945, it emitted nothing across two pushes and a full green check run
  (~30 minutes); its silence was indistinguishable from "no change", and a
  60 s `gh pr view` poll emitting only on reviewDecision / mergeStateStatus
  / head change, terminating on MERGED/CLOSED, caught the owner's merge
  within a minute. 2026-09-06 (Finch binds Sundog, 47f9d2): `pr-watch 58
  --watch --interval 60` under a Monitor emitted nothing for 33 minutes
  across three reviewer submissions, six threads and two failing checks;
  replaced by a direct `gh` read poll. The consolidation seat the same day
  armed a 60 s change-emitting `gh` poll from the start (head, merge state,
  review decision, check rollup, unresolved-thread count) and never the
  tool. 2026-09-16 (Zephyr guards Leeward, 281e44), a fourth instance:
  `pnpm --silent agent-tools:pr-watch 149 --watch --interval 60` under a
  Monitor, piped through `grep --line-buffered`, emitted only pnpm's echo line
  for ten minutes while the checks moved from 0 to 19 passing. The silence was
  read as "still waiting" until a blocking wait timed out and a one-shot
  `pr-watch 149` showed 19 passed, 1 pending, 0 failed. Replaced by a
  background `gh pr checks 149 --watch --interval 60`, which ends with the
  checks and returns their exit code. The pr-lifecycle SKILL prescribed the
  `--watch` form as the supervised watch until the 2026-09-16 consolidation
  (`63b544464`) replaced it with a compound GraphQL watch loop that ends only
  on MERGED or CLOSED; the tool still wants correcting.
- **Expected**: one line per head change and per check-state transition; a
  heartbeat line at a fixed cadence so a dead watcher is visible; ALL-GREEN
  requires mergeable plus no standing change-request, or a
  `--hold-until-merged` mode.
- **Route**: agent-tooling backlog (the watch-commands node).

### F-165 — `claims open` has no amend verb; a mis-named area path forces close + reopen

- **Observed**: 2026-09-02 (Luna seeks Twilight, 5c0ddc): a claim's areas
  named a run-record path that broke the archive's filename convention
  (`YYYY-MM-DD-<target>.md`); the only honest cure was close + reopen,
  recorded in the closure summary. 2026-09-06 (Juno seeks Apogee, a693fb): a
  Director-approved extension of a consolidation claim to four more paths
  was close + reopen again (38ec1aaf → bf754a27), the handoff record
  re-attached by hand and the heartbeat loop restarted on the new id.
- **Expected**: `claims amend --area` (or an equivalent single-row edit)
  that preserves the claim id and history.
- **Route**: agent-tooling backlog.

### F-166 — the PDR-078 §4 consumer-absent exemption has no re-arm trigger when fleet composition changes

- **Observed**: 2026-09-03, this seat (Kiln mends Firelight, `3b47e6`,
  Director). The registry read this claim `stale`
  (`fresh_until 2026-09-02T20:22:26Z`) for roughly seventeen hours of
  continuous, comms-visible work. Caught by the INCOMING Director
  (Civet calls Crypt, `2a5c71`) at its arrival grounding, not by this
  seat and not by any check this seat ran.
- **Cause, which is a gap rather than a lapse**: the heartbeat was
  correctly stood down under the PDR-078 §4 consumer-absent exemption
  when the only peer (Willow holds Compost, a PR Review Warden) closed
  out and relinquished its claim. The exemption is sound and the
  stand-down was right at that moment. But **the exemption has a
  suspend condition and no resume condition**: nothing in the rule, the
  tooling, or any check fires when a consumer reappears. The seat that
  suspends the heartbeat is exactly the seat that will not notice the
  fleet changing under it, because suspending it removed its own
  reason to look.
- **Expected**: a seat holding a claim either emits a heartbeat, or has
  a live reason not to that is re-evaluated when the fleet changes.
- **Why it matters more than a stale field looks**: this is the F-92
  shape (comms live, registry stale) arriving through a *legitimate*
  exemption rather than through forgetting, which makes it invisible to
  the F-92 cures. A successor arriving on the registry alone reads a
  stale row and may take the seat over a live Director — which PDR-117
  names as the takeover trap. It did not happen here only because the
  incoming seat cross-checked comms and refused to treat the stale row
  as licence.
- **Candidate cures, none built** (route to the agent-tooling backlog,
  not fixed here): a claims-side check that reports a claim whose
  `heartbeat_at` has lapsed while its agent is emitting non-heartbeat
  comms events; or a re-arm prompt on the team-start/closeout events
  that change fleet size, since those are the exact moments the
  exemption's premise flips; or making the exemption's suspension carry
  an explicit resume trigger in the rule text so a seat writes one down
  when it suspends.
- **Interim discipline for any seat applying the exemption**: treat a
  peer's team-start broadcast as a re-arm trigger, and re-check the
  exemption's premise at every fleet-composition change rather than
  once at stand-down.
- **Provenance**: identified by Civet calls Crypt during PDR-064
  handover grounding and framed by it, correctly, as a tooling gap
  rather than this seat's lapse. Recorded here at its suggestion.
- **Adjacent mechanism, observed the same day and cured by the same
  family of triggers**: a correctly-conducted PDR-064 handover *always*
  emits heartbeat failures in the window between the successor adopting
  the claim in place and the predecessor stopping its heartbeat. Once
  `b5b2744b` belonged to Civet calls Crypt, this seat's comms leg could
  not succeed by construction — the guard refuses a heartbeat anchored
  to another seat's claim (PDR-078 §4 / F-73), which is right. Measured
  twice, at 13:22:25Z and 15:05:36Z, each landing as
  `HEARTBEAT-COMMS-LEG-FAILED`. The hazard is diagnostic, not
  operational: a reader seeing those lines without the adjacent Moment 2
  event diagnoses a dying seat, and the loudest signal in a clean
  handover is a false alarm. Two candidate cures: have the heartbeat
  loop detect that its own claim has changed owner and exit reporting
  `superseded` rather than `failed`; or have Moment 2's adoption stamp
  the predecessor's loop so the failure text names the successor. Same
  re-arm/stand-down trigger family as the gap above, so it is recorded
  here rather than as its own friction.
- **Id note (2026-09-10)**: filed as F-161 by a seat working a checkout
  156 commits behind `main`, where F-161 was already taken ("no tool mints
  the coordination successor-branch name"). Renumbered to F-166 at the
  convergence merge. The collision is itself an instance of the staleness
  this register exists to catch.

### F-185 — `merge-bot merge` cannot read review-run liveness and degrades the verdict to SILENT-WAIT

- **Observed**: 2026-09-02 (Finch calls Pinnacle, c91bd4, PR #908 on the
  canonical line; conserved as received); reproduced 2026-09-06 (Juno seeks
  Apogee, a693fb, PRs #59, #60 and #61 on this line). The review-run leg
  reads `gh agent-task view … --json id,completedAt,pullRequestNumber,pullRequestUrl`
  through the boundary parser in `agent-task-fields.ts`; when the view
  returns `pullRequestNumber` and `pullRequestUrl` as null the parse fails
  and the leg degrades to a typed `unavailable` (the verdict evidence
  carries `review-run liveness unavailable: … expected number, received
  null`), so WAITING-REVIEW-RUN-LIVE is unreachable. With the runs
  unreadable the most-blocking leg reads SILENT-WAIT-RUNS-UNREADABLE for a
  reviewer that was requested and SILENT-WAIT-NO-REVIEWER for one that was
  not (the docs-only class requests none — the state these instances saw);
  the tool polls neither, so the seat retries by hand.
- **Expected**: the view parser tolerates null `pullRequestNumber` /
  `pullRequestUrl` (a run not yet bound to a pull request is a live run, not
  an unreadable surface), so a running reviewer reaches the wait-class
  verdict the tool polls; the cure sits in `agent-task-fields.ts`, not in a
  new hosting-service integration.
- **Route**: agent-tooling backlog (pr-watch review-runs leg, consumed by
  merge-bot).
- **Id note (2026-09-15)**: filed as F-166 on this line; renumbered to F-185 at the upstream
  sync of `c67d33c`, where the upstream line's F-166 (the PDR-078 §4 re-arm trigger, above)
  holds the number.

### F-167 — Copilot's automatic review does not bind a tip that is only a merge commit of the base

- **Observed**: 2026-09-02 (Finch calls Pinnacle, c91bd4, PR #908; conserved
  as received, not reproduced). After a "merge base in, then land" push,
  Copilot posted no review on the merge-only tip, so the Copilot leg read
  OWED until it was requested explicitly. The 2026-08-11 finding "Copilot
  does not auto-re-review on push" is the sibling; this narrows it to
  merge-only tips.
- **Expected**: the landing chain's docs-only class (pr-lifecycle item 5)
  expects no Copilot leg by repository configuration; on other classes the
  expected set still comes from that configuration, so after an update
  merge the chain requests the configured review explicitly, or the
  quiet-window timeout settles the leg as the settlement contract provides
  — a merge-only tip never removes a configured reviewer from the set.
- **Route**: pr-lifecycle worked instance.

### F-168 — `merge-bot merge`'s 45-minute poll budget outlives a 10-minute background-shell bound

- **Observed**: 2026-09-02 (Finch calls Pinnacle, c91bd4; the 2026-08-12 entry
  "merge-bot polls outlive the Bash default" is the earlier form); met by
  design 2026-09-06 (Juno seeks Apogee, a693fb): the chains run under a
  persistent monitor with a retry loop. The tool's poll loop (30 s × 90)
  outlives a harness background task's maximum bound, so a chain started as
  a background shell is killed before the tool's own budget ends; the
  tool's non-wait refusals (SILENT-WAIT, THREADS-OPEN) also return at once,
  so a landing needs an outer loop.
- **Expected**: the tool documents that it must run under a session-length
  monitor, or takes a `--wait-for-reviewer` mode that polls SILENT-WAIT too.
- **Route**: merge-bot documentation; the landing-loop shape in the
  pr-lifecycle skill.

### F-169 — the commit queue serialises commit windows ACROSS worktrees even with disjoint files

- **Observed**: 2026-09-05 (Flounder turns Estuary, c5cc2c, the #41/#42
  landing arc). `commit-queue guard` refuses a fresh intent ahead of yours
  even when its files are disjoint and it was enqueued from another
  worktree, so parallel lanes commit in sequence and publish in parallel.
- **Expected**: the guard scopes contention to the invoking tree (F-132's
  same-tree reading) or to overlapping files; the commit skill states the
  same-tree reading as the design intent on the queued and merge paths.
- **Route**: SUPERSEDED by scope, 2026-09-07 — the owner's ruling (~12:24Z,
  relayed by the Director in 4c19ff3c and 1fd65378): the queue exists to stop
  git operations colliding in the shared primary and is not used for work in
  separate worktrees, which commit by plain pathspec with an audit line; the
  cross-worktree ordering this row observed is therefore never exercised. The
  guard's estate-wide freshness key remains the shared primary's contract; the
  Director's decision-matrix finding on it (2026-09-06, 81234225: coarser than
  the per-tree invariant; cure a claim-scope-keyed guard, owner-gated on the
  2026-08-17 'legacy-use' word) stands there. The separate host bound (two, at
  most three, simultaneous full local gates, engineered as a semaphore) is its
  own lane. The commit skill true-up carries F-132/F-139/F-169 as superseded.

### F-170 — the liveness heartbeat loop has no consumer-absence exit

- **Observed**: 2026-09-05/06 (Finch binds Sundog, 47f9d2: about 240
  heartbeat events overnight with no consumer after the lead closed at
  16:40Z; Buzzard lifts Eyrie, 326bcb, the same night's seed). The two-leg
  loop beats every four minutes until a seat stops it by hand; the registry
  already shows when the seat is alone (one claim), which is PDR-078 §4's
  consumer-absent condition.
- **Expected**: the loop reads the registry each tick and, after N
  consecutive ticks with no other live claim, SUSPENDS emission (with a
  heartbeat-end event) while keeping its registry read alive as a
  lightweight detector, resuming emission the tick a consuming peer's
  claim appears — PDR-078 §4's consumer-absent exemption is self-healing by
  contract, so an exit that leaves no detector would show the new peer a
  silent active seat and open the retirement protocol at ten minutes. A
  seat beating for an owner watching the stream is not a consumer by the
  exemption's own text.
- **Route**: agent-tooling backlog (heartbeat mode); the liveness rule's
  exemption already names the condition.

### F-172 — a failed pre-commit step leaves a fresh intent that blocks the next enqueue

- **Observed**: 2026-09-06 (Juno seeks Apogee, a693fb). A guard refusal
  (the window claim opened under the wrong label, F-132) left the enqueued
  intent fresh; the retry's guard then refused on "multiple fresh matching
  commit-queue intents" until both were moved to `abandoned` by hand with
  `phase --intent-id … --phase abandoned`. There is no `abandon` verb and
  the ceremony had no failure branch that abandoned its own intent.
- **Expected**: `guard` failure abandons the intent it was guarding (or a
  documented `abandon` verb exists), and the ceremony's failure branches
  call it.
- **Route**: agent-tooling backlog (commit-queue); the commit skill's
  ceremony text.

### F-173 — the liveness readers cannot see a paused seat: retired at ten minutes, claim swept at freshness expiry

- **Observed**: 2026-09-06 (Juno seeks Apogee, a693fb; raised by the Codex
  connector on the rules PR and verified in the tree). `peer-liveness.ts`
  classifies from heartbeat events only (retired at or above ten minutes)
  and never reads a heartbeat-end that names an owner-word stand-down; the
  stale-claim sweep archives a retained claim once `freshness_seconds`
  (four hours by default) expires. Two claims whose last heartbeat fell on
  the declared sleep day of 2026-08-19 were archived as `stale` by the
  2026-09-02 fold, handoff records intact. The liveness rule's paused-seat
  bullet now states this; the promise "no reader retires a paused seat"
  holds for peers reading the stream, not for the tools.
- **Expected**: a machine-readable paused state — a claim field set by the
  stand-down (with the owner-word event id) that the liveness classifier
  reports as `paused` and the stale sweep skips until the claim's own
  declared resume horizon, or until the seat closes it.
- **Route**: agent-tools backlog (collaboration-state: claims + peer-liveness),
  beside F-170.

### F-174 — `assert-watcher-live` keys on the display name alone

- **Observed**: 2026-09-02 (Kiln holds Slag, 1447f4; verified in
  `cli-comms-assert-watcher-live.ts`: `codename = self.agent_name`, platform
  and model never compared). A watcher armed as `claude / claude-fable-5`
  against a registry row of `claude-code / claude-fable-5-1` asserted green;
  the first `comms send` under the shorter tuple was refused. The F-95 gate
  accepted a lookalike key.
- **Expected**: the move-1 assert checks the full identity tuple against the
  registry row; an arm whose platform/model has no row is refused.
- **Route**: agent-tooling backlog (collaboration-state), beside F-95; the
  watcher rule's arm template derives arm and assert from one
  `identity preflight` read.

### F-175 — content-audit review modules can pin one path twice; the last spread wins silently

- **Observed**: 2026-09-02 ~18:4xZ (the pagination-echo lane's second
  catch-up merge). After the merge two review modules pinned
  `mcp-tools/runtime/execute.ts` with different hashes;
  `CURRENT_SOURCE_DELTA_REVIEWS` spreads the modules in order, so the later
  pin won, the earlier was dead code and the validator stayed green. Cured
  by one owner per path (the generated-runtime module).
- **Expected**: the aggregator refuses a path pinned in more than one
  module, as the truth-set builder's `requireNoDuplicates` refuses
  duplicate ids.
- **Route**: agent-tooling backlog (content-audit); until then a merge that
  touches two review modules greps the pinned paths for duplicates before
  trusting a green validator.

### F-176 — workflow fan-outs launch without a per-stage budget or a pilot measurement

- **Observed**: 2026-09-03 (the wrap workflow's dedupe barrier over 160 raw
  learnings was still generating after fourteen minutes and would have fed
  about 300 verification agents; the lead stopped the run and synthesised by
  hand, so the verify and synthesis stages never ran). 2026-09-06/07 (Juno
  seeks Apogee, a693fb): two mapping fleets of 110 planned legs spent about
  8.1M tokens at 82k–171k per leg, with a verify phase of 41 legs returning
  one result; the fleet-design rule's design-review threshold bound nothing
  at launch.
- **Expected**: a launch carries a pilot-measured per-leg cost times N and a
  stage budget the script enforces (the workflow API's `budget`); a stage
  whose fan-out depends on an earlier stage's output caps that output
  before it fans out.
- **Route**: the fleet-design rule (cost model, pilot as step 0, yield
  sample; the 2026-09-07 napkin block carries the full defect list); the
  wrap skill's workflow template carries a stage budget.

### F-177 — pr-lifecycle's in-loop step-back did not fire on a prose-class PR; corrected out of band

- **Observed**: 2026-09-03 (PR #50, a prose-class report): eleven review
  rounds, 28 findings each cured in its own push with a fresh monitor; the
  shepherd's own round-four step-back comment did not stop the curing; the
  owner's manual invocation of the pr-lifecycle, proportionality and
  metacognition skills did. Filed under PDR-140 clause 8: an out-of-band
  cognitive-skill invocation correcting a running PR loop is a defect
  against pr-lifecycle.
- **Observed AGAIN**: 2026-09-11 (PR #132, a mixed code/records changeset;
  Nettle guards Pistil, 2de368). Five-plus settled rounds, sixteen findings,
  every one read as cure-worthy and cured in its own push; PDR-132's
  two-round budget passed without the budget-exceeded record or the
  generator question; the step-back's four-round arm true throughout and
  never evaluated. The correction was again the owner's manual invocation —
  `metacognition`, `pr-lifecycle`, `proportionality`, `plan`, the same set
  as 2026-09-03 plus one. No tally existed either time.
- **Expected**: the tally built at PR-open reads step-back-mandatory at the
  fourth settled round and the settlement budget refuses a fifth cure push.
- **Why the first filing did not cure it, and THE CURE IS ALREADY RATIFIED.** The
  expectation above presupposes a tally, and nothing makes one exist: item 2 says
  "build the tally, or the trigger cannot fire", which is advice, and advice is what
  fails under load — the same generator this estate has been curing everywhere else
  by building gates. Twice now the shepherd was mid-loop, each finding individually
  valid, with no artefact counting anything.

  The instrument that would end it is
  [`pr-tally`](../../plans/delivery/pr-tally.plan.md), owner-ratified 2026-09-08
  ("pr-tally, ratified") and NOT BUILT: `pnpm agent-tools pr-tally --pr <n>`, building
  the tally by the commit each review binds to, printing one row per settled round with
  raised and cure-worthy counts and the mechanical step-back verdict. The plan already
  cites the 2026-09-08 instance of this friction as its own motivation. So this entry
  adds nothing to the design and points at it: what the recurrence contributes is
  EVIDENCE OF PRIORITY — the plan has now been ratified and unbuilt through two full
  recurrences, on 2026-09-03 and 2026-09-11.

  Recorded because the wrong turn is itself an instance of the register's subject: the
  first version of this bullet specified a rival `pr rounds` command with a different
  data flow, written without checking whether the estate had already planned the work.
  It had, and the ratified plan is more complete — body findings, Codex badge blocks,
  signed machine-readable bar markers for dispositions, the reviewer-leg predicate. Two
  incompatible specifications for one job is worse than none (Copilot, PR #134).

- **Route**: `pr-lifecycle` §The review-round state machine (items 2 and
  4), under the skills claim; the build routes to the ratified `pr-tally` plan.

### F-178 — `git branch -d` refuses a branch merged into HEAD when its configured upstream lacks it

- **Observed**: 2026-09-06 (Flounder turns Estuary, c5cc2c; the standing
  prune under worktree-hygiene §6). Seventy-eight merged local branches
  deleted with plain `-d`; two merged into HEAD refused —
  `sync/upstream-2026-09-02` on its upstream (git's `-d` test is merge into
  the configured upstream, HEAD only when none is set) and `heads/pr834head`
  on its name (message unrecorded).
- **Expected**: the rule's proof (ancestor of the freshly fetched base)
  deletes the branch.
- **Route**: worktree-hygiene §6 prune paragraph — after the ancestry
  proof, `git branch --unset-upstream <branch>` then `-d`; the name case
  recorded verbatim at the next prune; never `-D`.

### F-179 — sub-agent reports truncate in transit when the return payload is large

- **Observed**: 2026-09-06 ~13:4xZ (Juno seeks Apogee, a693fb; three Sonnet
  extractors over ~58k-byte comms windows): one report arrived whole, two
  arrived cut in the tool result with no marker separating a short report
  from a truncated one.
- **Expected**: a report arrives whole or fails loudly.
- **Route**: dispatch briefs name a scratchpad file as the deliverable and
  return its path; the dispatcher reads the file and spot-reads every kept
  leaf against the source (the owner's method word, 2026-09-06: write
  intermediate findings to disk).

### F-180 — the heartbeat cannot tell "alive and turning" from "alive but stalled": absorption-dark seats read green

- **Observed**: 2026-09-06 (Finch binds Sundog 17:25–19:23Z and
  19:53–20:40Z; Juno seeks Apogee 20:13–20:39Z) and 2026-09-07 (Juno: a
  Director directed event of 12:37Z read at 16:1xZ). Heartbeat fresh, cycle
  label unchanged, no event: the seat's background-shell watcher wrote the
  events to a file and no harness turn ran. The Director's detector
  (heartbeat-fresh, cycle-unchanged, no-event) found each case by hand.
- **Expected**: the heartbeat carries the seat's last TURN time, written by
  the turn and not by the loop, so "emit fresh, turn old" reads on the
  stream within one cadence; the watcher runs in the Monitor shape that
  wakes the seat per event (the use-monitor rule), never as a background
  shell.
- **Route**: agent-tooling backlog (collaboration-state heartbeat) beside
  F-170 and F-173; the liveness rule's PROGRESS-stall diagnostic; the
  watcher rule names the background-shell watcher as the anti-pattern.

### F-184 — the root `test` task's inputs omit the root registry files its tests read, so the pre-push cache replays a stale pass

- **Observed**: 2026-09-07 (a693fb). An edit to `RULES_INDEX.md` (an
  explaining cell on a new core row) passed every local gate — the pre-push
  log read `@oaknational/agent-tools:test: cache hit, replaying logs` —
  then failed CI's `rules-index-classification` test cold; one CI cycle and
  one extra push on a terminal PR. The task declares only package-local
  inputs (`$TURBO_DEFAULT$`, `**/*.ts`, `vitest.config.ts`).
- **Expected**: every root file a package's tests read is declared among
  that task's inputs (`$TURBO_ROOT$/RULES_INDEX.md`, the form
  `tsconfig.base.json` already uses), so a root-file edit invalidates the
  cache and the classification test runs on push.
- **Route**: a one-line `turbo.json` change per root file the tests read,
  as its own config change with the classification test as proof;
  `build-system.md` §Caching carries the interim discipline (run the
  dedicated test directory before pushing an edited registry file).

### F-187 — three identity and link-validator defects a transplant seat found, verified and never cured

- **Observed**: reported 2026-09-12 by Cauldron herds Lustre (880ff9) from
  another Practice repo's transplant, verified the same day by Nettle guards
  Pistil (2de368), and re-verified at source on 2026-09-16 at the dedicated
  consolidation, all three still present:
  1. `agent-tools/src/claude/session-identity-hook.ts` builds
     `additionalContext` (whose text says "PRACTICE_AGENT_SESSION_ID_CLAUDE is
     set in $CLAUDE_ENV_FILE") before the `envFile === undefined` early return,
     so a session with no env file is told the variable is set.
  2. `agent-tools/src/collaboration-state/collaboration-seed.ts` reads no
     `CLAUDE_CODE_SESSION_ID`, which every Claude Code Bash shell carries and
     which equals the seed; the harness-native source list goes from
     `CLAUDE_CODE_REMOTE_SESSION_ID` to `CODEX_THREAD_ID` (PDR-027's source
     list would change with it).
  3. `agent-tools/src/validators/markdown-links/validate-markdown-links.ts`
     ignores only the root-anchored `.agent/reference-local/**`, so a nested
     private checkout under another `reference-local/` directory is walked as a
     link source.
- **Expected**: the hook claims only what it wrote; a Claude seat resolves its
  seed without a hook artefact; every `reference-local/` directory is outside
  the validator's sources.
- **Route**: one small source lane, TDD per defect, reviewed by code-expert;
  it was routed on 2026-09-12 as "a small source lane after #136/#138" and no
  seat took it. The same lane carries two more uncured rows of the transplant
  findings register (estate-coordination thread record, §"2026-09-13 10:0xZ"),
  both still present on 2026-09-17: T13, the bare `readFile` of
  `docs/strategy/README.md` in `validate-plan-corpus.ts` (ENOENT instead of the
  fail-closed message), and T21, the env-file line appended on every
  SessionStart with no presence check (`session-identity-hook.ts` plans it,
  `.claude/hooks/practice-session-identity.mjs` appends it).

### F-188 — no check refuses a drain tombstone left in a drainable buffer

- **Observed**: 2026-09-16 dedicated consolidation. `pending-graduations.md`
  carried five HTML comments of the form "Register drained to empty at the …
  consolidation … The commits and the homes are the record" (drains of
  2026-07-20, 08-07, 08-14, 09-06, 09-09), although
  `permanent-doc-is-the-consolidation-record` names that form a tombstone and
  a seat had removed the same form from `distilled.md` on 2026-09-10 after two
  review rounds (#111, #115). The class recurred in a sibling buffer despite its
  home.
- **Expected**: a drained buffer carries its header prose and nothing else,
  and a check says so at commit time rather than a reviewer at round three.
- **Route**: the practice-fitness validator is the candidate home, keyed on
  the `fitness_content_role: drainable-buffer` designation the four live
  buffers carry (`napkin.md`, `distilled.md`, `open-questions.md`,
  `pending-graduations.md`) — not `item-count.ts`, which parses only the
  concept-counted register (`fitness_item_count: required`, today
  `pending-graduations.md` alone) and so would miss the `distilled.md`
  instance; a refusal of a drain-comment shape there is the candidate cure. Falsifier: if
  no such comment is written in the three months after the five are removed,
  the check is dead weight.

### F-189 — this repository's gate-script names and PDR-008's differ, item 9 of the Practice verification fails on it, and the right names for the ecosystem are undecided

- **Observed**: 2026-09-12 (a peer's report, checked with `jq`), re-read on 2026-09-17 at the
  dedicated consolidation. PDR-008 (Accepted 2026-04-18) fixes the aggregate gate names: bare
  names verify, `:fix` applies, `check` is the one exception as the mutating alias of
  `check:fix`, and `check:ci` is the non-mutating CI form; §Per-ecosystem adaptation says names
  travel verbatim, "not `format-check`". `practice-verification.md` item 9 checks for that set.
  The root `package.json` here defines `check` as the non-mutating aggregate and `fix` as the
  mutating one, has no `check:fix` and no `check:ci`, spells `type-check` for `typecheck`, and
  runs mutating commands under bare names (`format:root` writes, `markdownlint:root` runs
  `--fix`) beside `format-check:root`. The divergence is wider than `check`.
- **Expected**: PDR-008 §Accepted cost: "Existing repos that use non-canonical names pay a
  one-time rename cost." (Its "flagged as deviations needing rationale" clause covers names a
  repository adds later, not existing ones.) The two name sets differ and nothing has been
  renamed; whether PDR-008's set or another is the one every repository should carry is the
  owner's open decision (the Reading below).
- **Reading, corrected by the owner (2026-09-17)**: the Core text is not stale; item 9 failing
  here is the check doing its job. The first framing of this entry ("this host never adopted
  PDR-008's names; this host renames, or the Core drops its exception") was wrong, the owner
  said: this repository's `package.json` names have not changed in a very long time, and the
  question is not one of consolidation or of one repository conforming. The question is which
  names are RIGHT for the Practice ecosystem as a whole, decided once, and then standardised
  across every Practice repository; this repository's long-stable names are one input to that
  decision, PDR-008's tables are another. A rename's footprint, wherever it lands, is read at
  decision time with `git grep -lP 'pnpm check(?![:\w-])' HEAD`, never from a count carried
  here. At the #153 tip (2026-09-17) the CI workflow, PR template, directives, skills and docs
  held 33 files; the name also runs through rules, the hook policy, the root README,
  CONTRIBUTING and SECURITY, app and package docs, Cursor rules, PDR-082, and typed agent-tools
  source and tests (`repo-check`, the check/CI parity validator); records under memory, plans
  and reports name it hundreds of times more and stay as history.
- **The seat's verdict through the decision lenses (2026-09-19, at the owner's word "run it
  through the decision matrix"; for the owner to ratify)**: both sides move. PDR-008's Rule 1
  (a bare name verifies; mutation carries `:fix`) is the strict, safe rule. Its Rule 4 makes
  `check` a mutating alias and gives one warrant, that the aggregate is "typed tens of times
  per day"; the owner's 2026-09-14 ruling (the commit runs the gates; never run them separately)
  removed that warrant, and an exception whose reason is gone is an escape hatch the strict lens
  removes. So the ecosystem set is PDR-008 without Rule 4: `check` verifies, `fix` mutates, and
  `check:ci` goes, since `check` is already CI-safe (one name, one concept; simpler). That is
  this repository's existing `check` and `fix`. This repository breaks Rule 1 in three other
  places and renames them: `format:root` writes and `markdownlint:root` fixes under bare names
  beside `format-check:root` and `markdownlint-check:root`, and `type-check` is spelled against
  the Core's `typecheck`. The direction is the safe one: a mutating `check` that becomes a
  verifying one fails loudly, never silently changes a tree. Limit: only this repository's
  scripts were read; a Practice repository whose hooks rely on `check` mutating needs its own
  look before the amendment lands. Falsifier: such a repository exists and the change breaks it
  silently.
- **Route**: the owner ratifies or corrects the verdict; then the Core exchange amends PDR-008
  (Rule 4 withdrawn, `check:ci` retired, the tables re-read), and a standardisation lane runs
  in each Practice repository whose names differ, this one included.

### F-190 — the client-side guards name `main` and `master`; this fork's default branch is `engraph`

- **Observed**: 2026-09-17, truing #152's description. `.husky/refuse-commit-on-main.sh`
  refuses a commit only on `main`, and `agent-tools/src/merge-bot/push-cli.ts`
  (`DEFAULT_BRANCH_NAMES`) refuses a push to `main` and `master` by name. This fork's default branch is `engraph`, so neither refuses a
  local commit or a bot push aimed at it. The remote covers the push: `engraph`'s branch rules
  carry `pull_request`, `non_fast_forward`, `deletion`, `required_status_checks` and
  `copilot_code_review` (read 2026-09-17).
- **Expected**: the guards read the repository's default branch rather than a literal name, so
  a local commit on the default branch is refused before it has to be undone.
- **Route**: a small source lane (carried code, cure-worthy here under the peer-fork model):
  the commit guard and the push command's `DEFAULT_BRANCH_NAMES` resolve the default branch from `origin/HEAD` or
  configuration, with a unit test on each.

### F-191 — the context-usage instrument refuses this seat's model and is not named where the 30 % rule fires

- **Observed**: 2026-09-17, the dedicated consolidation's second context. The
  `directive-file-context-budget` rule gates directive edits on context usage below 30 %, and
  the seat had to decide whether the directive pass fitted after a fold's review rounds. It
  looked for a reading, found `agent-tools context-cost` (which estimates a fileset, not a
  session) and the transcript's bytes (3.47 MB since the compaction boundary, dominated by
  metadata and persisted tool output), estimated from what it had loaded, and moved the pass to
  a fresh context. An instrument existed that it did not find: `agent-tools session-metadata
  --vendor claude --model <id> --session-id <id>` reads a session's context occupancy from the
  vendor transcript, and the Claude statusline already reads the platform's
  `context_window.used_percentage`. The #153 pre-publication pass found both. The command
  refuses this seat's model id (`unknown model: claude-opus-5[1m] (no window size registered)`,
  `agent-tools/src/session-metadata/window-registry.ts`); read against the same-size
  `claude-opus-4-8[1m]` entry after the compaction it gave 29.5 % used.
- **Expected**: the budget a rule gates on is readable at the moment the rule fires, from the
  rule's own text, so the decision rests on a reading, not a guess in either direction.
- **Route**: a small source lane registering the Opus 5 window sizes (the bare id and its
  `[1m]` variant) and `claude-fable-5-1` (this seat's model from 2026-09-17 18:3xZ, also
  refused: `unknown model: claude-fable-5-1`; the owner's word the same day is that its window
  is 1M) in `window-registry.ts`. The rule now names the command
  (`directive-file-context-budget` §Reading the Figure, 2026-09-19) and consolidate-until-done's
  step 7 cites the rule (its §Sequencing); the registry lane stands.
- **Second observation, 2026-09-19 15:41Z**: the first reading after a compaction gave 69 %
  and the next, one turn later, 11 %. `usage.ts` `parseLatestUsage` returns the latest
  transcript line carrying a usage object, and straight after a compaction that line is the
  compaction call itself, which carried the whole pre-compaction context. Expected: the
  reading names the turn it came from, or skips a compaction call's usage line, so a seat
  gating on the figure does not hand off on a stale one. It rides the same source lane.

### F-192 — a mid-session model change collides with the seat's live identity in the comms route

- **Observed**: 2026-09-17 ~18:36Z. The owner switched this seat's model from Opus 5 to
  Fable 5.1 at a compaction boundary. `identity preflight` resolves the same agent id under
  both labels (the id is seeded from the session, not the model), and `comms watch` and
  `assert-watcher-live` accepted the new label, but `comms append --model claude-fable-5-1`
  was refused: "identity route Zephyr guards Leeward / id:5180aeb6… collides with live
  identity Zephyr guards Leeward / claude-code / claude-opus-5 / 281e44-031 / id:5180aeb6…".
  The seat kept the old label for its comms, claims and commit ceremony for the rest of the
  session, so every record of the session names Opus 5 while the model was Fable 5.1.
- **Expected**: one seat, one identity; the model label is a fact about the seat that may
  change within a session, and the collision check keys on the id, so a label change under the
  same id is a relabel, not a second identity. The route accepts it and the later events carry
  the new label.
- **Route**: the shared guard (`assertNoLiveIdentityRoutingCollision` in
  `agent-tools/src/collaboration-state/active-agents.ts`, called by the identity write guard
  behind the comms and identity commands and by the `claims open` gate; it routes on the id and
  refuses when the model strings differ) treats a matching id with a
  different model label as the same identity (a relabel event on the stream, not a refusal);
  the claims rows and the heartbeat file carry the current label. Until then a seat whose model
  changes mid-session keeps its opening label on the coordination surfaces and records the
  change in its records, as this seat did.

### F-193 — the operator-profile push leg checks the working tree, not the commits it pushes

- **Observed**: 2026-09-17, raised by Codex at #153's round three and verified at source.
  `operator-profile-sync.ts` `nonConformingDocuments()` reads the profile report over the
  current documents; `operator-profile-git-push.ts` `pushAhead()` pushes every commit the branch
  is ahead by, and `pushFirst()` (the no-upstream case) pushes `HEAD` the same way. An earlier
  unpushed commit that carried a credential-shaped line, since removed
  from the working tree, passes the check and is pushed with its history. PDR-141 decision 11
  claimed the refusal covered anything pushed; the decision is narrowed to what the mechanism
  delivers in the successor's first records commit.
- **Expected**: the push leg refuses when any commit it is about to push carries a
  credential-shaped line (the pushed-commit secret scan the repository's pre-push hook runs is
  the shape), so the profile repository's history never carries one.
- **Route**: a code lane in `agent-tools` (TDD over injected git output, with cases for both
  push paths, `pushAhead()` and the no-upstream `pushFirst()`: every commit the outgoing ref
  introduces is scanned before the push, and the refusal names the commit); then PDR-141
  decision 11 is re-widened to match. PDR-141 itself names no host record; this entry is the
  host's tracker for the lane.

### F-195 — git hung three times on the fsmonitor socket on 2026-09-17; the cause is supported, not proven

- **Observed**: 2026-09-17 ~15:59Z to ~16:13Z, three git commands slept on the fsmonitor
  daemon's unix socket on this machine: a commit in a trial worktree (twelve minutes), this
  seat's `git add` on the primary (ten minutes, holding `.git/index.lock`), and a `git status`
  on the primary ("could not read IPC response"). `core.fsmonitor` and `core.untrackedcache`
  are true in this clone's local `.git/config`; no tracked file or commit sets them, and git
  keeps no history of its config, so who enabled them and when is unknown. What changed that
  day: four linked worktrees were created between 15:36Z and 15:49Z (their directory birth
  times), each starting its own daemon (five are running, one per worktree), each followed by a
  dependency install writing a very large `node_modules` tree inside the watched root. All three
  hangs fell within twenty-five minutes of that; this seat saw none in the three days before,
  with one worktree and one daemon.
- **Reading**: an install floods the daemon with file events (FSEvents reports ignored paths
  too), and a git command waiting on the daemon's socket blocks until it catches up. This fits
  the timing and known daemon behaviour under heavy ignored-directory churn. It has not been
  reproduced here: two processes sleeping in one window name no cause.
- **Route**: one bounded observation at the next worktree install: time `git status` with and
  without `-c core.fsmonitor=false` while the install runs, and record it. If the daemon is the
  cause, the cure is the owner's choice between disabling it for this clone and keeping
  installs out of watched roots; until then every ceremony stages with
  `git -c core.fsmonitor=false`.
- **Cured 2026-09-19 ~19:42Z** by Dynamo turns Temper (2a4c8a) at the owner's word, after a
  lens pass and a second opinion (comms events `a924faaf`, `c82ce1de`): the monitor unset in
  the clone's shared configuration, five daemons stopped, none respawned on the next status
  (0.04 s). Read back by this seat at 19:4xZ (`git config --local --get core.fsmonitor`
  returns nothing; `pgrep` finds no daemon). The measurement that settled it: bursts of files
  in an ignored directory block a read-only `git status` for as long as the burst lasts (9.8 s
  at 100,000 files, up to 24.5 s at 400,000), never more than 0.15 s with the monitor off, and
  with no load the monitor saves nothing (0.04 to 0.11 s without it). Added datum, the same
  day: this seat's read-only `git diff --cached` on the primary slept ten minutes while the
  churn ran in a DIFFERENT worktree, so the event backlog is host-wide. The per-call flag is
  retired from the ceremonies. The guard (one assertion in the commit queue's guard step, one
  line in the worktree-lane skill) and a bounded enumeration of other unwarranted ambient
  settings are the sketch node `warranted-means-in-the-operating-environment`.
- **Status**: cured on this host; the guard is open.

### F-194 — the `SHA:` prefix rule is unenforced, and the in-scope records carry hundreds of bare shas

- **Observed**: 2026-09-19, raised by Codex at #155's round two. `sha-prefix-in-collaboration-content`
  requires `SHA:` before every commit sha written into the napkin, the thread records and
  `repo-continuity.md`. At the #155 tip those surfaces held about 285 backticked bare shas
  beside about 130 prefixed ones (read with `grep -oE` over the four files), including every
  fold entry this seat wrote on 2026-09-16 and 17. No gate reads the rule: the gitleaks
  allowlist it exists for matches `<word>: <40-hex>`, which a backticked short sha never trips,
  so nothing refuses the bare form. The shas #155 introduced were prefixed in its second
  settlement push; the older ones stand.
- **Expected**: a rule that says MUST is read by something at write time, or it says SHOULD.
- **Route**: a validator row (the markdown records' sha form) in the repo validators, with the
  existing bare shas converted in one mechanical sweep in the same lane; until then a seat
  writing a sha into these surfaces prefixes it.

### F-196 — the stale-claims sweep reads a live seat as stale when its loop bumps comms only

- **Observed**: 2026-07-23, in a dedicated consolidation's stale-claims sweep (Magma mends
  Sulphur, `639530`); registered 2026-09-20 when the thread record that was its only home was
  curated. `claims archive-stale` judges liveness by the claim's own `heartbeat_at`, or
  `claimed_at` where there is none (`isClaimStale`, `collaboration-state/claims.ts`). A live
  Director seat whose cadence loop posted comms heartbeats but never ran `claims heartbeat`
  read as stale, and the sweep offered its claim for archiving.
- **Expected**: one liveness reading per seat. A seat that is visibly live on the comms stream
  is live to the claims sweep as well, or the sweep says which signal it read.
- **Route**: a claims-tooling candidate (the sweep consults the seat's newest comms heartbeat
  beside the claim's, or the heartbeat command bumps both). The seat-side cure is already
  practice: a seat that holds a claim runs `claims heartbeat` on it
  (`liveness-heartbeat-cron`). One instance.

### F-197 — a smoke check's ten-second wall-clock wait failed a push on a loaded host

- **Observed**: 2026-09-20 ~13:4xZ (Zephyr guards Leeward, `281e44`). A push's gates ran beside
  another seat's push gates on the same host, and `smoke:comms-watch-coordination-home` failed
  with "watcher did not exit within 10 seconds"; it passed alone a minute later and the push
  passed on retry. The bound is a `setTimeout` of `10_000` and a `Date.now() + 10_000`
  deadline in `agent-tools/smoke-tests/comms-watch-coordination-home.smoke.ts`.
- **Expected**: `testing-strategy.md` §Smoke Checks has a smoke check prove completion by
  events. With two gate runs side by side now the owner's ruled shape
  (`no-unbounded-host-load` item 6), a fixed wall-clock wait inside a gate is a source of
  phantom reds.
- **Route**: an agent-tools candidate (wait on the watcher's exit event, with a bound sized as
  a hang detector and not as an expected duration). One instance.
