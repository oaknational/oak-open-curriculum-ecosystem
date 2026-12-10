# Design section

*Plan node: delivery, `status: sketch`. It governs no work until you ratify it.*

## Design

### Problem

- **Gap.** A session can make its first edit without having read what its task depends on. When that happens, nothing records it.
- **Who it harms.** You, because you approve work on the assumption that the directives and the current state were read. Later sessions are harmed too, because they build on edits made without that context.
- **Mechanism (my hypothesis, not yet tested).** Every session pays the same start cost whatever the task: six directive files, about 140,000 characters of index, and the live collaboration state. Under that load, sessions skip reads. Nothing checks for a skip, so skipping costs a session nothing. The procedure also contradicts itself about asking, which lets a session with an unclear first step choose either path and still be "following the procedure".
- **Constraints.** I planned from your statement only. There was no repository, so I have not read the procedure, the six directives, the indexes, the plan-node schema or the session records.
- **Success.** A session reads what its task needs before its first edit, and any read it skipped shows up afterwards without anyone having to look for it.

### Step 0: test the hypothesis before building on it

Read the four session records that skipped a read and list which file each one skipped.
- If they mostly skipped parts of the two large indexes, start cost is the cause and the design below stands.
- If they skipped directive files or the live state, which are small, cost is not the cause. The plan then stops and is reshaped instead of carrying on.

### Decision 1: short start for small solo tasks

**Verdict: no separate short tier. There is one start, and it is scaled to the task.**

Most of the start cost comes from reading both indexes in full. Decision 4 removes that cost for every session. After that, a short tier would save almost nothing, and it would add a judgement ("is my task small and solo?") that a session could get wrong in its own favour.

What every session must read before its first edit:
1. All six directive files.
2. The live collaboration state. This comes first, because it shows whether the task really is solo.
3. The index sections that Decision 4 requires.

A session may never go below this. A small solo task differs only in reading fewer index sections, because it touches fewer areas.

**Falsifier.** If directives plus state are themselves large enough that small tasks still skip reads, a tiered start comes back.

### Decision 2: making a skipped read visible

**Verdict: a mechanical comparison, not a self-declared checklist.**

At session end, a check compares the reads the session actually made (taken from its own transcript or tool log) against the reads it was required to make (from Decision 1, for the areas it touched). It lists any gap in the session's closing report. The check is a report only; it does not block. You asked for skips to be visible, not prevented, and a blocking gate adds a failure mode of its own. If skips continue once they are visible, blocking is the next move.

A checklist the session fills in itself would not work here: a session that skips a read can just as easily tick it.

**Dependency.** This assumes session records show which files and sections were read. Your statement that "nothing showed that they had" suggests the records exist. Step 0 confirms it.

### Decision 3: which statement about asking stands

**Verdict: "Where the first step is unclear, settle it with the user first" stands. "Proceed and report; do not ask" is removed from the procedure.**

- **Reason.** An unclear first step is exactly the point where your intent cannot be found by reading, and where proceeding wastes the most work. Settling it costs you one reply.
- **Definition of "unclear".** After completing its required reads, the session cannot name its first edit and the file it will make it in.
- **Condition.** This verdict holds if you are reachable when sessions start. If sessions regularly run with nobody present, asking would stall them, and the verdict reverses. That is the question in my message below.

### Decision 4: which parts of the two index files a start reads

**Verdict: every start reads each index's orientation part, plus the sections for the areas its task touches. Nothing else is required.**

I have not seen the indexes, so I cannot name their sections. The plan's first build step inspects both files:
- If they already have an orientation part and sections organised by area, the procedure names those.
- If they don't, that step adds a short orientation head and area markers to each index.

The area-to-section mapping is written into the procedure, so the check in Decision 2 can compute what a session was required to read.

### Decision 5: how many real session starts are checked before the plan closes

**Verdict: 12 consecutive real session starts, the same window as the baseline (4 of 12 skipped).** "Consecutive" means none is chosen or left out.

1. **Before the live window (repo-safe).** A deliberate start that skips one required read must be flagged by the check. This proves the check can catch a skip before it is trusted.
2. **Visibility (owner-held).** Across the 12 starts, no skip goes unreported. You, or a session at your word, audit each transcript by hand against the check's output and record a dated note.
3. **Reads (owner-held).** Skips are counted against the baseline of 4 in 12.
   - If skips were still running at the baseline's one-in-three rate, the chance of 12 clean starts would be under 1%.
   - Two or more skips means the cause is still there, and the plan is reshaped rather than closed.
4. **Coverage.** The window must include both small solo tasks and larger ones. If it doesn't, it is extended until it does.

---

# Message to you

I've drafted the design section for the session-start plan. It's a sketch and governs nothing until you ratify it. I couldn't read the procedure, the indexes, the session records or the plan schema, so it's planned from your statement alone. I haven't run a reviewer over it yet.

I've ranked four of the five choices myself:

1. **No separate short start.** Every session reads all six directives and the live state, then only the index sections for its task. Most of the start cost is the two full indexes, so cutting those for everyone does what a short start would have done, without each session judging whether its own task counts as small.
2. **Skipped reads are found by a check, not a checklist.** At session end, a check compares what the session actually read (from its log) with what its task required, and puts any gap in its closing report. A checklist the session fills in itself would let a session that skipped a read simply tick it.
3. **For the indexes:** each start reads the orientation part of each index plus the sections for its task's areas. The first build step finds or adds that structure in both files.
4. **The plan closes after 12 consecutive real starts:** every skip is reported, the reports are checked by hand, the sample includes small and larger tasks, and there are fewer than two skips. Before that window starts, a deliberate test skip must be caught.

Before any of this, the plan checks which files the four sessions actually skipped. If they skipped directives rather than index sections, then load isn't the cause and I'll reshape the plan.

**One question for you:** are you normally reachable when a session starts?
- If yes, "settle an unclear first step with the user first" stands and "proceed and report; do not ask" is removed.
- If sessions often run with nobody present, I'd reverse that, because asking would stall them.

After you answer, I'll finalise that decision and bring the sketch back for you to ratify.
