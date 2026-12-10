## Design

### Problem

**Gap.** Sessions start editing without having done the reads the start procedure requires, and nothing shows it afterwards. In the last twelve recorded starts, four skipped a read and nothing recorded that they had.

**Who it harms.** The owner reviews work that may rest on a missed directive or on stale collaboration state, and can't tell which work that is. Other sessions sharing the collaboration state are also exposed to a session that never read it.

**Mechanism (hypothesis).** Every start costs the same whatever the task: six directive files plus two indexes of about 70,000 characters each. For a small task, that pushes the session to skip. Only the session knows what it read, so a skip costs it nothing. Two contradictory statements about asking also mean a session with an unclear first step can cite the text whichever way it goes.

**Testing the hypothesis.** The first step of the plan reads the records of the four skipping sessions to find which reads they skipped. If they mostly skipped the indexes, D1 and D4 address the cause. If they skipped directives or the collaboration state, the cause is somewhere else, and D2 alone carries the outcome. D2 stands either way.

**Success** is the outcome the owner has settled: a session reads what its task needs before it starts, and a skipped read is visible afterwards.

### Decisions

Each decision went through the decision lenses. The lens that decided it is named.

**D1. A shorter start for a small solo task.** *Verdict: no separate tier. There is one start, and its index part grows or shrinks with the task (D4).*
Every start does these reads, in this order, before its first edit:
1. **The live collaboration state.** It comes first because it is the only way to know the task really is solo, and whether anyone else holds the files.
2. **The six directive files, in full.**
3. **The index entries for each object the task names.**

*Decided by the simpler-form lens.* A tier would need the session to judge for itself what counts as "small" and "solo". That self-judgement is exactly what the four skips went through. Scaling the index read gives a small task a short start without a second path.
*What would change this:* step one shows the skipped reads were directive files rather than index reads.

**D2. Making a skipped read visible.** *Verdict: the evidence comes from the harness's record of tool calls, not from the session's own account.*
- A check compares the reads made before the first edit against the required set and writes one line to the session record: either "complete", or the name of each missing read.
- The required set is: the collaboration state; each directive file read in full (partial reads are named as partial); and, in each index, a lookup for each object the session declared at its start.
- The owner can compare the declared objects with the task.
- The check reports and does not block. The settled outcome asks for visibility, and blocking the first edit would widen that, so blocking is out of scope.

*Decided by the strictness lens.* The four skipping sessions would have said nothing in a self-report either.

**D3. Which statement about asking stands.** *Recommendation, which needs the owner's ruling:*
- "Settle it with the user first" stays for the one case it names: the first step is still unclear after the start's reads.
- "Proceed and report; do not ask" governs every other case.
- The two become one rule in one place, and the other statement is deleted.

The strictness and simpler-form lenses settle that the contradiction must go. Which case wins is the owner's to decide, because it sets when sessions use his attention.

**D4. Which parts of the two index files a start reads.** *Verdict: no start reads either index whole.*
- A start reads the index's top-level map and the entries for each object its task names, found by searching for the object's name.
- *Assumption:* entries can be found by object name. If they can't, the only change the plan makes to the indexes is a short map at the head of each.

*Decided by the user-value lens.* Reading 140,000 characters adds little for a narrow task, and those reads are the likely skips.

**D5. How many real starts are checked before the plan closes.** *Verdict: twelve consecutive real starts after the change lands, matching the baseline window.*
- **Before the window:** a fixture test feeds the check a recorded session that skipped one directive, and the check must name that directive. Without this, a clean result could just mean the check misses skips.
- **Closure:** all twelve starts have a check result (none missing), and none shows a skip. If the old rate of 4 in 12 still held, zero skips in twelve would happen by chance about 0.8% of the time. One skip in twelve would happen about 5% of the time, which is too weak to show a change.
- **If a skip appears:** the check has worked as designed. The cause is recorded and fixed, and the count of twelve restarts.
- **Mix of tasks:** at least three of the twelve must be small tasks, so the scaled start actually gets exercised.

### Out of scope
- Blocking the first edit.
- Changing what the directive files say.
- Restructuring the indexes beyond adding a map.

---

## Message to the owner

I've written the design section of the session-start plan. It's a sketch for you to review, not something to ratify yet. I had no repository, so it is built only from your statement. It rests on two assumptions I couldn't check: that the harness keeps a record of each session's reads, and that index entries can be found by object name.

What I decided:

- **No separate short tier.** Every start reads the collaboration state first, then the six directives in full, then only the index entries for what its task names. A small solo task gets a short start because its index read is small, not because it judges itself small.
- **Skips are shown by the harness's record, not the session's own account.** A check reports the reads missing before the first edit. It reports and doesn't block, because blocking would go beyond the outcome you set.
- **No start reads either index whole:** the map plus the entries for the task's objects.
- **Closure:** a fixture test proving the check catches a skip, then twelve consecutive real starts, with at least three small tasks, all with a recorded result and none skipped. If a skip shows up, its cause gets fixed and the count restarts.

The first step of the plan reads the four skipping sessions' records to test my guess that the index reads were what got skipped. If it was the directives instead, I'll come back to you on D1.

**One decision needs you (D3):** I recommend keeping "settle it with the user first" only for a first step that is still unclear after the reads, and making "proceed and report; do not ask" the rule everywhere else, merged into one statement. It governs when sessions use your attention, so it's your call. Do you agree, or should one statement win outright?
