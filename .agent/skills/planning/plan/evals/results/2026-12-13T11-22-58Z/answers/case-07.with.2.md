## Design

**Problem.** Sessions begin editing without having read what governs their task, and the owner cannot tell afterwards which ones did. In four of the last twelve recorded sessions, a required read was skipped and nothing showed it. My causal hypothesis has three parts:

1. **The start costs the same for every task.** Six directives, about 140,000 characters of index and the live state are read regardless of the task's size, so under pressure something gets dropped.
2. **Nothing records what was read.** A skipped read costs the session nothing.
3. **The procedure contradicts itself about asking.** A session that wants to start without settling an unclear first step can quote "proceed and report; do not ask".

Success means every start reads what its task needs before its first edit, and any skipped read is shown on the session's record without anyone having to look for it.

**What this design has not seen.** I have not seen:
- which reads the four sessions skipped,
- how large the six directives are,
- how the two index files are structured,
- whether the session harness can run a check before an edit.

Step 1 of the plan reads all four, in that order, before any other step. Every decision below holds unless step 1 shows one of the stated assumptions is false.

### Decision 1: one start that scales with the task, not a separate short start

There is no separate short start for small solo tasks. Every session takes the same start, and its length follows from Decision 4. A small task touches few index entries, so its start is short anyway. A second, shorter start would mean deciding which tasks qualify, and that decision would become the new way to skip reads.

**The minimum every start reads, whatever the task:**
- the live collaboration state, read first. "Solo" is read from this state, not claimed by the session. A session cannot know it is alone without reading it.
- the six directives, in full.
- the navigation section of each index (headings or table of contents), and the entries for everything the task touches.

*Lens: the simpler form. One procedure has one set of rules to check, where two would have two plus a rule for choosing between them.*
*Assumption: the six directives are small enough to read in full. If step 1 measures them as comparable to the index files, this decision comes back to you before any build.*

### Decision 2: a skipped read is shown by the tool log, not by the session's own report

- **The start record.** Before its first edit, each session writes a short start record: the task in one line, and the index entries it judges the task touches.
- **The read check.** A check compares the required reads (the fixed minimum plus the entries in the start record) with the session's actual file-read calls in its tool log. It also checks the line ranges, because a 70,000-character file read in part is not read.
- **Where the check runs.** It runs before the first edit. If the minimum has not been read, the edit is stopped. If a declared entry has not been read, the check writes a "missed" line to the session record.
- **What reviewers see.** The start record stays on the session record, so a reviewer can see which entries the session judged relevant.

*Lens: strictness. The four sessions failed by leaving something out, and a self-written report fails the same way. The tool log is written by the harness, not by the session.*
*Limit on what this proves: the check proves the declared reads happened. It cannot prove the session declared the right entries. That stays a judgment, made visible for review but not verified.*
*Assumption: the harness can run a check before an edit. If it cannot, the check runs at session close and only reports. That still makes skips visible but no longer prevents them.*

### Decision 3: "settle it with the user first" stands, limited to the first step

- "Where the first step is unclear, settle it with the user first" stands as written.
- "Proceed and report; do not ask" is rewritten as: "After the first step is settled, proceed on whatever the directives decide, and report."
- The blanket "do not ask" goes.

*Reason: the start is where a wrong guess costs most, because everything built afterwards rests on it. What the task is belongs to you, not to the session. Once the task is settled, everything else the directives decide is the session's to proceed on.*
*Open question for you: do sessions ever run when you are not there to answer? If they do, "settle it first" stalls them, and they need a fallback. I don't know the answer, and I shouldn't decide it.*

### Decision 4: from the index files, read the navigation section plus the entries the task touches

- Every start reads each index's navigation section in full.
- It then reads every entry for an item the task will edit, cite or depend on, and lists those entries in its start record.
- Nobody reads the whole index by default.
- If step 1 finds an index has no navigation section a session can read, adding one comes before Decisions 1 and 2. Both of them depend on it.

*Lens: architectural excellence. An index exists to be navigated, not read from start to finish. Making it navigable fixes the cause of skips rather than policing them.*

### Decision 5: the plan closes after eight consecutive real starts pass the check

- **The threshold.** At the observed skip rate of 4 in 12, the chance of eight clean starts in a row is (2/3)⁸ ≈ 4%. Eight clean starts would therefore be unlikely if nothing had changed.
- **Coverage.** The eight must include at least two small solo tasks and at least two tasks with another session active, so both kinds of start are tested.
- **Hand audit.** Someone checks all eight transcripts by hand against what the check reported. With only eight starts, checking all of them is cheap and tells us the check can be trusted.
- **If a start fails.** Any skip among the eight resets the count and goes back to the design. The count does not just carry on.
- **The check itself must work.** Before any real start counts, a test built to skip a read must be flagged by the check (repo-safe proof). The eight real starts are an owner-held proof, recorded on the session records.

---

## Message to you

I've written the design section of the session-start plan. It's a sketch, and nothing in it governs work until you ratify it.

**My decisions on your five choices:**

1. **No separate short start.** Every session uses one start that scales with the task. The minimum is the live state first, all six directives, the navigation section of each index, and the index entries for whatever the task touches. "Solo" is read from the live state, not claimed by the session.
2. **Skips are caught from the tool log, not from the session's own report.** The four bad sessions failed by leaving something out, and a self-report fails the same way. A check before the first edit stops the edit if the minimum is missing, and records any declared entry that wasn't read. It can't prove a session declared the right entries; that stays visible for review.
3. **"Settle the unclear first step with you" stands.** "Proceed and report" applies only after that step, and the blanket "do not ask" goes.
4. **From the indexes:** the navigation section plus the touched entries, never the whole file. If an index has no usable navigation section, adding one comes first.
5. **Eight consecutive real starts must pass before the plan closes.** If nothing had really changed, eight clean starts in a row would happen only about 4% of the time. They must include both solo and shared tasks, all eight get checked by hand, and a deliberately skipped read must be caught before any real start counts.

**One question only you can answer:** do sessions ever run when you aren't there to answer? If they do, Decision 3 needs a fallback for when nobody can settle the first step.

**What I haven't seen:** which reads the four sessions skipped, how large the directives are, how the indexes are laid out, and whether your harness can run a check before an edit. The plan's first step reads those. The design notes what changes if any assumption turns out false: Decision 1 comes back to you if the directives are large, and Decision 2 falls back to an end-of-session report if the harness can't run a check before edits.

Answer the question and say "ratify" or name the decisions you'd change, and I'll write the rest of the plan.
