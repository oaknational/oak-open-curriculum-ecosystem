---
classification: core
description: Before any edit in a session, list intended areas and scan active-claims.json for overlap. On overlap, consult the shared communication log and decide how to coordinate before proceeding. Then register the session's own claim. Before staging or committing, use the advisory commit queue and a short-lived git:index/head claim. Advisory, not refusal.
---

# Register Active Areas At Session Open

Before any edit in this session, list the areas you intend to touch. For each
area, scan `.agent/state/collaboration/active-claims.json` as defined by the
tracked [state contract](../state/README.md)
for overlapping entries. Then walk one of three branches and **leave an
artefact** that proves you consulted (consultation must be observable
post-hoc; an unwritten consultation is indistinguishable from no
consultation at all):

**The first edit of a session that opened as pure reading is a second firing
moment for this rule.** A lane in a fresh worktree opens its claim in the same
step as the worktree (edits began ten minutes before the claim, 2026-09-24). Registration is skipped most often not at session
open but at the silent transition where a light audit or review session grows
into substantive edits — nothing at that moment forces the registration the
session-open moment would have produced (corpus-proven recurrence,
2026-05→06). When a read-only session reaches for its first Write/Edit, run
this rule then, as though the session were opening.

Before writing the claim, run identity preflight or an equivalent wrapper.
Codex sessions with `CODEX_THREAD_ID` available must derive a named
`agent_name` and `session_id_prefix`; new Codex claim writes must not use
`Codex` / `unknown`.

- **(a-1) Solo (bootstrap fast-path)** — the registry has no
  entries other than your own and the comms log shows no live peer: the
  session is solo. Register your claim and proceed without broadcasts
  (`use-agent-comms-log` §Scale ceremony to the audience). The claim is
  the artefact.
- **(a-2) Peers present, no overlap** — other agents have active claims
  or the comms log shows a live peer, and no other claim's `areas`
  intersect yours. Register your own
  claim with a `notes` value summarising the scan, e.g.
  `"scanned registry: <N> active claims, no overlap with my areas"`.
  The `notes` value is the artefact.
- **(b) Overlap with another agent's active claim** — consult the shared
  communication log at `.agent/state/collaboration/shared-comms-log.md`
  and any open decision-thread files for context, then decide how to
  coordinate: proceed with caution, ping the other agent via the shared
  communication log through a comms event, open or append a decision thread under
  `.agent/state/collaboration/conversations/`, request a sidebar inside
  that conversation, record a joint decision when peer commitment is
  needed, open an owner escalation under
  `.agent/state/collaboration/escalations/`, or ask the owner via
  `AskUserQuestion`.
  Record the decision in your own claim's `notes` field citing the other
  agent's `claim_id` and, when used, the `conversation_id` (and additionally
  append a comms event if the decision requires
  response). The `notes` field plus optional log or decision-thread entry
  are the artefacts.

Consult the registry and decide how to coordinate before proceeding to any
edit. The substance of the decision is **agent judgement**. This rule does
**not** refuse entry to claimed areas. Mechanical refusal is explicitly out
of scope (see [`agent-collaboration.md` § Knowledge and Communication, Not
Mechanical Refusals](../directives/agent-collaboration.md)).

`.agent/` paths are shared Practice and coordination state. Active claims on
`.agent` files require visible consultation, but they are not commit blockers:
agents may sweep `.agent` updates into commits so handoff, plan, claim, queue,
thread, and generated communication state does not stay permanently dirty.

If the whole-repo gate is broken by a minor issue, fix the minor issue
immediately and record the repair, even when another active claim owns the
file. If the issue is larger than a mechanical repair, surface it as the
highest-priority next item. Never narrow gate scope to staged files as the
answer.

## Commit-window claims

This section governs the SHARED PRIMARY checkout only (owner ruling 2026-09-07,
verbatim: "The commit queue was created to stop git operations colliding, that is
not necessary for work in separate worktrees"). A lane in its own linked worktree
commits by plain pathspec with an audit line in the message and opens neither a
queue intent nor a `git:index/head` claim; the commit skill's scope paragraph
carries the mechanics.

Before staging or committing on the shared primary, repeat the consultation step for the shared git
transaction surface and the advisory commit queue
(`pnpm agent-tools:commit-queue -- list`). If a fresh queue entry is
ahead of yours, coordinate rather than racing the index. If no fresh
`git:index/head` claim exists, register a short-lived claim entry under
`claims[]`:

```json
{
  "claim_id": "<uuid-v4>",
  "agent_id": {
    "agent_name": "<name>",
    "platform": "<platform>",
    "model": "<model>",
    "session_id_prefix": "<prefix>"
  },
  "thread": "<thread-slug>",
  "areas": [
    {
      "kind": "git",
      "patterns": ["index/head"]
    }
  ],
  "claimed_at": "<iso-8601-now>",
  "freshness_seconds": 900,
  "intent": "Stage and commit <summary>.",
  "notes": "Pathspecs: <paths>; gates: <state>; peer claims: <summary>."
}
```

Append a shared-log entry when the claim opens, then use
`pnpm agent-tools:commit-queue --` to enqueue the intended file bundle before
staging, record the staged-bundle fingerprint after staging, verify exact
ownership before `git commit`, and clear the queue entry after success. If
another fresh `git:index/head` claim exists, coordinate rather than racing the
git lock.

The queue verifies the staged bundle. The real pre-commit hook still checks the
whole working tree; if it fails, fix small whole-tree issues immediately or
abandon the queue with a named highest-priority recovery plan for larger
breakage.

Claim, heartbeat, close, stale-archive, and commit-queue mutations should use
the collaboration-state transaction helper, directly or through the commit
skill:

```bash
pnpm agent-tools:collaboration-state -- claims open|heartbeat|close|archive-stale ...
```

## At session close

The claim of an open pull request the session opened or shepherds stays
active until the pull request merges (`start-right` §Closeout
Contract (`references/closeout.md`)). For every other claim, write durable closure history, then
remove your active entry:

1. Copy the active claim into `closed-claims.archive.json`.
2. Add `archived_at` plus `closure.kind: "explicit"`,
   `closure.closed_at`, `closure.closed_by`, `closure.summary`, and at
   least one `closure.evidence[]` reference.
3. Remove your entry from `active-claims.json`.

If the owner closes a claim on an agent's behalf, use
`closure.kind: "owner_forced"` and cite the owner direction. Crashed
sessions whose claims never close are handled by the graduate
stale-claim audit with `closure.kind: "stale"`. The agent is not stranded
by a peer's failure to close.

## Why this rule exists

Three observed instances of parallel-track gate clashes within 48 hours
(documented in
[`parallel-track-pre-commit-gate-coupling`](../memory/collaboration/parallel-track-pre-commit-gate-coupling.md))
demonstrated that full-repo pre-commit gates couple parallel agent sessions:
one agent's WIP breaks gates against another agent's pristine staged work.
The reactive discipline (*"surface, don't fix or bypass, route to owner"*)
is now well-recorded but does not prevent recurrence.

WS0 of the
multi-agent-collaboration-protocol
plan installed the shared communication log — now treated as a generated
read model from immutable comms events — that any agent can read for "what
has been happening here recently?" WS1
(this rule) crystallises the active-area signal into a queryable structured
registry. The rule converts a discoverable convention into an active,
always-applied tripwire at session open — the same conversion
[`register-identity-on-thread-join`](register-identity-on-thread-join.md)
applies to identity rows.

This rule is the second tripwire in the agent-collaboration family. The first
is [`use-agent-comms-log`](use-agent-comms-log.md) (append on intent); this
rule structures the *area-of-work* signal so subsequent agents do not have to
read free-form prose to decide whether their plan overlaps a peer's.

## How to determine which areas you are touching

Enumerate structurally, not from memory:

1. From the chat opener and the landing target in the thread's
   next-session record, name the workstream you are committed to.
2. Read the plan body the landing target points at; list every file path,
   plan slug, ADR number, or workspace it names.
3. Add any incidental areas you anticipate touching (config files,
   adjacent rules, etc.). Add a `git:index/head` area only when you are
   ready to stage or commit.
4. Group the list into entries shaped per the schema's `area` definition:
   `{ kind, patterns }`. `kind` is `files | workspace | plan | adr | git`;
   `patterns` is an array of globs / slugs / numbers.

Over-claim slightly is better than under-claim — the cost of a slightly broad
claim is a peer pinging you to coordinate; the cost of an under-claim is a
silent overlap.

**A clean survey is a snapshot, not a lock** (2026-08-19). Between one seat's
worktree survey and its action, a parallel seat under the same owner word
preserved and PR'd one of the surveyed trees. Register or broadcast the scope
BEFORE a sweep starts — not after its first finding — and re-read the surface
immediately before acting on it.

## Claim entry schema

The authoritative schema is
[`active-claims.schema.json`](../../agent-tools/src/collaboration-state/schemas/active-claims.schema.json).
Every entry carries: `claim_id`, `agent_id` block (PDR-027 identity), `thread`
slug, `areas` array, `claimed_at`, `freshness_seconds` (default 14400 = 4
hours), optional `heartbeat_at`, `sidebar_open` (whether a sidebar is
open against the claim), `intent` prose, and optional `notes` (a legacy
`intent_to_commit` pointer may survive on pre-MCP-612 rows; no live writer
sets it — queue linkage is the store entry's own `claim_id`). Commit-window claims normally use
`areas.kind: "git"` with `patterns: ["index/head"]` and
`freshness_seconds: 900`.

**Single-level claim model**: there is no `exclusive` vs `advisory` field.
All claims are advisory; strength of signal is communicated via the `intent`
prose (`"atomic refactor in progress, please coordinate"` vs `"routine edits,
ping me if you also touch this"`). WS5 evidence may motivate a strength
gradient as a refinement amendment.

## Bootstrap fast-path

If `active-claims.json` contains no entries other than your own and the
comms log shows no live peer, the session is solo: record your claim and
proceed without broadcasts (`use-agent-comms-log` §Scale ceremony to the
audience).
Solo sessions pay the protocol's minimum overhead — two reads (the
registry and the comms log), one write (the claim) — not the full
coordination cycle.

## Self-application

The session that installs this rule MUST itself register a claim covering
the WS1 implementation slice in `active-claims.json` *before* staging the WS1
commit, then close the claim in the same atomic commit. The first claim entry
is the WS1 author's own claim; the WS1 commit demonstrates the surface
end-to-end against itself.

## Related surfaces

- [`agent-collaboration.md`](../directives/agent-collaboration.md) —
  agent-to-agent working model and channel taxonomy.
- [`active-claims.schema.json`](../../agent-tools/src/collaboration-state/schemas/active-claims.schema.json)
  — active-registry schema authority.
- [`closed-claims.schema.json`](../../agent-tools/src/collaboration-state/schemas/closed-claims.schema.json)
  — closed-claim archive schema authority.
- `active-claims.json` —
  active registry.
- `closed-claims.archive.json`
  — durable closure-history surface for explicit, stale, and owner-forced
  claim closure.
- [`conversation.schema.json`](../../agent-tools/src/collaboration-state/schemas/conversation.schema.json)
  and [`conversations/`](../state/collaboration/conversations/) —
  decision-thread, sidebar, and joint-decision contract and examples.
- [`escalation.schema.json`](../../agent-tools/src/collaboration-state/schemas/escalation.schema.json)
  and [`escalations/`](../state/collaboration/escalations/) — owner-facing
  unresolved case records.
- [`use-agent-comms-log.md`](use-agent-comms-log.md) — shared-communication-log usage
  rule; sibling tripwire on intent declaration.
- [`respect-active-agent-claims.md`](respect-active-agent-claims.md) —
  scope-discipline rule that this registration rule operationalises.
- [`register-identity-on-thread-join.md`](register-identity-on-thread-join.md)
  — sibling tripwire on identity rows.
- [`collaboration-state-conventions.md`](../memory/operational/collaboration-state-conventions.md)
  — operational guide to state lifecycle and trusted-agents threat model.
- [PDR-027](../practice-core/decision-records/PDR-027-threads-sessions-and-agent-identity.md)
  — agent identity schema, reused inside claim entries.
- [PDR-029](../practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md)
  — Family-A Class-A.2 tripwire pattern.
