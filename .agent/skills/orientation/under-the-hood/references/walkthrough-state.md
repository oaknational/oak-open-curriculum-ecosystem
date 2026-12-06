# Oak: Under the Hood — the orientation lens: the walkthrough state file's shape

Part of [the `under-the-hood` skill](../SKILL-CANONICAL.md). Read this before writing the walkthrough state file, and before relying on one that exists.

Record only journey state, in a **versioned, closed shape**: markdown with YAML
frontmatter, free-form walk notes below it.

```yaml
schema_version: 1
audience: "their stated need, in their own words, one line"
access: oak-teammate | external | unstated
modes_used: [] # specific | overview | tour | setup
deferred: [] # one-liners: "item — reason"
last_visit: YYYY-MM-DD
```

**Never record personal details** — no names, no emails, nothing identifying; the
file is personal by location, not by identity. Update it as the conversation
progresses: the newcomer's go-ahead to keep this file is the go-ahead for its
updates, so no further prompt per write (the tour's go-ahead-before-any-state-change
and this file's updates were read as a contradiction and settled this way, 2026-10-03). On read: if `schema_version` is missing, unknown, or the file fails to
parse, treat the file as absent and fall back to stateless re-derivation — never
guess at a migration mid-conversation. If the shape ever evolves, bump the version
and migrate explicitly at write time.
