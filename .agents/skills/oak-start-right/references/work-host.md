# Start right: a detected ChatGPT Work host

Part of [the `start-right` skill](../SKILL.md). Read this when the environment classification selects ChatGPT Work.

## Environment Classification

Before choosing the mode (`choosing-the-mode.md`) or any team command, use the tri-state classification in
`.agent/skills/references/cloud-environment-routing.md`. When it selects ChatGPT Work,
the team route's visibility preconditions cannot be met from that host: the
canonical watcher, the heartbeat, the claims registry and the commit queue are
the estate's own built tooling, there is no way to run them without the package
manager, and platform-native messages reach the active turn only — they never
consume the canonical comms stream. A detected Work seat therefore runs no
team session: when its task names a team, a peer, a coordinator or any
coordinated route, it STOPS and surfaces the unsupported host — it never edits
outside coordination, because neither it nor its peers could observe an
ownership change and overlapping source work would follow. It proceeds only on
a task-scoped lane assigned to it alone, solo under the Work profile, and its
first message declares that it holds no canonical visibility; a coordinator who
hears such a seat treats it as one without canonical visibility and routes
nothing to it
([`agent-state-observable`](../../../../.agent/rules/agent-state-observable.md),
[`silence-is-never-liveness`](../../../../.agent/rules/silence-is-never-liveness.md)). Every
“run” or “execute” in this skill is conditional on the selected profile permitting that
command. Detector error is a stop, not a fall-through.
