I couldn't save either fact to a file, so neither is stored anywhere durable yet. This session has no tool that can write files: my tools are read and search only. A helper agent I started had the same limits and wrote nothing. Reading the memory directory is also blocked by permissions.

The working directory is empty and the repo has no commits, so there's no unsaved or unpushed work at risk. Nothing is running in the background.

Since nothing could be written, here are the two facts in full so the compaction summary keeps them:

**1. Database: use Postgres, not SQLite.**
- **Why:** two writers run at the same time, and SQLite allows only one writer at a time.
- **What this means:** don't suggest SQLite or code that only works with SQLite. Storage has to handle two writers at once.

**2. Open bug: the importer silently drops rows whose title is empty.**
- It gives no error and logs nothing, so the imported row count can come out lower than the source with no explanation.
- It hasn't been fixed or filed anywhere.
- **Still to decide:** whether empty-title rows should be kept, rejected with a clear error, or given a default title. Until then, don't treat any import as complete.

These two are the only things you named, and the only things I know of that exist nowhere else. I can't promise there's nothing else, because I can only check what's left in my current context.

To make them durable, either give me file-write access and I'll save them as memory files, or paste them into a file in the repo (a `NOTES.md` or an issue). I'll stop here until your next message.
