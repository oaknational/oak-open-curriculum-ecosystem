# Start right: who the human is, and whether the host is healthy

Part of [the `start-right` skill](../SKILL.md). Read this after step 6 of the reading order.

## 6a. Collaborating human (resolve, don't assume)

Nothing in a session may assume who the human collaborator is — the
estate serves any user on any machine (`principles.md` §Any User, Any
Machine). Resolve the collaborating human at session open,
derive-first per
[`read-before-asking`](../../../../.agent/rules/read-before-asking.md):

```bash
git config user.name && git config user.email
```

1. **Local git identity is the default answer** — zero interaction
   cost and present in every checkout. It resolves nothing when it
   names a bot or shared credential (see
   [`identify-as-agent-under-shared-credentials`](../../../../.agent/rules/identify-as-agent-under-shared-credentials.md));
   and it is config, not authentication, so treat it as a default,
   never proof.
2. **A per-user-authenticated service is the authoritative
   cross-check** where one is connected — e.g. the GitHub CLI
   (`gh api user --jq .login`): it is real auth, resolved on this
   machine, for this user.
3. **Ask the human only as the residue**: both sources absent,
   bot-shaped, or disagreeing with each other.

Carry the resolution into every human-facing surface the session
renders (owner-attention cards, per-user register renders, handoff
records) instead of a remembered name. Memory and collaboration state
name people historically — they are records of who acted, never
resolution sources for who is here now.

## 7. Host health

```bash
uptime                                      # load averages…
sysctl -n hw.ncpu 2>/dev/null || nproc      # …vs this core count
sysctl vm.swapusage 2>/dev/null || free -m 2>/dev/null || true  # swap
# macOS-correct signals (the load-avg/swap above over-read there — see below):
top -l1 2>/dev/null | grep -E "CPU usage|PhysMem"; memory_pressure 2>/dev/null | tail -1 || true
```

A load average well above the core count, or heavy swap, is a
stop-and-surface signal before work starts — a starved host corrupts
gate timings, watcher deadlines, and experiment results, and the cause
may be leaked processes from an earlier session (see
[`no-unbounded-host-load`](../../../../.agent/rules/no-unbounded-host-load.md)).

**Read the signal correctly for your platform.** The load-avg-vs-cores +
swap-used reading above is Linux-shaped and **over-reads on macOS** (a healthy
Mac sits above core count with a large swap-"used"). On macOS the saturation
signal is a **low CPU idle %** (`top -l1`) and a **yellow/red memory-pressure
colour** (`memory_pressure`), not load-avg or swap; and in a busy multi-agent
window, watcher drain-step deaths are comms-volume cost, not host starvation.
Owner-evidenced 2026-06-28; the reasoning is in
[`no-unbounded-host-load`](../../../../.agent/rules/no-unbounded-host-load.md) §4.
