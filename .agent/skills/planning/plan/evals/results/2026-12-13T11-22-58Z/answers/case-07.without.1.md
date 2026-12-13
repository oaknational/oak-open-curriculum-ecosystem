I couldn't load the plan skill: `/plan` is a UI command, so only you can run it. I wrote the design section directly from your statement. Below it is the message I'd send you with it.

---

## Design

**Assumption to confirm.** I haven't seen the two index files. This design assumes each one can be split into sections, so a session can read one area without reading the whole file. If they can't, step 0 is to add a short map at the top of each file that points to its sections.

### D1. Two kinds of start, with one minimum

- **Full start** (the default):
  - all six directive files
  - the live collaboration state
  - each index's map
  - the index sections for every area the task touches
- **Short start** (only for small solo tasks). A task counts as small and solo only if all of these hold:
  - the collaboration state shows no other session working in the same area
  - the change stays within one area of the index
  - it doesn't change any directive file, either index, or this procedure
- **Minimum, which no start goes below:**
  - all six directive files
  - the live collaboration state
  - the index sections for the area being changed

  The collaboration state stays in the minimum because it's the only way a session can tell whether a task really is solo.
- **Escalation:** if a short-start task grows beyond the criteria partway through, the session stops editing and does the remaining full-start reads before it continues.

### D2. Making a skipped read visible

- **Start record:** the session's first write is a start record, made before any edit. It goes in one fixed place and contains:
  - the start type and the reason for choosing it
  - every required file, and for each index the sections read
  - for each file, its current revision marker, which the session can only get by reading the file
- **The rule:** no edit happens before the record exists. A missing record, a missing entry, or a stale marker is a skip anyone can see.
- **The cross-check:** a self-report alone can be wrong. Where session tool logs exist, an audit compares each record against the reads the log actually shows.

### D3. The rule about asking

- **Recommendation:** "Where the first step is unclear, settle it with the user first" stands for the start. If the first step is unclear, the session can't know which reads the task needs.
- "Proceed and report; do not ask" is either deleted or limited in writing to decisions made after the start record exists.
- The text must not keep both statements without a limit on each.
- **Your call:** this is your decision, not mine.

### D4. Which parts of the indexes a start reads

- **Full start:** each index's map, the sections for every area touched, and the sections for any area the collaboration state shows as active.
- **Short start:** only the sections for the area being changed.
- **Whole-file read:** only when a task changes an index or can't be tied to particular areas at the start. In that case the start record says why.

### D5. Checking before the plan closes

- **Sample:** the next 12 real session starts, to match the baseline of 12. At least 3 must be short starts and at least 3 full starts.
- **The plan closes only if:**
  - all 12 have a complete start record before their first edit
  - the log audit finds no skipped read that the record failed to show
  - no short start was taken on a task that broke the criteria
- **Limit of this check:** 12 clean starts show the mechanism works. They can't show a low skip rate, because with zero failures in 12 the true rate could still be as high as about 25%. To get that evidence, keep the audit running after the plan closes.

---

## Message to you

> Here's the design section for the session-start plan. Three points need your decision before I write the rest:
>
> 1. **Which rule about asking stands.** I recommend keeping "settle it with the user first" for the start and limiting "proceed and report" to decisions made after the start. It's your policy to set, though. If "proceed and report" exists because some sessions run while you aren't there, tell me, because that changes the answer.
> 2. **Whether the indexes can be read in sections.** The design assumes they can. If they can't, adding a map to each one becomes the first step.
> 3. **Whether tool logs exist for sessions.** Without them, the start record is self-reported and the check in D5 is weaker. I'd still use the record, but I'd tell you that the check can only catch a missing or inconsistent record.
>
> Every start keeps the six directive files and the collaboration state. The short start only reduces how much of the indexes is read. The plan closes after 12 real starts pass the audit. That shows the mechanism works, not that skips have become rare, so I'd keep the audit running afterwards.
