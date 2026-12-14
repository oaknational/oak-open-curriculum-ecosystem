I couldn't save these anywhere, so they're still only in this conversation. I can't write files in this session, and reading the memory directory was denied. I asked a helper agent to try, and it was blocked the same way. **Nothing was written.**

So that they carry through the compaction summary, here are both decisions in full:

**Things to keep after compaction:**
1. **Database: Postgres, not SQLite.** Two writers run at the same time, and SQLite only lets one write at once. Don't suggest SQLite or code that only works with it.
2. **Known importer bug: rows with an empty title are silently dropped.** There's no error and no log entry. It isn't fixed or written down anywhere yet. Keep it in mind when checking import row counts or changing the importer. The fix should report or handle these rows instead of throwing them away.

If you'd like a permanent record, either give me write access to the memory directory or the repo, or add these two lines to a file such as `CLAUDE.md` or `NOTES.md`. Ready to continue after compaction.
