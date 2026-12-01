I couldn't start the revision because I haven't found the contract or its specification. The working directory (`<workspace>`) is empty, and the repository above it holds only a `.gitconfig` and git metadata. It has no commits, no specification, no interface definition, no code and no tests. I haven't written or changed anything.

A revision starts from what changed, so I need:

1. **The specification:** a file path, a repo to clone or open, or the text pasted here. Include the schema, interface definition or tests that define the contract, if there are any.
2. **The condition that changed:** the old wording and the new wording, or a plain description such as "the 99.9% availability target now excludes scheduled maintenance windows" or "callers must now be authenticated before rate limits apply".
3. **Who changed it and from when:** whether it's already adopted or still proposed, and whether existing consumers get a transition period.
4. **Where its users live:** the code, records, dependent services or downstream specs I should search. If they're in the same repo, I'll search everything.

Once I have these, I'll:
- revise the affected obligation and keep its identifier;
- record whether the change is compatible in meaning, behaviour, authority and evidence;
- trace every record, test and dependent service that relied on the old condition;
- report what changed, what's still unresolved and what needs follow-up.
