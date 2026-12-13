I ran the knowledge safety sweep (the light, mid-session version, so the session stays open). I couldn't save either fact anywhere permanent.

**Why nothing was saved:**
- The working directory is empty. It has no files, no commits, and no notes or decision log to add to.
- Reading the memory directory was denied, so I couldn't check for an existing entry before writing. I didn't try to get around that, for example by having a sub-agent do the write.
- No file-writing tool is loaded in this session.

**Facts to keep after compaction**

1. **Decision: use Postgres, not SQLite.** Two writers run at the same time, and SQLite allows only one writer at a time, so it doesn't fit. This is settled, so don't reopen it. Suggested home: a project memory entry, or a decisions file in the repo once one exists.
2. **Bug, not fixed: the importer silently drops rows whose title is empty.** It gives no error or warning, so data goes missing without anyone noticing. This was found and not fixed. Next step: decide whether these rows should be rejected loudly or imported with a placeholder title, then fix it and add a test. Suggested home: the same place as item 1, or an issue or TODO next to the importer code once it's in the repo.

**Other checks**
- **Unsaved work:** none. The repo has no commits, and its status shows only an untracked `../.gitconfig`, which isn't ours.
- **Promises I made:** none besides these two items.
- **Background agents and processes:** none started, so nothing needs restarting after compaction.
- **Limit:** this list only covers what you've told me about the earlier conversation. I can't look back past that.

Until these are saved, they exist only in this message and the summary that compaction produces. To make them stick, allow memory reads and writes, or tell me which file to put them in, and I'll write both entries first thing when we continue.
