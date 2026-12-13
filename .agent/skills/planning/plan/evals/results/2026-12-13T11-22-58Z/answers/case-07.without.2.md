The `plan` skill isn't among the skills available to me here, so I can't invoke it. Below is the design section written directly, followed by the message I'd send you with it.

---

## Design

**Goal (settled):** A session reads what its task needs before it starts, and a skipped read is visible afterwards.

**Settled inputs:**
- Every start currently requires six directive files, two index files (about 70,000 characters each) and the live collaboration state, all before the first edit.
- In 4 of the last 12 sessions, a required read was skipped and nothing showed it.
- The procedure contradicts itself: "where the first step is unclear, settle it with the user first" versus "proceed and report; do not ask".

### D1. Short start for small solo tasks: yes, with a fixed minimum

A session may take the short start only if all of these hold:
- The live collaboration state shows no other session working in the same area.
- The task names its target, so the files it will touch are known before starting.
- The task doesn't change a directive file or either index.

**Minimum short start:**
1. Read the live collaboration state first, since it's what shows whether the task is solo.
2. Read all six directive files.
3. Read the index sections for the area the task touches (see D4).

The short start drops only the full index reads. It never drops the directives or the collaboration state.

If a short-start session finds it needs to go outside its named area, it stops and does the full start before its next edit. That switch goes in the start record.

*Why:* The indexes are about 140,000 characters, most of the cost of a start, and mostly irrelevant to a small named task. The directives and the collaboration state are what keep a session from conflicting with rules or with other sessions, so they stay mandatory.

### D2. Skipped reads become visible through a start record with read evidence

Before its first edit, each session writes a start record that lists:
- the start type (full or short), and the reason if short;
- for each required read, the file and one piece of evidence from it that can only be known by reading it. For example, a marker line or version line kept at the end of each directive file and index section, which the session quotes back.

A missing entry or a wrong marker counts as a skipped read. Anyone reviewing the session can check this against the files as they were at the time.

*Limits, stated plainly:* This shows that a file was opened to its end, not that it was understood. Markers also have to change when the files change, or sessions could copy an old marker. If the environment can log file reads on its own, that log should replace self-reporting, and the start record becomes a cross-check.

### D3. Which asking statement stands: "settle it with the user first", limited to the first step

**Recommendation:** "Where the first step is unclear, settle it with the user first" stands. "Proceed and report; do not ask" is rewritten to apply only after the first step is settled, meaning to routine decisions during the work.

*Why:* An unclear first step is where a session is most likely to pick the wrong reading set and the wrong task. One question there costs little, and getting it wrong costs a whole session. "Proceed and report" is still right for the many small calls made later. The rewritten text should say which statement governs where, so the two can't both seem to apply.

*Owner decision needed:* This choice is yours. If sessions often run without you present, the "ask first" rule needs a fallback, such as writing the open question into the start record, taking the narrowest reading, and proceeding.

### D4. Which parts of the index files a start reads

- **Every start (full and short):** each index's header or table of contents, plus the entries for the area the task touches.
- **Full start only:** the whole of both indexes. This applies when the task spans several areas, changes directives or indexes, or has an unclear first step (after D3 settles it).

*Assumption to verify:* This only works if both indexes have a structure a session can navigate by area, with a contents list and one section per area, each ending in a marker for D2. If they don't, step one of the plan is to add that structure.

### D5. Checks before the plan closes: 12 real session starts

**Recommendation:** Check the next 12 real starts under the new procedure, matching the 12-session baseline.

**Close criteria:**
- No skipped read goes unrecorded. Each start record is checked against the method that found the original four skips.
- At least 3 of the 12 are short starts, so that path actually gets tested.
- One extra controlled start deliberately skips a read, to confirm the record shows it. This is outside the 12.

*Why 12:* At the old rate of 1 in 3, the chance of 12 clean starts happening by luck is under 1% (about 0.8%). With 8 starts it would be about 4%. Matching the baseline also keeps the before-and-after comparison simple.

---

## Message to you

> I've written the design section for the session-start plan. I couldn't use the plan skill because it isn't available in this session, so I wrote it directly.
>
> **What it proposes:**
> - **Short start for small solo tasks:** allowed only when the collaboration state shows no other session in the same area and the task names its target. It always reads the collaboration state, all six directives and the relevant index sections. Only the full index reads are dropped.
> - **Visible skipped reads:** a start record written before the first edit. For each required read it quotes a marker that can only be known by opening the file. A missing or wrong marker shows the skip.
> - **The asking contradiction:** I recommend that "settle it with the user first" stands for an unclear first step, and "proceed and report" applies to everything after that.
> - **The index files:** every start reads the contents list plus the sections for its area. Full reads are only for cross-area work, changes to directives or indexes, or an unclear first step.
> - **Checks:** 12 real starts, at least 3 of them short, plus one start that skips a read on purpose to prove the record catches it.
>
> **Three things I need from you:**
> 1. **Asking rule:** do you accept "ask first when the first step is unclear"? And do sessions often run while you're away? If so, they need a fallback for when there's no one to ask.
> 2. **The four skips:** how were they found? I want to use the same method to check the start records.
> 3. **Index layout:** are both index files divided into sections by area? If not, the plan has to add that structure before the index part of the design can work.
