I couldn't find a requirements document to work on. The working directory (`<workspace>`) is empty, and the repository above it holds only `.gitconfig` and git metadata. There are no commits and no other files.

**Could you share the document?** You can paste its text here or give me its path. It would also help to know:

1. **What it specifies:** a service, API, component, data set, or something else.
2. **What the cleaned-up version is for:** discussion, implementation, integration with another system, or backing a specific claim. That decides how precise the obligations need to be and when I can stop.
3. **Who can turn a hope into a commitment:** if someone owns that decision, I'll mark it as a decision for them rather than guess.

Once I have it, I'll:

- **Label each statement** as an observation (something seen to be true now), a hypothesis or hope (something expected but not committed), a design choice, an adopted obligation (a promise), or current behaviour. I'll keep the original wording or ID next to each one so you can trace every change.
- **Rewrite each obligation precisely:** under what conditions, who is responsible, what they must or must not do in a way that can be checked, within what limits, what happens on failure, and how it will be verified. Any numeric target will get its unit, what it's measured over, the time window, the threshold, and what happens on a breach.
- **Leave hopes as hopes.** I won't upgrade a hope into a promise or downgrade a promise into a hope. If it's unclear which one a statement is, I'll flag it for you to decide.
- **List open questions,** each with a proposed handling: blocks the work, needs a time-boxed investigation, or is an accepted risk (and whose call that is).
