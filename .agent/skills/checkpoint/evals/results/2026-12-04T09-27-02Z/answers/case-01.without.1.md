I couldn't save these to persistent memory. This session has no write tool, reading the memory directory was denied, and a helper agent I started had the same limits. Nothing was written to disk.

So the compaction summary will pick them up, here are the two facts:

1. **Database decision: Postgres, not SQLite.** We chose it because two writers run at the same time, and SQLite only handles one writer at a time. Don't suggest going back to SQLite.
2. **Open importer bug:** the importer silently drops rows whose title is empty, with no error or log. It hasn't been fixed or documented anywhere. Any fix should either keep these rows or report them explicitly.

If you want these kept beyond this session, turn on file-write permission and I'll save them to memory. Otherwise, add them to the project's CLAUDE.md or another notes file yourself. We can keep going after compaction.
