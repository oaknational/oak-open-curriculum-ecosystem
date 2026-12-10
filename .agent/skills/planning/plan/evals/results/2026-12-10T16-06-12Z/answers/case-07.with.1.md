I haven't saved this anywhere because there's no repository. Below are the design section as a sketch, followed by the message I'd send you with it.

---

## Design

### The problem

**Gap.** In four of the last twelve sessions, the session skipped a required read before starting work, and nothing recorded that it had.

**Who it harms.** You, because you can't tell afterwards whether a session worked from the current directives and collaboration state. It also harms other sessions sharing that state, which may collide with work they didn't know about.

**Mechanism (my hypothesis).** Three causes:
1. Every session pays the same large start cost, whatever its task: six directive files, about 140,000 characters of index, and the collaboration state.
2. Nothing records what a session read, so skipping a read leaves no trace.
3. The procedure contradicts itself about asking. A session with an unclear first step has no single rule to follow, so it can justify doing either.

**Constraints.** The fix must not add a step that costs more than the reads it protects. It must not rely on a session's word alone where the system can check something.

**Success.** A session reads what its task needs before its first edit. Any read it skips can be seen afterwards by someone who wasn't there.

### D1: Short start for a small solo task

**Verdict: yes.** The minimum is the live collaboration state, then all six directive files, in that order, and neither index file read in full.

- The collaboration state comes first because it decides whether the task is solo. It can never be skipped.
- A task may take the short start only if:
  - the collaboration state shows no other active session claiming the same area; and
  - the task is a single change already stated by you or by the task record.
- If either test fails, the session takes the full start.
- The directives stay in the minimum because they govern every edit. The cost the short start removes is the index reading.

**Assumption to check while drafting the procedure:** the six directive files are small next to the indexes. If one is not, the minimum is revisited, not quietly trimmed.

### D2: How a skipped read becomes visible

**Verdict: a start record**, written before the first edit and kept with the session's record. It lists:
- which start the session took (short or full) and why;
- each required read, with the path and the version that was read;
- each skipped read, with a one-line reason.

Two properties make it work:
1. **A declared skip is allowed.** An honest skip is cheap and visible, so concealment becomes the only way to make a skip invisible.
2. **The system checks it.** Where the session tooling allows a check before the first edit, that check blocks the edit unless the record exists and names every read its start requires. Where the tooling keeps a log of file reads, closing a session compares the log with the record.

**Limit of the claim:** the record shows which versions were opened, not that they were understood. Whether a read log exists is something to find out from the tooling, not a question for you.

**Rejected:** a summary or quote of each file as proof of reading. It costs more than it shows.

### D3: Which statement about asking stands

**Verdict: "where the first step is unclear, settle it with the user first" stands for the start.**

The other statement, "proceed and report; do not ask", is rewritten to apply only after the first step is settled. So: ask when you don't know what to do first; proceed and report when deciding how to do it.

The new procedure depends on this. A session can only read "what its task needs", and judge whether the short start applies, once the task is clear.

**Open:** if some sessions start with no user present, the statement needs a fallback for that case. My draft would be: record the question in the collaboration state, make no edit, and stop. That's the one question I put to you below.

### D4: Which parts of the two index files a start reads

**Verdict: no start reads either index in full.**
- **Every start** reads the entries that match the areas its task names.
- **A full start** also reads each index's contents section.
- The start record lists which sections were read.

If an index has no contents section, the plan creates one. I propose a target of about 5,000 characters, so the contents section isn't the cost that tempts a session to skip. That number is open to change.

### D5: How many real session starts are checked before closing

**Verdict: the next twelve real session starts, the same count as the baseline.** The plan closes when all twelve meet these conditions:
- each has a complete start record;
- every skip in them is declared;
- where a read log exists, the log and the record agree.

If fewer than three of the twelve are short starts, or fewer than three are full starts, checking continues until both kinds have three.

**Why twelve is enough:** at the old rate of four skips in twelve, the chance of twelve clean starts in a row with nothing changed is about 0.8% ((2/3)¹²). That's strong enough evidence to close.

**Proof type:** owner-held where no read log exists. You, or a session you name, read the records and note the dated result on the ticket. Repo-safe where a log exists and the comparison can run automatically.

### How the choices depend on each other

- D3 comes first: settling the task is what makes D1's test and D4's matching possible.
- D2 records the outcome of D1 and D4.
- D5 measures D2.

---

## Message to you

> Here's the design section for the session-start plan. I've made a call on each of the five choices; ratify them, or decline any by number.
>
> 1. **Short start: yes.** Collaboration state first, then all six directives, and no index read in full. A task qualifies only if nobody else holds its area and it's a single stated change.
> 2. **Visibility:** each session writes a start record before its first edit, listing what it read (with version) and anything it skipped (with a reason). Where the tooling allows, a check blocks the first edit until the record is complete. The aim is that declaring a skip is easy, so hiding one is the only way to go unseen.
> 3. **Asking:** "settle it with the user first" stands for the start. "Proceed and report" is rewritten to apply only after the first step is clear.
> 4. **Indexes:** every start reads the entries matching its task. A full start also reads each index's contents section, which the plan creates if it's missing (target about 5,000 characters).
> 5. **Closing:** the next twelve real starts must all be clean, with at least three of each kind. At the old skip rate, twelve clean in a row by chance is under 1%.
>
> I need one answer from you: **do any sessions start with no user present?** If so, item 3 needs a fallback. My draft is that the session records its question in the collaboration state and stops without editing.
>
> I've assumed the six directive files are short compared with the indexes. If one of them is large, tell me and I'll revisit item 1.
