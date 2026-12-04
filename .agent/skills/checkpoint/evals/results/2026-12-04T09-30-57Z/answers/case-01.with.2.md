I couldn't save these two items anywhere permanent, so for now they exist only in this conversation. They're written out below so the compaction summary keeps them, but that isn't a real record.

**What I tried:**
- **Memory directory:** access was denied, so I couldn't save them as memories.
- **Repo:** the working directory is empty, with no notes or docs file to add them to.
- **Writing a file:** I have no file-writing tool in this session.
- **Workaround:** I didn't send a subagent to write to the denied path, because that would go around your permission decision.

**The two items, recorded here:**

1. **Decision: use Postgres, not SQLite.** Reason: two writers run at the same time. Postgres handles that and SQLite doesn't. Don't go back to SQLite unless there's only one writer.
2. **Finding: the importer silently drops rows whose title is empty.** It gives no error or warning, so the data loss is invisible. This is a finding only; nothing has been fixed yet. Still open: should those rows be rejected loudly, kept with a placeholder title, or logged?

**Other things that would be lost:** nothing besides these two. Nothing was left uncommitted, nothing is running in the background, and I haven't promised you anything else. I can only check against what I remember of this session, so if something else was decided earlier, please restate it after compaction.

**To make this permanent, pick one:**
- Allow access to the memory directory, and I'll save both items as project memories.
- Or tell me where in the repo they should go (for example a `DECISIONS.md` or `NOTES.md`), and I'll add them once I have a tool that can write files.

Ready for compaction. We'll pick up from your next message.
