I couldn't save these to a file. Reading the memory directory was denied by your permission settings, and I have no file-writing tool in this session. I didn't try to get around the denial through a subagent. Instead, here are the two facts in full so they carry into the summary after compaction:

**Decisions and findings so far (not yet written down anywhere):**

1. **Database: Postgres, not SQLite.**
   - **Why:** two writers run at the same time. SQLite allows only one writer at a time, so it doesn't fit.
   - **How to apply:** design the schema, connections and migrations for Postgres. Don't suggest SQLite as a fallback or for local development without bringing this up again.

2. **Importer bug: rows with an empty title are silently dropped.**
   - The importer skips any row whose `title` is empty. It doesn't raise an error, log a warning or count the skipped rows.
   - **Status:** found but not fixed. We still need to decide whether to keep those rows (and allow a null or empty title), reject them with an error, or report them during import.

After compaction I'll carry on with these in mind. If you want them saved permanently, either allow writes to the memory directory or tell me where in the repo to put them (for example `CLAUDE.md` or a `docs/decisions.md`) and enable file writes. I'll add them there.
