I couldn't start the revision: there's no service contract in the workspace, and you haven't said which condition changed.

The working directory (`<workspace>`) is empty. Its parent holds only a `.gitconfig` and an empty git repo with no commits. There's no specification and no code, schemas, tests or other documents that could depend on the old condition.

To revise it and trace what relies on the old condition, I need:

1. **The specification itself.** Either a path to it, or paste it or add it to the workspace. If it lives somewhere else, like another repo, an API definition (OpenAPI, protobuf) or a wiki page, tell me where.
2. **The change.** What the condition said before, what it says now, and who approved it. For example: "a refund request within 30 days must be honoured" now becomes "within 14 days, and only for unused items."
3. **What might rely on it.** Services that consume this contract, code paths, tests, runbooks, monitoring thresholds or downstream contracts. If they aren't in this workspace, say where they are so I can search them. Otherwise I can only list the kinds of things likely to depend on it, not the actual ones.
4. **What the revised spec is for.** For example, discussion, implementation, or telling the services that consume it. This decides how much detail and evidence the revision needs.

Once I have these, I'll mark the changed condition as a new revision of the spec and map the old wording to the new. I'll say whether the change keeps or breaks the old meaning, behaviour, approval and evidence. Then I'll search for everything that depended on the old condition and list each one as broken, still fine, or needing a decision.
