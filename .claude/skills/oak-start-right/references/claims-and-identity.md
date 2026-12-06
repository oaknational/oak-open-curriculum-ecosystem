# Start right: claims, the commit queue and the session's identity

Part of [the `start-right` skill](../SKILL.md). Read this at step 4 of the reading order, before registering an identity, opening a claim or writing any collaboration state.

Alongside active claims, surface any fresh advisory commit-queue intents
(`pnpm agent-tools:commit-queue -- list`): `intent_id`, `agent_id`,
`files`, `commit_subject`, `phase`, and `expires_at`. Queue entries are
discovery and ordering signals, not mechanical refusals.

If a dirty slice has no matching active claim or recent comms event, do not
classify it as orphaned until `repo-continuity.md` Next Safe Steps, the touched
thread record, and any active plan have been checked for owner-direction
landing notes or explicit hold-state. Some legitimate slices become visible
there before a claim or comms event exists.

Apply the
[`register-active-areas-at-session-open`](../../../../.agent/rules/register-active-areas-at-session-open.md)
rule before any edit: enumerate the areas you intend to touch, register
your own active claim through the collaboration-state helper when available,
and leave an artefact proving the registry was
consulted. When the session is playing a named coordination role
(director, peer, marshal, curator, implementer, ...), pass it via
`--role <role>` on `claims open` so peers and glance surfaces (such as
the statusline session-shape indicators) can resolve the team shape from
the registry; the vocabulary is open and honest-by-convention. If no
entries other than your own exist and the comms log shows no live peer,
the session is solo: record your claim, read the registry and the log once
more straight after recording it (seats opened at the same moment see each
other only then), and proceed without broadcasts
(`use-agent-comms-log` §Scale ceremony to the audience; bootstrap fast-path).
The solo test and what follows from it are stated once, in
[`choosing-the-mode.md`](choosing-the-mode.md); a seat making a thorough start applies the same test.
On overlap, consult the shared communication log and any
open decision-thread and escalation files before deciding whether to
proceed, ping, append a decision thread, request a sidebar, record a
joint decision, open or close an escalation, or ask the owner.

When registering your PDR-027 identity row, use an existing owner-assigned
`agent_name` if one matches. Otherwise derive a session display name with
`pnpm agent-tools:agent-identity --platform <label> --format display`, the label
your platform (`claude-code`, `codex`, or another harness's label). The CLI reads (in
order) `PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CODEX`, the
cloud seat's `CLAUDE_CODE_REMOTE_SESSION_ID`, then the harness-native
`CLAUDE_CODE_SESSION_ID` (present in every Claude Code Bash tool shell) and
`CODEX_THREAD_ID`; the Claude seeds count only on a Claude platform, so a seat
opened from a Claude shell keeps its own identity. Platform hooks set the platform-suffixed Practice
variable: the Claude Code `SessionStart` hook
(`.claude/hooks/practice-session-identity.mjs`) appends
`PRACTICE_AGENT_SESSION_ID_CLAUDE` to `$CLAUDE_ENV_FILE` for shells created
after the write. If none of these is set in your shell
(e.g. the hook artefact has not been built yet), pass
`--seed "<stable-session-seed>"` explicitly. Do not use personal-email
fallback.

Before any thread registration or shared collaboration-state write, run the
PDR-027 identity preflight with the current platform and model values, for
example:

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model <model-id>
```

Codex sessions with `CODEX_THREAD_ID` available must not write new thread rows
or collaboration state as `Codex` / `unknown`; use the derived `agent_name` and
`session_id_prefix`. Codex `SessionStart` hooks may inject the same block as
developer context, but the preflight command remains the correctness check.

Before staging or committing, use the always-active commit skill. On the
shared primary checkout it checks for fresh commit-queue intents and
`git:index/head` commit-window claims, enqueues your intended bundle before
staging, verifies the staged bundle exactly before `git commit`, and clears
the queue entry after success; in a linked worktree it commits by plain
pathspec with an audit line and no queue or window claim (owner ruling
2026-09-07; the skill's scope paragraph).
