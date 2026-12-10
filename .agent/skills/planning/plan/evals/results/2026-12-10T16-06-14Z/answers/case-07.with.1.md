# Design

**Status:** sketch. It governs no work until you ratify it. There is no repository, so I haven't checked it against the schema or the estate, and it isn't saved anywhere yet.

## Problem

- **Gap.** Every start has the same heavy read list: six directive files, two index files of about 70,000 characters each, and the live collaboration state. Four of the last twelve recorded sessions skipped a required read, and nothing recorded it.
- **Who it harms.** You, because work goes ahead without rules it should have followed and you can't see that it did. Later sessions are harmed too, because they build on that work.
- **Likely cause** (a hypothesis to test, not yet a finding):
  1. The read list doesn't change with the task. A one-line fix pays the same ~140,000 characters as a cross-cutting change, which invites skipping.
  2. Nothing records whether a read happened, so a skip costs nothing.
  3. The two statements about asking contradict each other. A session that is unsure can pick either one and still be following the text.
- **What success looks like.** A session reads what its task needs before its first edit, and a skipped read shows up afterwards without anyone having to search for it.

## Decisions

Each decision names the test that settled it.

**D1. A small solo task gets a shorter start through one scoped procedure, not a separate short tier.** *(Test: the simpler form.)*
- A separate tier means the session first has to classify its own task as small. That classification is a new place to cut corners, and it would be hard to check.
- Instead there is one procedure, and the index reads scale with the task (D4). A small task gets a short start automatically.
- **Every start reads at least:**
  - all six directive files;
  - the live collaboration state;
  - the index entries for the areas the task touches.
- The collaboration state is never optional. Reading it is the only way a session can know it is working alone.

**D2. The record of what was read comes from the session's own tool calls, not from what the session says it read.** *(Test: strictness.)* A checklist filled in by the session that skipped the read proves nothing.
- At the start, the session writes a **start record** listing the areas its task touches, which sets its required reads.
- A **check** compares the tool calls with that list. It runs at two points:
  - **Before the first edit:** it tells the session what is still missing, so the session reads it. This serves the first half of the outcome.
  - **At session end:** it writes the result into the session's record. This serves the second half.
- **Opening a file doesn't count as reading it.** For the index files, the evidence has to name the sections actually read. A partial read of a 70,000-character file would otherwise pass.
- **Deliberate skips are allowed but recorded.** If a session skips a read on purpose (for example, because the collaboration state can't be reached), it records the skip and the reason. A skip with a stated reason is visible and counts as the design working. Only an unrecorded skip counts as a failure.

**D3. The two statements about asking are replaced by one rule with clear scope.** *(Tests: strictness, then the simpler form.)*
- A session asks you only about matters that are yours to decide: the task's scope or intent, or an action on an organisation's account. It also asks when nothing in the directives settles the question.
- Everything else, it decides, proceeds with, and reports.
- If you aren't present, it records the question and does the work that doesn't depend on the answer.
- This keeps the reason for "settle it with the user first" (unclear intent) and the reason for "proceed and report" (not offloading decisions it can make). Neither sentence survives as written.

**D4. A start reads each index file's top-level structure plus the entries for the areas named in its start record.** *(Test: the simpler form.)*
- Nobody reads the whole file by default.
- The session names its areas before reading, so the scoping choice can be reviewed afterwards.
- This depends on the index files being navigable by section. The first step of the plan is to read both files and confirm that they are. If they aren't, adding that structure becomes the first piece of work.

**D5. The plan closes after the check passes two tests.** *(Test: the system changed.)*
1. **Run it on the last twelve recorded sessions.** It must flag the four known skips. If it doesn't, it can't detect skips, and a later run with zero skips would mean nothing.
2. **Twelve consecutive real starts with no unrecorded skip.** These must include at least three small solo tasks and at least three larger ones. An unrecorded skip triggers a diagnosis and a fix, and the count starts again.

Why twelve: it matches the baseline. If the skip rate were still one in three, the chance of twelve clean starts in a row would be about 0.8% (eight clean starts would still happen about 4% of the time).

## Open for the owner

- **Q1:** Do you confirm D3? It sets how sessions use your attention, so it's your decision.
- **Q2:** Do you accept twelve starts as the close (D5)? The number decides how long the plan stays open.
- **Q3:** Do the transcripts of the last twelve sessions still exist, and do you know which read each of the four skipped? D5's first test needs the transcripts. Knowing which reads were skipped tests the cause hypothesis: if the skipped reads were directive files rather than the index files, size alone doesn't explain it.

---

**Message to you:**

> I've written the design section; it's above. It's a sketch, so it governs nothing until you ratify it, and with no repository it isn't saved or checked against the schema yet.
>
> I've made a call on each of your five choices:
>
> 1. **Short start for small solo tasks:** yes, but as one procedure whose index reads scale with the task, not a separate short tier that a session would have to classify itself into. The minimum for every start is the six directive files, the collaboration state (the only way a session can know it's working alone), and the index entries for the areas the task touches.
> 2. **Making skips visible:** the evidence comes from the session's tool calls, not its own account. A check runs before the first edit, to catch missing reads in time, and again at session end, to record the result. For the index files it counts sections read, not files opened. Deliberate skips are allowed if they're recorded with a reason.
> 3. **Asking:** neither sentence stands as written. A session asks only about things that are yours to decide or that nothing else settles; everything else it decides, proceeds with, and reports.
> 4. **Index files:** each start reads the top-level structure plus the entries for the areas the session named before reading. This assumes the files can be navigated by section, which is the first thing the plan checks.
> 5. **Closing:** first the check must find the four known skips in the last twelve sessions. Then it needs twelve consecutive real starts, of mixed task sizes, with no unrecorded skip.
>
> Three questions need you:
>
> - **Q1:** Do you confirm the asking rule in point 3? It decides how sessions use your attention.
> - **Q2:** Is twelve the right closing count? It decides how long the plan stays open.
> - **Q3:** Do you still have the last twelve session transcripts, and do you know which read each of the four skipped sessions missed? If the skipped reads were directive files rather than the index files, my explanation that the read list is simply too long is wrong, and I'd rework the design before going further.
