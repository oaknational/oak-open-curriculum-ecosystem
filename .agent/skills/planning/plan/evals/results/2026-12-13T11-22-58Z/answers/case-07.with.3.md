# Design section

**Status: sketch. It governs no work until you ratify it.**

## Design

### Problem

- **Gap:** In the last twelve recorded sessions, four skipped a required start read, and none of the records showed it.
- **Who it harms:** You, because work that starts from a partial read looks the same as work that doesn't. It also harms any session that relies on what an earlier session claims to have done.
- **Likely cause (my hypothesis):**
  - The start costs a lot. The two index files alone are about 140,000 characters, and the procedure requires all of it for every task, whatever its size.
  - Nothing checks whether the reads happened.
  - The procedure contradicts itself about asking, so a session can always find a sentence that permits what it already chose to do.
- **Constraints:** Nothing is edited before the start is complete, and the live collaboration state is always read.
- **Success:** A session reads what its task needs before it starts, and a skipped read is visible afterwards.

### Decision 1: A short start for a small solo task
**Verdict:** Yes, but as the minimum of one procedure, not a second procedure. Decision 4 already removes full index reads from every start, so a separate short track would differ from the normal start by almost nothing. Two tracks would also give a session a choice to argue about. (Lens: the simpler form.)

**Every start reads at least:**
1. all six directive files;
2. the live collaboration state, which is the only way a session can know it is working alone;
3. the section map of each index file, plus the index entries for each area the task will touch.

A larger or shared task reads more: the entries for nearby areas, and the handoff notes of any other session in the collaboration state. A task counts as small and solo only when all of these hold:
- the collaboration state shows no other session working in its areas;
- it touches one area;
- it does not change any directive or this procedure.

### Decision 2: Making a skipped read visible
**Verdict:** Visibility comes from a check of what the session actually did, not from what it says it did. (Lens: strictness.)
- **Start record:** Before its first edit, the session writes a short record. It lists the task's areas, each required read with the version it read, and any read it chose to skip, with the reason.
- **Check afterwards:** A check compares that record with the session's recorded tool calls. It flags two things:
  - a required read that is missing from the tool calls;
  - an edit in an area whose index entry was not read.

  The second flag catches a session that understated its scope so it could read less. The result is added to the session's record.
- **Out of scope:** Blocking the first edit until the reads are done. The outcome you asked for is visibility, and a blocking check needs harness work. I've recorded it as a possible next step, not something this plan commits to.

### Decision 3: Which statement about asking stands
**Verdict:** "Proceed and report; do not ask" stands as the default. "Where the first step is unclear, settle it with the user first" is deleted as written and replaced with a narrower rule: **ask before the first step only when the choice belongs to the owner by kind:**
- product or feature scope;
- an action that cannot be undone or that reaches outside the project.

For everything else, the session decides, writes the choice in its start record, and reports it. (Lens: strictness. Two rules that both claim to govern the same moment leave neither of them in force.)

This decision is about how sessions treat you, so it is yours by kind. My verdict needs your word.

### Decision 4: Which parts of the two index files a start reads
**Verdict:** No start reads either index in full. A start reads:
- each index's section map;
- the entries for the task's areas, which the start record names;
- for a shared task, the entries for any area another session is working in.

(Lens: the simpler form. The cost of the reads drops for every task, and the requirement now depends on the task.)

**Precondition:** Both indexes need a section map that lets a reader find an area's entries without reading everything else. If either lacks one, adding it is the plan's first step.

### Decision 5: Real starts checked before the plan closes
**Verdict:** Eight consecutive real session starts, including at least two minimum starts and at least two larger or shared ones. The plan closes when all of these hold:
- none of the eight has a required read missing without a recorded reason;
- the check from Decision 2 ran on every one of them;
- before the eight are counted, the check has flagged one deliberately planted skip, which shows it can detect a skip at all.

**Why eight:** If the skip rate stayed at today's one in three, eight clean starts in a row would happen by chance about 4% of the time (2/3 to the eighth power). Six would leave about 9%; twelve would mean waiting longer for little gain. (Lens: strictness, weighed against the simpler form.)

### Assumptions that change the design if wrong
- **A1:** Each session's tool calls are recorded somewhere a check can read. If they aren't, Decision 2 can only rely on what sessions say about themselves, and that is what failed in the four sessions.
- **A2:** The six directive files are small enough to read in full every time. I don't know their size.

---

# Message to you

I've written the design section for the session-start plan. It's a sketch and governs nothing until you ratify it. I'm giving you a verdict on each of the five choices; if you decline any, say which by number.

1. **Short start:** yes, but as the minimum of one procedure rather than a second track. Every start reads all six directive files, the live collaboration state, each index's section map, and the index entries for the task's areas. "Small and solo" has a test you can check: no other session in its areas, one area, and no change to directives or this procedure.
2. **Visibility:** before its first edit, a session writes a start record listing its reads and any deliberate skip with its reason. Afterwards, a check compares that record with the session's recorded tool calls. It flags a required read that is missing and an edit in an area whose index entry wasn't read. Blocking the first edit is left out of scope.
3. **Asking:** "proceed and report" stands. The "settle it with the user first" sentence is replaced: sessions ask only about product or feature scope, or actions that can't be undone or that reach outside the project. **This one is yours by kind, so I need your word on it specifically.**
4. **Indexes:** no start reads either index in full. A start reads the section map plus the entries for the task's areas, and for a shared task, the entries for other sessions' areas.
5. **Closing check:** eight consecutive real starts with no unexplained skips, at least two of each kind, after the check has caught one planted skip. At today's one-in-three skip rate, eight clean starts would happen by chance only about 4% of the time.

Two things I couldn't check without the repository:
- **Tool-call records (A1):** Are each session's tool calls recorded somewhere a check can read? If not, Decision 2 falls back to what sessions report about themselves, and that's what failed before.
- **Section maps:** Do both index files already have a section map? If not, adding one becomes the plan's first step.

Also, because there was no repository I didn't search the existing plans or decision records for earlier work on session starts, and I haven't run a readiness review yet. Both should happen before ratification.

Reply "ratify all" or decline by number, and answer the two questions above.
