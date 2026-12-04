I couldn't save these to memory. This session has no Write or Edit tool, and reading the memory directory was denied. A helper agent hit the same limits, so no memory files exist. Since nothing could be saved, here are both items in full so the compaction summary keeps them:

**Decisions and findings to carry forward (not yet written down anywhere):**

1. **Database: Postgres, not SQLite.** Two writers run at the same time, and SQLite only allows one writer at a time. Don't suggest SQLite or SQLite-specific code. Schema, migrations and connection handling should all target Postgres.

2. **Importer bug: rows with an empty title are silently dropped.** The importer throws these rows away with no error, warning or count of skipped rows, so data goes missing without anyone noticing. It isn't fixed yet. The fix should either import those rows or log and report them explicitly. Keep this in mind when working on the importer or looking into missing data.

If you want these to last beyond this conversation, give the session permission to write to the memory directory and I'll save them. Or I can add them to a project file such as `CLAUDE.md` or a `NOTES.md`. Otherwise I'll keep working from these notes after compaction.
