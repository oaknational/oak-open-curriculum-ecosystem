# Semantic Merge: anti-patterns

Part of [the `semantic-merge` skill](../SKILL-CANONICAL.md). Read this when you choose how a conflicted memory file is resolved or landed (a `-X` strategy option, an auto-merge, `gh pr merge`), and again before you land it.

## Anti-patterns

- Letting `gh pr merge` / auto-merge line-merge these files.
- Resolving only the conflict markers and trusting git's auto-merged hunks.
- Dropping one side's entry to "simplify" or to fit a fitness limit.
- `-X ours` / `-X theirs` on memory files — each discards one side's concepts wholesale.
- `gh pr merge --delete-branch` while carrying uncommitted memory edits: it switches the
  local checkout to the base branch and aborts mid-way, scrambling the working tree (the
  remote merge still succeeds; the local tree is the casualty).
