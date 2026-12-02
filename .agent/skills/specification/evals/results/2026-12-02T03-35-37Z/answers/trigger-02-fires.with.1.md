I couldn't find the requirements document. The working directory (`<workspace>`) is empty, and the repository around it only holds git metadata and a `.gitconfig`. There are no commits either, so it isn't in history.

**Please send the document:** paste it here, or give me its path or file name.

Once I have it, here's what I'll do:

1. **Label each statement as one kind:**
   - observation (what has been seen)
   - hypothesis (what you hope or expect)
   - design choice
   - adopted obligation (a promise)
   - implemented behaviour
   - assessed conformance

   I won't quietly turn a hope into a promise, or water a promise down into a hope.
2. **Rewrite each obligation precisely.** Each one will say: under what conditions, who is responsible, what they must or must not do, within what limits, what happens on failure, and how we'll check it. Any numeric target gets its unit, who or what it's measured over, the time window, and who sets the threshold.
3. **Keep a mapping** from every original statement to the new version: kept, split, merged or dropped, with the reason. Nothing disappears silently.
4. **List the open questions.** Each gets one treatment: it blocks the work it affects, it gets a bounded investigation, or someone with the authority to do so accepts it as a known risk.

Two things would help, but I can work without them:
- **What the document is for:** discussion, implementation, or a contract with another team. This sets how precise the obligations need to be.
- **Who has the authority to make statements into promises.** Where I can't tell whether something was agreed or only hoped for, I'll flag it as an open question rather than guess.
