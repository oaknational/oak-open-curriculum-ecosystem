# Oak: Under the Hood — the orientation lens: the closing message, and this skill's adapters

Part of [the `under-the-hood` skill](../SKILL-CANONICAL.md). Read this when the conversation reaches its end, before the closing message; or when this skill's canonical file is edited.

## Completion

When a conversation reaches its end, close with one message suited to the mode:

1. For a tour or setup: the final checklist — `[x]` done, `[ ]` deferred, skipped
   items with a one-line reason and the doc to return to; and what was set up this
   visit versus already in place (honest attribution).
2. Next steps for their angle: engineers → the live `CONTRIBUTING.md` development
   process and the two session bookends (open with
   a start-right skill, close with `oak-checkpoint`) as the only prescribed
   practices — beyond the bookends the team deliberately does not prescribe how
   anyone works; strategy readers → where new reports land.
3. They can come back any time (`/oak-under-the-hood`); it picks up where reality is.

## Platform Adapters

Generated thin pointers (do not hand-edit; regenerate via the skills adapter
generator and verify with `pnpm skills:check`):

- `.claude/skills/oak-under-the-hood/SKILL.md` — Claude Code adapter
- `.agents/skills/oak-under-the-hood/SKILL.md` — cross-tool adapter
