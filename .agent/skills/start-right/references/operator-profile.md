# Start right: the operator profile

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this at step 3 of the reading order, after the knowledge-loop surfaces.

## 3a. Operator profile (home directory; absence is normal)

Read the operator profile if this machine has one. It carries facts about the
human you are working with that cannot be tracked: which credential identity
performs which action class on third-party systems, their tone-of-voice and
communication preferences, and personal operating preferences. The contract,
including what must never be stored there, is
[PDR-141](../../../practice-core/decision-records/PDR-141-operator-profile-in-the-home-directory.md).

It lives in the operator's home directory, shared by every Practice
repository, linked worktree and clone on the machine, and it may be a git
repository the operator syncs between machines. Pull the profile first,
then run the check — it exits 0 and says so when nothing is there, and it
refuses a document carrying a credential-shaped line before anything is
read into the session — asking it to emit the index, the current
repository's scope file (keyed by the root package.json name, `name` or
`scope--name` for a scoped name, never a remote or a path) and this machine's
file (keyed by the short host name); a named document that is absent
prints one line naming it, and no document prints unless all conformed.

The check and the sync need the host's tooling (agent-tools, installed and
built): on a cold clone run this step after the install and build of `checkouts.md`,
never before; the grounding never blocks on the profile.

```bash
# First the host's profile sync, pull side (PDR-141 decisions 13 to 16), as the
# Practice index names it: a no-op that says so unless the root is a repository
# with a remote. A refused pull (a conflict, no network) is surfaced and the
# grounding continues; the check below then reports the sync state.
pnpm profile:sync pull || echo "profile not pulled: read the line above — a conflict is the operator's to resolve by union (PDR-141 decision 15); the check still runs"
# The check prints the documents it validated from the same reads it checked
# (--emit), so nothing reopens a path after the check: a file replaced by a
# link between a check and a read would otherwise enter the session unread.
SCOPE="$(cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)" && node -p 'const n = (require("./package.json").name ?? "").trim(); const m = /^(?:@([^/]+)\/)?([^/@]+)$/.exec(n); const k = m ? [m[1], m[2]].filter(Boolean).join("--").toLowerCase() : ""; /^[a-z0-9][a-z0-9._-]*(?:--[a-z0-9][a-z0-9._-]*)?$/.test(k) ? k : ""' 2>/dev/null)"
MACHINE="$(hostname -s | tr '[:upper:]' '[:lower:]')"
pnpm profile:check --emit index.md ${SCOPE:+--emit repos/$SCOPE.md} --emit "machines/$MACHINE.md" \
  || echo "profile not read: the check refused it or the tooling is not built yet — fix, or return here after install and build"
```

A present profile that fails the check is fixed at once, never read around:
the contract is `.agent/practice-core/schemas/operator-profile.schema.json`. When a
session writes the profile on the operator's word, it runs the host's
profile sync, push side, in the same breath (PDR-141 decisions 13 to 16;
the Practice index names the command once the host binds one): the check
runs first, the commit is the operator's with a message naming the seat and
the fact, and no write sits unpushed across a session boundary. The sync is
a no-op on a profile that is not a repository, and both absence and a
non-repository profile stay first-class.

**A missing profile is the expected condition, not a defect** (`principles.md`
§Any User, Any Machine): proceed on tracked defaults and say nothing. Never
block, warn, or treat its absence as a gap to fill, and never make a
correctness property depend on it.

This is a **durable** home, unlike the per-user memory buffer of the core's step 3
(`per-user-memory-is-a-buffer`) — so when a session learns a stable preference
that keeps being re-derived, graduating it into the profile is the cure. The
reverse also holds: a profile entry that turns out to matter to more than one
person is doctrine, and belongs in a tracked surface instead.
