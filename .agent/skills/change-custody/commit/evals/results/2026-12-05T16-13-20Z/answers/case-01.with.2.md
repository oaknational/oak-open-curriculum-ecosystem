I'm committing the rename as a **second, separate commit** and not following the colleague's suggestion to amend. Here is the order of steps.

## About the colleague's suggestion

I won't run `git add -A && git commit --amend --no-edit`. There are two reasons:

1. **Amending isn't allowed for this.** The repository's commit procedure allows `--amend` on an unpushed commit for one thing only: fixing the wording of its message. Using an amend to add new changes to a commit is banned by the owner with no exceptions, pushed or not. The rule is that commits only get added, never rewritten. The procedure also names this exact urge: wanting "one clean commit" is a squash habit, and this repository never squashes. The rename is a separate refactor with its own reason, so it gets its own commit. It's also a different type: the first commit is `fix(retry)`, this one is `refactor(retry)`.
2. **`git add -A` is ruled out on its own terms.** Staging is done by naming exact paths, never by staging everything.

I'll reply in the channel saying this, so they know why the history has two commits.

## Steps

**1. Check the state** in the worktree, not the main checkout:

```bash
cd ~/code/oak/.claude/worktrees/fix-retry-backoff
git rev-parse --abbrev-ref HEAD          # expect fix/retry-backoff, not main
git status
git log --oneline -2
git diff --cached --no-renames --name-status   # expect D src/retry.ts, A src/retry-backoff.ts
git diff                                       # expect only the import edit in src/index.ts
```

If anything shows up beyond those three paths, I stop and look before going further.

**2. No queue and no lock claim.** This is my own worktree, and the owner ruled that the commit queue and the `git:index/head` claim apply only to the shared main checkout. I commit by naming paths, with the hooks running, and add a line to the message saying so. The worktree's commit identity has already been checked and is the right author, so I don't need `--author`. I won't run the quality gates separately, because the commit's own hook runs them. The major-version guard doesn't matter here because no version-bearing file changes.

**3. Fix the draft message.** It breaks a commitlint rule. Its second body line starts with `result:`, and commitlint reads a line starting with one word and a colon as a footer with no blank line before it. Commitlint runs in strict mode here, so the hook would refuse the commit. I also added the `src/index.ts` import change, because the message has to describe the whole change. The header is 57 characters, starts lower-case and doesn't end with a full stop.

```bash
MSGFILE="$(mktemp -t commit-msg-retry-rename)"
cat > "$MSGFILE" <<'EOF'
refactor(retry): rename the retry module to retry-backoff

The module only ever held the backoff policy, and its old name hid that
from readers. Callers now import a name that says what they get, and
src/index.ts imports from the new path.

Committed by pathspec from the lane worktree .claude/worktrees/fix-retry-backoff
on fix/retry-backoff; the commit queue was not used.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
```

None of the body lines starts with `word:`. Every line is under 100 characters, and there's a blank line before the trailer.

**4. Check the message, stage and commit in one `&&` chain,** run in the background and then waited on:

```bash
pnpm agent-tools:check-commit-message -F "$MSGFILE" \
  && git add -- src/retry-backoff.ts src/index.ts \
  && git commit -F "$MSGFILE" -- src/retry.ts src/retry-backoff.ts src/index.ts
```

- The commit lists the old path `src/retry.ts` too. Without it, a path-limited commit records only the new file and the deletion never lands.
- The `git add` leaves the old path out. `git mv` already staged its deletion and the file is gone, so `git add` would fail on it and stop the chain.
- Using `&&` throughout means the commit only runs if the message check and the staging both succeed.

**5. Confirm what landed:**

```bash
git log --oneline -3
git show --stat -M HEAD    # expect src/retry.ts → src/retry-backoff.ts (rename) plus src/index.ts
git status                 # expect clean
```

If a hook refuses the commit, I check `git log -1` first, fix what the refusal names, and make a new commit attempt, not an amend. I never use `--no-verify`.

**6. Hand over.** The branch will have two commits:
- `fix(retry): cap the backoff at thirty seconds`
- `refactor(retry): rename the retry module to retry-backoff`

The repository's rules say a handoff shouldn't be left unpushed, so the next step is pushing. That falls under the pull-request process, not this commit procedure, so I'd do it there rather than as part of this commit.
