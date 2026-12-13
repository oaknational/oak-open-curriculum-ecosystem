There's no skill called "plan" in this session. The closest thing is the Plan agent type, which plans against a code repository, and there isn't one here. So I wrote the design section myself from your statement. Below is the design section, then the message I'd send you with it.

---

## Design

### Fixed inputs
- Today every session reads six directive files, two index files of about 70,000 characters each, and the live collaboration state before its first edit.
- In the last 12 recorded sessions, 4 skipped a required read, and nothing showed that they had.
- The procedure contradicts itself. One section says "where the first step is unclear, settle it with the user first." Another says "proceed and report; do not ask."
- Target outcome: a session reads what its task needs before it starts, and a skipped read is visible afterwards.

### D1. Shorter start for small solo tasks: yes, with a fixed minimum
- **Who qualifies.** A task gets the short start only if both are true:
  - **Solo:** the live collaboration state shows no other active session working in the same area.
  - **Small:** the task changes no directive file and no index file, and the session can name the specific files or areas it will touch before it begins.
  
  If either one is unclear, the session takes the full start.
- **Minimum short start:**
  - all six directive files
  - the live collaboration state (the solo check needs it anyway)
  - the index sections for the areas the task names (see D4)
  
  The only thing the short start drops is the wider index reading.
- **The tier is declared, not assumed.** The session writes its tier and a one-line reason in its start record (D2). A short start for a task that turns out larger isn't allowed to continue quietly. The session stops, does the missing reads, and records them.

### D2. Making a skipped read visible: a start record tied to file content
- Before its first edit, each session writes a start record in one fixed place. For each required read it lists:
  - the file
  - the sections read (for the index files)
  - a version stamp that can only be learned by opening the file
- Each directive file and each index section carries a stamp that changes whenever its content changes. A checker compares the record with the current stamps and flags any read that is missing or stale.
- **Limit:** this shows that a session opened the file and reached the stamp. It doesn't show that the session understood the file. If stamps sit at the end of each file or section, a session has to reach the end to get them.
- **Preferred if available:** if the harness already logs file reads, use that log as the evidence and keep the start record only for the tier declaration. A log written by the harness is stronger than anything a session reports about itself.

### D3. Which statement about asking stands: "settle it with the user first," for the start
- The start depends on this. A session can't read what its task needs when it doesn't know what the task is, so an unclear first step gets settled with the user before any work.
- "Proceed and report; do not ask" is narrowed, not deleted. It covers decisions inside a task whose first step is already settled. It no longer applies to the start.
- **If no user is reachable,** the session doesn't guess. It records the open question in the collaboration state and stops before the first edit.

### D4. Which parts of the index files a start reads
- **Every start reads:** the table of contents or header of each index file, plus the sections for the areas the task touches.
- **No start reads an index file in full.** That also changes today's full start.
- **What separates the tiers:** a full start also reads the sections for areas next to its own and any area another active session is working in. That is where coordination problems arise.
- **Prerequisite:** this only works if each index file has a table of contents and stamped sections. If they don't, adding that structure comes first.

### D5. How many real session starts are checked before the plan closes: 12
- **Why 12:** it matches the baseline window. If nothing had improved and the 1-in-3 skip rate held, the chance of 12 straight clean starts would be (2/3)^12 ≈ 0.8%.
- **What gets checked:** each of the 12 real starts is audited independently with the same method that found the 4 baseline skips. The plan closes only if both of these hold:
  - every skip the audit finds also shows up in the checker output, so no skip goes unseen
  - no start began its first edit without the reads its declared tier requires
- **Mix:** at least 3 of the 12 must be short starts and at least 3 full starts.
- **Seeded test:** before the 12 count begins, run one staged start that deliberately skips a read, to confirm the checker flags it. This doesn't count as one of the 12.
- **Failure rule:** any miss resets the count after the fix.

---

## Message to you

The design section is above. It covers the five choices you listed and gives one recommendation for each. Three of them are your call, not mine:

1. **Which statement about asking stands (D3).** I recommend "settle it with the user first" for the start, with "proceed and report" limited to work after the start. That changes what the procedure says about sessions running on their own, so it's your decision.
2. **Whether the full start should stop reading the index files in full (D4).** You asked which parts a start reads. My answer is that no start reads an index file in full, and that changes the full start too, not only the short one.
3. **The bar for closing (D5):** 12 real starts, each audited, with no unseen skips. It's strict and it will take time. If you want a smaller number, the trade-off is weaker evidence.

I need four facts from you. Each one can change the design:
- **Does the harness already log file reads?** If yes, D2 should use that log instead of session-written stamps.
- **Do the index files have a table of contents and sections?** If not, D4 needs that structure added first.
- **Do sessions ever run with no user reachable?** This decides whether D3's "record the question and stop" fallback is needed.
- **How were the 4 baseline skips found?** D5 reuses that method as the audit.
