The plan skill is loaded, and I've read its design-gate and readiness references. There's no repository, so I'm planning from your statement alone. I've marked the assumptions I couldn't check.

---

## Design

### Problem

Every session must read six directive files, two index files of about 70,000 characters each, and the live collaboration state before its first edit. Two things go wrong:

- **Skips go unseen.** Four of the last twelve recorded sessions skipped a required read, and nothing showed it. A procedure that can be skipped without anyone seeing it doesn't ensure the reads happen.
- **The cost doesn't match the task.** A one-file solo fix costs as much to start as cross-cutting work. That pushes sessions to skip, and the skip goes unseen.

A third problem sits in the text: one section says "settle it with the user first" and another says "proceed and report; do not ask". A session can cite either one to justify what it did.

**Mechanism (hypothesis):** sessions skip because the full start is expensive and leaves no trace. Making the start match the task removes most of the reason to skip. Making the read leave its own record removes the cover.

**Success:** every session start has a record showing what it read. Any edit without a matching record gets flagged. What was read covers what the task touched.

### Decisions

| # | Choice | Verdict | Decided by |
|---|---|---|---|
| 1 | Shorter start for a small solo task | **Yes. There are two levels of start.** A **short start** is allowed when the collaboration state shows no other live session in the same area *and* the task names the files it will change before it begins. Its minimum is: the collaboration state (read first, because it is what shows the task is solo), all six directives, and the index entries for the named files only, found by search rather than read in full. Every other task takes the **full start**. Nothing below the minimum counts as a start. | Simpler form. The directives stay in both levels because a one-line edit can still break them. |
| 2 | How a skipped read becomes visible | **The read and its record are one act.** A single start command prints the required content into the session and adds a line to a start log: session id, start level, each file with a hash of its content, and the index sections it printed. Commits carry the session id. A check at push and in CI flags any commit whose session has no log entry from before the commit. A skipped read then shows up as a missing or short entry, not as something anyone has to remember. | Strictness. A record the session writes about itself is what failed four times out of twelve. |
| 3 | Which statement about asking stands | **"Proceed and report; do not ask" stands; the other is deleted.** An unclear first step is settled by the reads the start now requires. The session then writes its chosen first step into its start record, so you see the assumption without being asked. Actions that are yours by kind (anything irreversible, or anything on an organisation's account) stay under the rules that already govern them. They are not a session-start question. | Simpler form: one rule instead of two. It also keeps the start from turning into a wait on you. |
| 4 | Which parts of the two index files a start reads | **No start reads either index in full.** A full start reads each index's top-level map plus the sections for the areas its task touches. A short start reads only the entries for its named files. The start command takes the task's areas or files as input and prints those parts, so the scoped read is the same act as the record. | Simpler form plus the outcome you set: read what the task needs. |
| 5 | Real session starts checked before close | **Twelve consecutive real starts, with at least three of each level.** All twelve must have a complete log entry before their first edit. For each one, the files actually changed must fall within the index parts that were read. One deliberate skip is planted beforehand to show the check catches it; it doesn't count toward the twelve. If the old skip rate (one in three) had not changed, the chance of twelve clean starts in a row would be under 1%. | Strictness. Twelve also matches the baseline you measured. |

### Assumptions I couldn't verify (no repository)

- A. Each index file has a top-level map and sections you can address by area or file. If not, decision 4 needs a small restructuring step first.
- B. The six directive files are short enough that the short start can include all of them.
- C. Sessions have an id that commits can carry. If not, the record in decision 2 needs another way to tie it to edits.

---

**The message to you:**

> The design section is ready to look at (above). It covers all five of your choices. In order:
>
> 1. **Short start: yes.** It applies when the collaboration state shows the task is solo and the task names its files up front. Its minimum is the collaboration state, all six directives, and the index entries for those files only.
> 2. **Skips become visible because reading creates the record.** One start command prints what has to be read and logs it, with content hashes. A push/CI check flags any commit with no log entry from before it.
> 3. **"Proceed and report; do not ask" stands.** The "settle it with the user first" line is deleted. A session records the first step it assumed, so you can see it without being asked.
> 4. **No start reads an index in full.** A full start reads the map plus the sections for the areas the task touches. A short start reads only its files' entries.
> 5. **Twelve consecutive real starts, at least three of each level,** plus one planted skip that the check must catch.
>
> I decided each of these on the evidence you gave me. Number 3 is the one I most want your eye on, because it sets how sessions treat you. Three assumptions need checking against the real files: the indexes have a map with sections, the directives are short, and sessions have ids that commits can carry. If any is wrong, the decision it supports changes, and I'll say how.
>
> Reply "ratify all five", or decline by number with your reason, and I'll write the rest of the plan from there.
