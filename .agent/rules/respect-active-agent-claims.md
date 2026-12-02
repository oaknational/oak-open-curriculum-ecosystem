---
classification: core
description: Consult active claims and the commit queue before touching another agent's area or racing a git:index/head commit window.
---

# Respect Active Agent Claims

Operationalises the area-consultation tripwire from
[`agent-collaboration.md`](../directives/agent-collaboration.md) §Scope
Discipline Across Agent Boundaries.

## Rule

**Before operating in an area another agent has named in a recent
rendered shared-communication-log entry or in an active claim entry in
`active-claims.json` (see the tracked [state contract](../state/README.md)),
consult the surface and decide how to coordinate. Document your decision
on your own claim entry or as a comms event rendered into the shared log. Do not
proceed until you have consulted, decided, and logged.**

The substance of the decision is yours. Available options:

- **proceed with caution** — register your own claim, document the
  overlap decision in `notes`, and proceed;
- **ping the other agent via the shared communication log** — append a directed comms event
  citing the other agent's `claim_id`;
- **open or append a decision thread** — create or cite
  `.agent/state/collaboration/conversations/<id>.json` when the overlap
  needs structured async questions, decisions, resolutions, or evidence;
- **request a sidebar** — append `sidebar_request` /
  `sidebar_message` / `sidebar_resolution` entries inside a decision
  thread when a short focused exchange is needed;
- **record a joint decision** — append `joint_decision` and
  `joint_decision_acknowledgement` entries when the overlap needs a
  shared commitment, decider, recorder, or actor;
- **open an owner escalation** — create
  `.agent/state/collaboration/escalations/<id>.json` when peer
  agreement cannot resolve the block, then write the durable owner
  resolution back to the conversation;
- **ask the owner** — `AskUserQuestion` for hard-blocking sync
  (always available).

This rule **does not refuse entry** to claimed areas. It fires as a
tripwire — *consult, decide, log* — not as a refusal — *do not enter*.
The logged decision is the artefact that proves consultation.

A peer's live commit intent that names a path is the sharpest tripwire: content
that arrives between the peer's staging and its commit rides that commit or
breaks it (2026-07-04). Consult the peer before a new edit to that path; without
the peer's word, the edit waits until the intent completes or is abandoned.
Shared-state files are outside this, as the next section says: they are always
writable and always commit-includable.

### Shared-state files are always writable and always commit-includable

**Shared-state files can ALWAYS be written to and ALWAYS be added to
ANY commit, regardless of any active claim.** This is a deliberate
tradeoff to prevent log jams: blocking writes or commit-inclusion on
claims would serialise the very surfaces whose purpose is to make
parallel work coordinated and visible.

The shared-state surfaces this absolutism covers include:

- `.agent/memory/active/field-notes.md` and `distilled.md`
- `.agent/memory/active/patterns/**`
- `.agent/memory/operational/repo-continuity.md`
- `.agent/memory/operational/threads/*.next-session.md` and
  `.agent/memory/operational/threads/README.md`
- `.agent/state/collaboration/active-claims.json` and
  `closed-claims.archive.json`
- `.agent/state/collaboration/shared-comms-log.md` and the
  underlying `comms/*.json`
- `.agent/state/collaboration/conversations/*.json`
- `.agent/state/collaboration/escalations/*.json`
- Any other markdown or JSON surface whose purpose is to record
  shared knowledge or coordination state

Claims on these paths make overlap visible; they NEVER block writes
to them, and they NEVER block their inclusion in another agent's
commit when that keeps shared state durable. Active claims on shared
state are coordination signals, not no-write locks.

Concretely, when committing:

- A repo-functionality commit MAY sweep current shared-state edits
  into the same commit when those edits are part of the live bundle
  (handoff records, comms events generated during the session, claim
  closures, thread record refreshes, napkin observations).
- A pure governance / docs / shared-state commit MAY include any
  shared-state surface freely.
- The commit queue and the `git:index/head` window remain the
  serialisation mechanism — they prevent two agents from staging
  concurrently, but they do not gate which shared-state files an
  agent may include.
- Prefer surgical, parser-backed edits or transaction helpers for
  hot shared JSON over full-file rewrites; this preserves concurrent
  writes by other agents.

The deliberate tradeoff: agents may occasionally need to reconcile
near-simultaneous shared-state writes (the substrate's transaction
helpers handle the structured cases). That cost is paid willingly to
keep shared state always-current and to avoid the much larger cost
of serialising coordination-surface progress behind area claims.

Whole-repo gate failures are different from ordinary overlap. If a fresh
peer-owned file breaks a minor hook such as formatting or markdown style,
repair the minor issue immediately and log it; the repo must stay gateable.
For larger failures, coordinate and promote the fix as the highest-priority
next item. Do not answer whole-repo hook pressure by narrowing hook scope.

Mechanical refusal is explicitly out of scope per
[`agent-collaboration.md`](../directives/agent-collaboration.md) §Knowledge
and Communication, Not Mechanical Refusals.

The seat holding the claim is the authority on its lane's state: a redirect from it stands over the
Director's routing, "the claim-holder's fact governs", and cures already held in the claimed branch
mean "no second hand on either branch" (a Director's ruling, 2026-09-09, event 76a46230).

## Definition of "area"

Any file path, plan, ADR, workspace, or git transaction surface currently
named in another agent's recent rendered shared-log entry or in an active
claim entry in `active-claims.json`.

For rendered shared-log entries, "recent" is bounded by the 24-hour
concrete-now bridge — entries older than 24 hours are noise to be
audited at consolidation, not blockers. For active claims, freshness is
authoritative: the `freshness_seconds` field (default 14400 = 4 hours)
plus optional `heartbeat_at` define the active window; expired claims
are archived by `consolidate-docs § 7e` to `closed-claims.archive.json`
with `closure.kind: "stale"`. Normal and owner-forced closes use the
same archive with `closure.kind: "explicit"` or `"owner_forced"`.

A fresh claim with `areas.kind: "git"` and `patterns: ["index/head"]`
means another agent is in the short-lived staging/commit window. Do not race
that window; coordinate through the shared log, decision thread, or owner
question. This is not a second mechanical lock, but the default judgement is
to avoid concurrent commit attempts.

If the work creates a new source, pattern, plan, rule, or other durable file
outside the claim you opened at session start, expand the claim before the next
edit in that new area. New files are not invisible to coordination just because
they did not exist when the original claim was written.

A fresh advisory commit-queue intent ahead of yours
(`pnpm agent-tools:commit-queue -- list`) means another agent has the
next advisory commit turn. Do not treat it as a refusal gate, but do inspect
the queued files, subject, phase, and expiry before staging. The commit skill's
exact staged-bundle verification is the final guard before durable history.

## Discovery surfaces

- **Structured claims** — read `active-claims.json`
  first; this is the queryable roster of who is working where right
  now. The
  [`register-active-areas-at-session-open`](register-active-areas-at-session-open.md)
  rule installs the registration discipline.
- **Free-form discussion** —
  `.agent/state/collaboration/shared-comms-log.md`
  is the generated narrative surface for context, questions, and
  coordination notes that do not fit the claim schema. New writes append
  immutable comms events, then render the log. The
  [`use-agent-comms-log.md`](use-agent-comms-log.md) rule installs the
  write side of this discipline.
- **Decision threads** —
  [`.agent/state/collaboration/conversations/`](../state/collaboration/conversations/)
  holds structured async decision-thread files when overlap needs concrete
  `decision_request`, sidebar, `joint_decision`, `decision`,
  `resolution`, or evidence entries.
- **Owner escalations** —
  [`.agent/state/collaboration/escalations/`](../state/collaboration/escalations/)
  holds live unresolved owner-facing case files. Escalations do not own
  the final decision; the conversation does.

## Bootstrap fast-path

If `active-claims.json` has no entries other than yours and the shared
communication log shows no live peer, the session is solo: record your
claim and proceed without broadcasts (`use-agent-comms-log` §Scale
ceremony to the audience).

## Cross-references

- Containing directive:
  [`agent-collaboration.md`](../directives/agent-collaboration.md).
- Structured-claims registration rule:
  [`register-active-areas-at-session-open.md`](register-active-areas-at-session-open.md).
- Companion write-side rule:
  [`use-agent-comms-log.md`](use-agent-comms-log.md).
- Identity discipline:
  [`register-identity-on-thread-join.md`](register-identity-on-thread-join.md)
  (sibling tripwire pattern).
- Operational guide:
  [`collaboration-state-conventions.md`](../memory/operational/collaboration-state-conventions.md).
- Decision-thread schema:
  [`conversation.schema.json`](../../agent-tools/src/collaboration-state/schemas/conversation.schema.json).
- Escalation schema:
  [`escalation.schema.json`](../../agent-tools/src/collaboration-state/schemas/escalation.schema.json).
