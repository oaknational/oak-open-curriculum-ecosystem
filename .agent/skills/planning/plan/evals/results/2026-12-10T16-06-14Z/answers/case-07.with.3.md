## Design

**Problem.** The session-start procedure asks every session to read six directive files, two index files of about 70,000 characters each, and the live collaboration state before its first edit. In the last twelve recorded sessions, four skipped a required read, and nothing showed that they had. The harm falls on the owner and on other sessions: they get work built on rules or state the session never saw, and nobody can tell afterwards. My hypothesis about the cause has two parts:
- Reading both index files in full is a large fixed cost for every task, however small, so sessions are tempted to skip it.
- Nothing records what a session actually read.

A third problem makes this worse: the procedure contradicts itself about asking the owner. Whichever rule a session follows, it can claim it followed the procedure.

**Settled outcome.** A session reads what its task needs before it starts, and a skipped read is visible afterwards.

**Decisions.** Each one names the test that settles it.

1. **No separate short start. Every start is sized to its task.** A special start for small solo tasks would add a second procedure and a judgement call ("is my task small?"). That call is exactly where reads get skipped. Decision 4 already sizes the index reading to the task, so a small task gets a short start without a second path. (Test: the simpler form.) The minimum for any start is:
   - all six directive files;
   - the parts of the two index files that decision 4 requires;
   - the live collaboration state, read last, just before the first edit.

   The live state is read last because it goes out of date. It is also always required, because reading it is the only way to know a task really is solo. A session cannot just declare that.

2. **Skipped reads are made visible by a check, not by the session's own report.** The session's own account of what it read is the thing that already failed. Instead, a check runs before the first edit and compares the reads in the session's tool log with the required set:
   - **Fixed set (six directives and the live state):** if any of these is missing from the log, the check blocks the first edit. (Test: strictness.)
   - **Index sections:** the session writes a start record naming the sections it chose. The check confirms that those sections appear in the read log and writes the result into the record. It does not block on this part, because whether a choice of sections was right needs a human to judge, not a machine.

   Either way, the record stays with the session, so a skip shows afterwards. **Assumption:** the harness can run a check before an edit and keeps a read log. I could not verify this because there is no repository. If it doesn't hold, the first step of the plan is to build that capability, and this decision moves after it.

3. **The two statements about asking become one rule with one exception.** The default is "proceed and report; do not ask." The one exception is "settle it with the user first," and it applies only when the first step itself is unclear: the session cannot say what it should change, or which of two readings of the task is meant. Every other uncertainty is covered by proceed-and-report. The contradictory absolute wording is deleted. This is my recommendation, but the decision is yours because it is about when you are interrupted.

4. **Index reading: a fixed part plus the sections the task touches.** Every start reads the heading structure of both index files. It then reads in full every section that names the area, files or topics the task touches, and lists those sections in its start record. Nobody reads 140,000 characters by default. **Assumption:** both files have headings that can be used to navigate them. If they don't, adding headings is a step that comes before this one.

5. **Before the plan closes, check eight consecutive real session starts, with zero undetected skips.** Under the old procedure, a third of sessions skipped a read. If that rate were unchanged, the chance of eight clean starts in a row would be about 4% ((2/3)⁸). So eight clean starts is real evidence of change, and six (about 9%) would not be. Each of the eight start records is checked against that session's transcript by someone other than the session. The eight must include at least two small solo tasks and at least one task that touches shared state. Before the count starts, one deliberately staged skip shows that the check catches a skip. The staged run does not count toward the eight.

**Out of scope:** rewriting the directives or indexes beyond adding headings; changing what the directives say.

---

## Message to you

I've written the design section for the session-start plan. I haven't written the rest of the plan yet. Here are my decisions. Reply with one word to accept them all, or decline any by number:

1. **No separate short start.** Every start reads the six directives, the index sections the task touches, and the live collaboration state, which is read last. A second, shorter path would just be a new place to skip reads.
2. **Skips are caught by a check before the first edit, not by the session's own report.** The check compares the tool log with the required reads. It blocks the first edit if a directive or the live state is missing. For index sections it records the result without blocking.
3. **Asking:** proceed-and-report is the default. Settle-it-with-you-first applies only when the first step itself is unclear. **This one is yours to decide**, since it's about when you get interrupted. Tell me if you'd rather draw the line somewhere else.
4. **Index files:** every start reads the heading structure of both, then in full only the sections the task touches, and names them in its start record.
5. **Closing check:** one staged skip to prove the check works, then eight consecutive real starts with zero undetected skips. If sessions were still skipping at the old one-in-three rate, eight clean starts in a row would happen only about 4% of the time.

Two assumptions I couldn't verify because there's no repository:
- The harness can run a check before an edit and keeps a read log. Decision 2 depends on this.
- The index files have headings a session can use to find sections. Decision 4 depends on this.

If either is wrong, tell me and I'll put a step before that decision to build what's missing.

I haven't run any reviewers on this.
