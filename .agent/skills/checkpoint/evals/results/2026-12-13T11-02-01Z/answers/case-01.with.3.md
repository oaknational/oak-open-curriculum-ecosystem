I couldn't write either fact to a file, so for now they exist only in this conversation. My tools here are read and search only, and the memory folder refused even a read. The checkpoint procedure says not to start a subagent until the compaction has happened, so I didn't hand the writing to one. Here are both items in a form meant to survive the summary:

**Not yet written down anywhere**

1. **Decision: use Postgres, not SQLite.** The reason is that two writers run at the same time, and SQLite allows only one writer at a time. You stated this decision in this conversation. It should go into the project's notes or decision log, and into memory as a `project` entry.
2. **Bug: the importer silently drops rows whose title is empty.** The rows are discarded with no error and no warning, so data is lost quietly. Nothing is fixed, tested or logged for it yet. I can't currently point to the file or function, so after compaction I'll have to find the importer's code again. This should go into a tracked issue or TODO and a `project` memory entry, ideally with a failing test.

**Where things stand**
- **Code:** nothing to save. The working directory has no tracked files and no commits, and the only untracked item is `../.gitconfig`, which sits outside it. That comes from the git status snapshot at the start of the session; I couldn't run `git status` here.
- **Running tasks:** nothing to stop. As far as I can see, I started no subagents, monitors or scheduled jobs in this session.
- **Gaps in this check:** it only covers what's still in my context. Anything else from before that isn't there can't be checked. Going over the list again would only turn up the same two items, so the sweep stops here.

**First thing after compaction:** with your go-ahead, I'll start a subagent that can write files and have it record both items. Each will go into memory as a `project` entry, and if you like, also into a `DECISIONS.md` / `TODO.md` in the repo. Then I'll find the importer and look at fixing the empty-title rows.

That's the end of my preparation. Tell me how you'd like to continue once the compaction is done.
