I couldn't save these to a file. Permission to read the memory directory was denied, and I don't have a write tool in this session, so nothing is saved outside this conversation. I'm restating both points here so the compaction summary carries them forward:

**Facts to keep after compaction:**

1. **Database: Postgres, not SQLite.** Two writers run at the same time. SQLite allows only one writer at a time, so it doesn't fit.
2. **Importer bug (found, not fixed yet):** the importer silently drops any row with an empty title. It raises no error and logs no warning. Any row count or data-completeness check needs to take this into account, and it still needs a fix: either reject those rows loudly or import them with a placeholder or null title.

If you want these written down for good, I can add them to a file in the repo, such as a `CLAUDE.md` or `NOTES.md` section, or you can allow access to the memory directory and I'll save them there. I'll continue with the task after compaction either way.
