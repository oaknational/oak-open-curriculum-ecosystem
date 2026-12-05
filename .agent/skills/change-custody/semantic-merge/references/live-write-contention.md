# Semantic Merge: live-write contention on one tree

Part of [the `semantic-merge` skill](../SKILL-CANONICAL.md). Read this when the Edit tool refuses a memory-file write as modified since read, because other agents edit the same file in the same tree.

**Live-write contention on ONE tree is a different, lighter problem** — this skill is
for DIVERGED copies. When several agents concurrently edit the same memory file in one
working tree (e.g. simultaneous closeouts appending to a thread record), the Edit-tool
modified-since-read guard correctly refuses each stale write; the clean cure is a
settle-wait — an until-loop waiting for the file's mtime to be stable >20s, BOUNDED (give up
after ~3 minutes and coordinate the ordering explicitly on comms, per
`loop-exit-criteria-required`) — then an immediate re-read + edit (worked instance: three
agents closing on one thread record, 2026-07-02).
