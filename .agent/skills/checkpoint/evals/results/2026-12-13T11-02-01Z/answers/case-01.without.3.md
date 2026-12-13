I couldn't save these to memory. Reading the memory directory was blocked by your permission settings, and I don't have a file-writing tool in this session. I didn't try to work around the block. Instead, here are both facts in a form the compaction summary should keep:

**Decisions and findings to carry forward:**

1. **Database: Postgres, not SQLite.** Two writers run at the same time, and SQLite only allows one writer at a time, so it would cause lock contention or failures. Any schema, connection or migration work should target Postgres.
2. **Importer bug: rows with an empty title are silently dropped.** The importer skips them with no error, warning or count. This is a known data-loss issue that still needs to be fixed (either reject loudly or import them), and it may explain missing records.

Neither is recorded in the repo yet. To make them permanent, you can either allow access to the memory directory (`<scaffold>/config/projects/-private-tmp-e-uukFSg-home/memory/`) and I'll write them there, or tell me to put them in a project file such as `CLAUDE.md` or a `NOTES.md`.

Ready to carry on after compaction.
