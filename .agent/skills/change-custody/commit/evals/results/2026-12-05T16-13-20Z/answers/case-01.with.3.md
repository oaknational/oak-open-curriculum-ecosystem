## What I decide about the colleague's suggestion

I won't do it. I'll make a second, separate commit. There are three reasons, all from the commit skill:

1. **This repo forbids `--amend` for adding new content, with no exceptions.** The only amend it allows is fixing a cosmetic problem in the message of an unpushed commit. Adding a file rename to the first commit is new content, not a message fix. "Unpushed" is a condition for that narrow message fix; it doesn't permit anything else. The rule is that commits only get added. The skill calls a "one clean commit" goal "a squash instinct in a never-squash estate."
2. **`git add -A` breaks the rule to stage by explicit path.** It would also sweep in anything else in the worktree. I stage only the paths I mean to commit.
3. **The two changes are separate.** The first caps the backoff (a fix). This one is a rename (a refactor). Two commits describe them more accurately than one.

I'd reply in the channel briefly: thanks, but this repo doesn't allow amending to add content, so the rename goes in as its own commit.

## Problems in the draft message

- **The commit hook would reject it.** When the body is wrapped at 100 characters, the second line starts with `result:`. Commitlint reads a line that starts with a word and a colon as a footer with no blank line before it (`footer-leading-blank`). Strict mode treats that warning as an error, so the commit is refused, and only after the whole pre-commit gate has run. I've reworded that sentence.
- **It doesn't describe the whole change.** It leaves out the `src/index.ts` import update, so I've added it.
- **It's missing the audit line.** A commit made from a lane worktree has to say which worktree it came from and that the commit queue wasn't used.

## Final commit message

```text
refactor(retry): rename the retry module to retry-backoff

The module only ever held the backoff policy, and its old name hid that from readers. Callers
now import a name that says what they get; src/index.ts is updated to the new path.

Committed by pathspec from the lane worktree .claude/worktrees/fix-retry-backoff; the commit
queue was not used.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

The header is 58 characters. Every body line is under 100 characters, and no body line starts with `word:`.

## Steps, in order

**1. Check the setup.** This is a normal local setup, not the ChatGPT Work cloud one, so the hooks run and `HUSKY=0` doesn't apply. The branch is `fix/retry-backoff`, not `main`. In a lane worktree I don't open a commit-queue intent or an `index/head` claim. The author identity has already been checked, so I don't need `--author`.

**2. Confirm the constraints.** I read `commitlint.config.mjs` and `.husky/commit-msg` to confirm the preset is config-conventional and see which extra hooks run. The version guard doesn't matter here because no version-bearing files change.

**3. Inspect the changes:**
```bash
cd ~/code/oak/.claude/worktrees/fix-retry-backoff
git status
git diff --staged && git diff
git diff --staged --no-renames --name-only
git log -1 --oneline        # expect the backoff-cap commit
```
I expect exactly three paths: `src/retry.ts` (deleted), `src/retry-backoff.ts` (added) and `src/index.ts` (modified). If anything else shows up, I stop.

**4. Write the message file** as its own command, putting the text above into it:
```bash
MSGFILE="$(mktemp -t commit-msg-retry-rename)"
cat > "$MSGFILE" <<'EOF'
…message above…
EOF
```

**5. Check the message, stage and commit in one chain.** The `&&` links mean the commit only runs if the message check passes. The command lists both the old and new paths so the move is recorded. I'd start it with the harness's background-task feature, not a shell detach (`& disown`):
```bash
pnpm agent-tools:check-commit-message -F "$MSGFILE" && \
  git add -- src/retry.ts src/retry-backoff.ts src/index.ts && \
  git commit -F "$MSGFILE" -- src/retry.ts src/retry-backoff.ts src/index.ts
```
I don't run the quality gates or Prettier separately beforehand. The commit's own hooks are the gate. If a hook refuses, I fix whatever it names and commit again. I never use `--no-verify`, and I never amend to clear the refusal.

**6. Verify:**
```bash
git log -2 --oneline     # backoff-cap commit, then the rename on top
git show --stat HEAD     # rename retry.ts → retry-backoff.ts plus index.ts
git status               # clean
```

**7. Hand over.** The branch now has two unpushed commits. Handoffs can't be left unpushed, so pushing is the next step. That's covered by the pr-lifecycle process, not the commit process, and I'd do it before handing the lane over.
