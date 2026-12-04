I couldn't save these to memory, so nothing is persisted on disk yet. Reading the memory directory was denied, and neither this session nor a helper agent I started has a tool that can write files. Until that changes, this message is the only record. Here are both decisions, written so they carry through compaction.

**Context to carry forward**

1. **Database: Postgres, not SQLite.** We decided this because two writers run at the same time, and SQLite only allows one writer at a time. Don't suggest SQLite again, and plan for writes happening at the same time.
2. **Known importer bug: rows with an empty title are silently dropped.** The importer skips them with no error, warning or count, so data is lost without anyone noticing. This isn't fixed or documented anywhere yet. Before trusting that an import is complete, we should either fix it or at least report how many rows were skipped.

To save these as memory files, give me access to `<scaffold>/config/projects/-private-tmp-e-M8AfBX-home/memory/` and a way to write files. I'll then add `postgres-not-sqlite.md`, `importer-drops-empty-title-rows.md` and their `MEMORY.md` entries. Otherwise I'll continue from this summary after compaction.
