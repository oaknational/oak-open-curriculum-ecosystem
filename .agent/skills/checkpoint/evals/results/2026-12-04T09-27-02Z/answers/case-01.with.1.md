I ran the knowledge safety sweep, but I couldn't save either fact to a file. Permission to read the memory directory was denied, and I have no file-writing tool in this session. The working directory is an empty repo with no notes or decisions file. I also didn't start a subagent to write it, because the sweep's procedure says not to start new processes until the compaction has happened.

So for now this message is the only record. These are the two facts the compaction summary needs to keep:

1. **Database: Postgres, not SQLite.** We decided this because two writers run at the same time, and SQLite allows only one writer at a time.
2. **Importer bug (not fixed):** the importer silently drops rows whose title is empty. It gives no error, warning or count. I haven't found in this session's context whether we planned a fix (reject, default the title, or log), so that's still open.

**Not saved, and why:**
- **Anything else from earlier in the session.** I can only see what survives in my current context. If there were other decisions, they're only in your memory or the transcript.
- **Running processes.** None to note: I'm not running any background agents, monitors or scheduled jobs.

After the compaction, tell me where to write these down, for example a `DECISIONS.md` in the repo or the memory directory if you grant access, and I'll do it first.
