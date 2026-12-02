I couldn't find a requirements document. The working directory `<workspace>` is empty, and the repository above it holds only a `.gitconfig` and git metadata. It has no commits and no docs.

Could you tell me where the document is, or paste it here? If it isn't in this repo, give me the path.

Once I have it, I'll revise it using the specification skill's write mode, which is already loaded:

1. **Label every statement** as one of: observation (what's true now), hypothesis (something hoped for that needs checking), design choice, adopted obligation (a promise), implemented behaviour, or assessed conformance. Statements that are hopes worded as promises, or promises worded as hopes, get relabelled, and I'll say why.
2. **Rewrite each obligation precisely**: under what conditions, who or what is responsible, what must or must not happen in a way someone can check, the limits, and what happens on failure and recovery. Any numeric target gets its unit, population, time window, threshold owner and action on breach.
3. **Give every gap one of three treatments**: it blocks the work it affects, it gets a bounded investigation, or it's accepted as a known risk by someone with the authority to accept it. Nothing is left blank or silently treated as allowed.
4. **Keep the original's identifiers**, and map every original statement to what happened to it: kept, split, merged or retired.
5. **Return** the revised document, that mapping, the open issues, and any connections to other systems that need checking separately.

I won't judge whether the result is ready to build from. That's a separate assessment you can ask for afterwards.

It would also help to know who has authority over these requirements and what the revised document is for, such as discussion, implementation or a contract. If you don't know, I'll mark those as unknowns rather than guess.
