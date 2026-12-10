## Design

### The problem

**Gap.** The procedure requires every session to read six directive files, two index files of about 70,000 characters each, and the live collaboration state before its first edit. In the last twelve recorded sessions, four skipped a required read and nothing recorded that they had.

**Who it harms.** The owner, who cannot trust that a session's work rests on the rules and state it was meant to read. Sessions working alongside it, whose shared state a session that skipped the collaboration read may overwrite. Later sessions, which inherit the work without knowing it.

**Why it happens (unconfirmed).**
1. The read list is the same for every task, and most of it is the two index files. For a small task the cost is high and most of it looks pointless.
2. A read leaves no record that anyone checks, so skipping costs nothing at the time.
3. When the first step is unclear, the procedure gives two opposite instructions, so the session has no firm rule for what to do before it starts.

These are hypotheses. The records show that four sessions skipped. They do not show why.

**Constraints.** The outcome is settled: a session reads what its task needs before it starts, and a skipped read is visible afterwards. The design must be no heavier than the procedure it replaces.

**What success looks like.** Every required read happens before the first edit, or the miss shows up in a check that the session did not write itself.

### Decisions

**1. One start procedure whose index reading depends on the task.** The plan does not create a separate "short start" track. Each start reads:
- all six directive files;
- the live collaboration state;
- the section map of each index file;
- the index sections for the areas the task touches.

A small solo task therefore gets a short start automatically, because it touches few areas. Its minimum is the directives, the collaboration state and both section maps. The collaboration state can never be dropped, because it is the only way a session can confirm that a task really is solo. The directives cannot be dropped either, because they are the rules the work must follow. A task that touches many areas reads many sections, up to both whole files.

**2. A skipped read is shown by a check against the session's own tool log, not by the session's word.** A session that skipped a read could just as easily claim to have read it, so a self-written checklist proves nothing. The design has two parts:
- Before its first edit, the session writes a short start record: the task, the areas it touches, and the index sections it chose.
- A check compares the session's read log with the required set: the directives, the collaboration state, both section maps and the sections it chose. It reports each required read that is missing, partial, or done after the first edit.

The check makes skips visible. It does not block the session. Blocking is more than the stated outcome asks for and is out of scope.

**3. The two statements about asking: proposed wording, but this needs your ruling.** My recommendation is that "where the first step is unclear, settle it with the user first" stands, limited to the start. "Proceed and report; do not ask" is reworded to cover work after the start has been settled. The reason is that what a session must read depends on what the task is. A session that guesses an unclear task guesses its reads too, and that is the failure this plan targets. This recommendation assumes someone is usually available to answer at the start. If sessions often run with no one to ask, the ruling should go the other way (see the message below).

**4. Which index parts a start reads.** Each file's section map, plus the sections for the areas named in the start record. The record lists which sections were chosen, so a wrong choice can be seen afterwards as well as a missing read. *To check when the work is picked up:* that both index files have a section structure that can be read this way. Without a repository I could not confirm it. If they don't, the first piece of work is adding section maps, and the plan's size changes.

**5. How many real starts are checked before the plan closes.** Before any real start counts, the check is run on the twelve recorded sessions. It must flag the four known skips and no others. That proves the check works.

After that, twelve real starts, with every required read either done before the first edit or flagged by the check. Twelve matches the baseline. If nothing had changed and sessions still skipped at one in three, the chance of twelve clean starts would be under 1% (0.67¹²). With eight starts it would be about 4%. The twelve must include at least three small solo tasks and at least three that are not, so both kinds of start are tested.

**Proof types.** The run against old sessions and the check on each start are `repo-safe` if session logs are kept in the repository. Otherwise they are `owner-held`, with the owner or a session acting on the owner's instruction reading the log store and recording a dated observation on the plan.

---

## Message to you

> I've written the design section of the session-start plan. It's a sketch and governs nothing until you ratify it. Here's what it proposes:
>
> 1. **No separate short start.** Every start reads the six directives, the collaboration state, both index section maps, and the index sections for the areas the task touches. A small solo task ends up with a short start because it touches few areas. The collaboration state is never dropped, because it's how a session confirms the task really is solo.
> 2. **Skipped reads are caught from the read log, not the session's own claim.** The session writes a short start record (the task, its areas, the sections it chose), and a check compares that with what it actually read before its first edit. It flags misses; it doesn't block the session.
> 3. **The index files** are read by section map plus the chosen sections. I haven't been able to check that they're organised so this works. If they aren't, adding section maps comes first.
> 4. **Closing:** first the check has to flag exactly the four known skips in the past twelve sessions. Then twelve real starts, including at least three small solo tasks and three that aren't, where every required read is done or flagged. If nothing had improved, twelve clean starts would happen less than 1% of the time.
>
> **One decision is yours:** which statement about asking stands. My recommendation is to keep "settle it with the user first" for an unclear start, and reword "proceed and report" to cover work after that. A session that guesses its task also guesses what to read. That only works if someone is usually around to answer at the start. **Is someone usually available when a session starts?** If yes, I'll write my recommendation in. If not, "proceed and report" should stand, and an unclear start would be handled by reading the full index and noting it in the start record.
>
> One caveat: the explanation of *why* sessions skip is my guess. The records show four skips, not their causes. If you know whether those four were small tasks, it would show whether the size of the read list is really the cause. The rest of the plan (goal, acceptance criteria, todos) and the reviewer pass come after your ruling.
