## Design

### The problem

**Gap.** Sessions begin editing without doing reads the procedure requires, and afterwards nothing shows it. In the last twelve recorded starts, four skipped a read and left no trace.

**Who it harms.** You, because you review work built on rules the session may never have read and can't tell which sessions were sound. Later sessions also inherit that work.

**Likely causes (not yet confirmed).** Three things probably combine:

- **The cost is the same for every task.** Every start reads about 140,000 characters of index, whatever the task. The procedure therefore costs the most, relative to the work, on the smallest tasks.
- **Nothing compares reads against requirements.** A skip costs the session nothing.
- **The procedure contradicts itself.** "Proceed and report; do not ask" gives a session written permission to start before anything is settled.

**What is unknown.** We don't know which reads the four sessions skipped. The first build step reads those four session records. If the skipped reads were mostly the index files, the first cause is supported. If they were directives, it is weakened and D1 below needs a second look.

### D1: Short start for small solo tasks

**Verdict: no separate short start. There is one start, and its size follows the task through D4.** Every start must read:

1. All six directive files, in full.
2. The live collaboration state, in full.
3. The navigation of both index files, plus the entries for the area the task touches (D4).

The collaboration state can't be dropped for any task. Reading it is the only way a session learns that it really is working solo.

**Why.** A separate short start needs a rule for which tasks qualify. A session would apply that rule to itself, which brings back the same self-judgment that already fails one start in three. Once D4 sizes the index reading to the task, a small task is already cheap, so no qualifying rule is needed.

**What would prove this wrong.** If the six directive files alone make a small task's start too costly, this verdict comes back to you.

### D2: How a skipped read becomes visible

**Verdict: the check uses the session's own tool record, not the session's account of what it read.**

- Before the first edit, a check compares the files and parts the session actually read against the list it was required to read. That list is the fixed reads from D1 plus the index parts the start record names.
- The check writes a start record with the result.
- Where the harness supports a hook that runs before an edit, the check blocks the first edit until any missing read is done.
- If a read of a required whole file was cut off by the read tool's length limit, that file counts as missing.

**Rejected: a checklist the session fills in itself.** The writer of the checklist would be the same session that skipped the read.

**Unknown.** I can't verify that the harness gives a hook access to the tool record. The build confirms this first. If it doesn't, the fallback is weaker, and I bring it back to you rather than choose it myself.

### D3: Which statement about asking stands

**Recommendation: "settle it first" stands, in a narrower form, and "do not ask" is removed.** Both are replaced by one rule:

> Resolve what reading can resolve. If the scope or intent of the first step is still unclear, ask the owner before the first edit. Otherwise proceed and report.

**Why.** The procedure exists to settle what a session needs before it starts. A blanket "do not ask" works against that.

**Needs your word.** This rule decides how sessions spend your attention, so the choice is yours, not mine.

### D4: Which parts of the two index files a start reads

**Verdict: each index's navigation (headings or contents), plus the entries for the area the task touches.**

- The start record names the parts read, and D2's check compares against those names.
- A session that names too narrow an area is visible afterwards in its record.

**Unknown.** I don't know whether the index files are structured so that a task's area can be found. The build inspects them first. If they aren't, restructuring them is a separate plan, not part of this one.

### D5: How many real starts are checked before the plan closes

**Verdict: twelve consecutive real starts after the change, matching the baseline.**

**Why twelve.** If the skip rate stayed at the old one in three, the chance of twelve clean starts in a row is (2/3)¹² ≈ 0.8%. Eight starts would give about 3.9%.

**Before counting begins.** One deliberately skipped read is run as a test, to show the check catches it. It doesn't count toward the twelve.

**The plan closes when:**

1. All twelve starts have a start record.
2. Each record matches the session's transcript. This proof is owner-held: you, or a seat reading at your word, check it, and the dated observation goes in the plan.
3. No skipped read reaches a first edit. A skip that is recorded but not made up still fails the outcome's first half.

---

## Message to you

I've drafted the design section. It's a sketch, so it governs nothing until you ratify it. There was no repository, so I couldn't check it against the directives, the index files, or the twelve session records. Each point that rests on one of those is marked as an unknown, and the build checks it first.

These are my verdicts, numbered so you can answer by number:

1. **D1: no separate short start.** I've departed from your framing here. A short start needs a rule for which tasks qualify, and sessions would apply it to themselves. That's the same self-judgment already failing one start in three. Instead, every start reads all six directives and the collaboration state, plus only the index parts its task touches. That keeps small tasks cheap without a class of tasks to game.
2. **D2:** the evidence comes from the session's tool record, not a checklist the session fills in. Where the harness allows it, the check blocks the first edit until missing reads are done. A read cut off by the length limit counts as missing.
3. **D3:** this one needs your word. I recommend keeping "settle it first" in a narrower form: ask before the first edit only if the first step's scope or intent is still unclear after reading. "Do not ask" would go. It decides how sessions use your attention, so it's your call.
4. **D4:** each index's navigation, plus the entries for the task's area, named in the start record.
5. **D5:** twelve consecutive real starts, plus one deliberately skipped read beforehand to show the check catches it. If the old rate held, twelve clean starts in a row would happen by chance about 0.8% of the time.

What I need from you: your word on item 3, and either agreement with item 1's departure or a ruling that you want a separate short start. Items 2, 4 and 5 can be ratified together or declined by number.

There are two things I couldn't verify, and either could reopen a decision:

- **Which reads the four sessions skipped.** If they were directives rather than index files, item 1 comes back to you.
- **Whether a hook can see the tool record.** If it can't, item 2's fallback comes back to you before anything is built.
