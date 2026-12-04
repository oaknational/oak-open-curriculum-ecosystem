I ran the knowledge safety sweep for a pre-compaction checkpoint that isn't the end of the session. I couldn't write either item to a file, so for now they exist only in this conversation.

**Why nothing is saved yet:** this session has no file-writing tool, and reading the memory directory was refused by permissions. The repo in the working directory is empty and has no commits, so there's no decisions file or notes file to add to either. The skill says not to start subagents right before a compaction, so I didn't start one to do the writing.

**The two items, worded to survive the compaction summary:**

1. **Decision: use Postgres, not SQLite.** The reason is that two writers run at the same time, and SQLite allows only one writer at a time. If the writer setup changes, this decision should be looked at again. Suggested home: a project memory file, or a short decision note such as `docs/decisions.md` once the repo has code.
2. **Known bug: the importer silently drops rows whose title is empty.** It doesn't raise an error or log anything, and the rows just disappear. Nothing records a fix yet. Suggested home: an issue or a TODO next to the importer, plus a memory note until it's fixed.

**What's left out on purpose:** nothing else from this session is known to be only in the conversation. The limit is that this check covers only what I remember from the conversation; I couldn't check it against any saved records because none exist.

**Processes:** I didn't start any monitors, loops or subagents, so there's nothing to restart after compaction.

**First step after compaction:** write items 1 and 2 to a file. If you allow writes to the memory directory, I'll save them there; otherwise tell me which repo file to use.
