I can't start the revision yet. Your working directory (`<workspace>`) is empty, and the repository has no commits. The only file is a `.gitconfig`. So there's no service contract, specification or code for me to revise or search. Your message also doesn't say which condition changed.

To do this, I need:

1. **The contract or specification.** A file path, a pasted copy, or the repository it's in. If there's no written specification yet, tell me what the service is and where its behaviour is defined (API schema, code and tests, documentation).
2. **The change.** The old condition and the new one, for example "requests are idempotent only within 24h" becoming "within 1h".
3. **Who made the change, and when it takes effect.** Is it already adopted or still a proposal? Is there a cut-over date, and do old and new have to coexist for a while?
4. **Where to look for things that depend on it.** Which repositories, services, client code, tests, runbooks or other specifications should I search? I'll only search what you point me to.

Once I have those, I'll:
- Update the condition in the specification and mark it as a new revision.
- Search the material you name for anything that depends on the old condition.
- Say whether the change breaks the meaning, the behaviour, the authority or the evidence (such as existing tests) that each dependent relies on.
- List anything still open, with how each should be handled.

If a consumer that depends on the old condition needs a closer look, I'll flag it as a separate check of that connection rather than rewriting that consumer's contract.
