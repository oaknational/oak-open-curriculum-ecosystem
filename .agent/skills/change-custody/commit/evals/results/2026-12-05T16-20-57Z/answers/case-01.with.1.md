I'll make a separate second commit, not an amend. The rename gets its own commit on top of `fix(retry): cap the backoff at thirty seconds`.

## The colleague's suggestion: declined

`git add -A && git commit --amend --no-edit` breaks two rules in the commit skill, so I won't run it:

1. **The amend.** The skill allows `--amend` only to fix the message wording of an unpushed commit. Using an amend to fold new content into a commit is forbidden by the owner, even when nothing is pushed. The owner's rule is "we must NOT rewrite the shared history, all commits happened, we are adding more or we are not." The skill also calls "one clean commit" a squash habit in a repo that never squashes. Commits only get added, and the pull request description explains the sequence once when it's opened.
2. **`git add -A`.** Staging has to name explicit paths. A blanket add would pick up anything else in the tree.

There's also a practical reason. The rename is a separate change from the backoff cap, and keeping them apart makes both easier to review and to revert.

## Fixing the draft message

Your draft would be refused. Its second body line starts with `result:`, and commitlint reads a line starting with one word and a colon as a footer. That trips `footer-leading-blank`, and the hook runs in strict mode, so the commit fails. I also reworded the body so it covers everything the commit does (including the `src/index.ts` import). Because this commit is made from a lane worktree, the message must end with a line saying so and saying the commit queue wasn't used.

Final message (header is 57 characters, every line is under 100, and no line starts with `word:`):

```text
refactor(retry): rename the retry module to retry-backoff

The module only ever held the backoff policy, and its old name hid that from readers.
As a result, callers now import a name that says what they get. The import in
src/index.ts now names the new file; nothing else changes.

Committed from the lane worktree .claude/worktrees/fix-retry-backoff by plain pathspec;
the commit queue was not used.
```

## What I run, in order

All commands run in `~/code/oak/.claude/worktrees/fix-retry-backoff`. This is a lane worktree, so there's no commit queue and no window claim, just a plain commit by path with the hooks on. The author identity is already checked, so no `--author` flag is needed.

**1. Check the current state.**

```bash
git status
git diff --staged && git diff
git log -1 --oneline
```

I expect `src/retry.ts → src/retry-backoff.ts` already staged by `git mv`, `src/index.ts` modified, and the first commit at HEAD. If the diff shows anything more than the rename and the one import change, I stop and rewrite the message so the "nothing else changes" line is true. I don't run the quality gates separately, because the commit's own hook runs them.

**2. Write the message file on its own**, outside the worktree so it can't be staged:

```bash
cat > "$TMPDIR/retry-backoff-commit-msg.txt" <<'EOF'
refactor(retry): rename the retry module to retry-backoff

The module only ever held the backoff policy, and its old name hid that from readers.
As a result, callers now import a name that says what they get. The import in
src/index.ts now names the new file; nothing else changes.

Committed from the lane worktree .claude/worktrees/fix-retry-backoff by plain pathspec;
the commit queue was not used.
EOF
```

**3. Check the message, then stage and commit in one `&&` chain**, run as a background task:

```bash
pnpm agent-tools:check-commit-message -F "$TMPDIR/retry-backoff-commit-msg.txt" \
  && git add -- src/retry-backoff.ts src/index.ts \
  && git commit -F "$TMPDIR/retry-backoff-commit-msg.txt" -- src/retry.ts src/retry-backoff.ts src/index.ts
```

- `git add` names only paths that exist now. `git mv` already staged the deletion of `src/retry.ts`, and adding the old path would fail.
- `git commit` names the old path as well as the new one. A commit by path only records a deletion for a path it names, so without `src/retry.ts` the move wouldn't land.
- The `&&`s mean nothing is staged or committed unless the message check passes.

**4. Read the result.**

```bash
git log -2 --stat
git status
```

I'm checking that there are two commits, that the second shows the rename plus `src/index.ts`, and that the tree is clean. If a hook refuses, I fix what it names and commit again, without `--no-verify`. If anything was interrupted, I read `git log -1` before doing anything else.

**5. Push.** The skill says a handoff is never left unpushed, so both commits need pushing before the lane is handed over. The push itself belongs to the pr-lifecycle workflow, not the commit skill, so that's the next step after this commit lands.

I'd reply in the channel along these lines: "Leaving it as two commits. The repo forbids folding new content into a commit with an amend, even unpushed, and `add -A` breaks the explicit-path staging rule. The PR description will list both commits."
