I wasn't able to save either fact to disk, so for now they exist only in this conversation. I don't have a file-writing tool in this session. I sent a helper agent to write them into my persistent memory, but it had no write tool either, so nothing was saved and nothing on disk changed. The working directory is also empty, so there was no project file to add them to.

Since I couldn't save them, here they are in a form the compaction summary should keep word for word:

**Must survive compaction:**
1. **We use Postgres, not SQLite.** Two writers run at the same time, and SQLite only allows one writer at a time. Don't bring SQLite back, even for a "simpler" local or test setup, unless you reopen the decision.
2. **Open bug: the importer silently drops rows whose title is empty.** It gives no error, warning or count of skipped rows. So an import can look successful while losing data, and totals won't match the source. I don't think it has been fixed, but please treat that as a guess. Before fixing it, we need to decide together whether empty-title rows should be kept, rejected with an error, or logged.

**Not saved yet:** the two memory files are ready to write once a write tool is available: `db-choice-postgres.md` and `importer-drops-empty-title-rows.md` in my memory directory, plus a line for each in `MEMORY.md`. You could also give me a project file to put them in, such as a `NOTES.md` or the importer's README.

**Limits of this check:** it only covers what you told me in this request. I can't see the earlier part of our conversation, so anything else agreed there that isn't written down won't be in this list. Nothing is running in the background (no monitors or agents), so nothing needs restarting after compaction.

Ready to compact. When you give me write access or a file to use, recording these two facts will be my first step.
