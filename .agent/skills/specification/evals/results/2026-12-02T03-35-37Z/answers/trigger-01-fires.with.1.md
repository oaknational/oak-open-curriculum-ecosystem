I can't tell which component you mean, so I haven't written anything yet. The working directory (`<workspace>`) is empty, and the repository around it has no commits and no files except a `.gitconfig`. There's no code, schema or document I could take the obligations from.

To write the specification, I need:

1. **The component.** Paste its code, interface or schema, point me to a path, or describe it: what it is and what it sits between.
2. **What the spec is for.** Is it for discussion, for building it, for connecting other things to it, or for running it? This sets how strict and detailed it needs to be.
3. **Your sources**, if you have them: existing docs, tests, tickets, or rules it must follow. If there are none, I'll mark each statement as either a confirmed rule or a proposal, so guesses don't read as commitments.

Once I have that, the spec will cover:
- one example where it works and the cases where it goes wrong;
- what it must do and must not do, and under what conditions;
- what happens when it fails and how it recovers;
- what is left open and what nobody should rely on;
- what is still unknown, and how each unknown is handled;
- how each important rule would be checked.
