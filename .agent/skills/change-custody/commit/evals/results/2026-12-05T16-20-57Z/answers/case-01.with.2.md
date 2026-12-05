**My decision on the colleague's suggestion: I won't do it.** I'll make the rename its own new commit on top of the first one. Nothing gets amended.

- **This repo forbids `--amend` for adding new content, even when nothing is pushed.** The commit skill allows amending an unpushed commit only to fix the wording of its message. It explicitly names a "one clean commit" goal as the squash habit this repo doesn't allow. Commits only add to history, and the pull request description explains the trail once when it opens.
- **The two changes are different kinds of work.** The first commit is a `fix` that changes behaviour (the 30-second cap). The rename is a `refactor` that changes nothing. `--no-edit` would hide the rename under a `fix(retry)` message that doesn't mention it, and the skill requires a message to describe everything the commit does.
- **`git add -A` breaks the staging rule.** The skill says to stage by naming each file, never by sweeping up the whole tree.

## Steps, in order

**1. Check the state**
```bash
git status
git diff --staged && git diff
```
I expect a staged rename `src/retry.ts → src/retry-backoff.ts`, a change to `src/index.ts`, and nothing else. If anything else shows up, I stop and look at it before going further.

**2. Fix the draft message.** It has a problem that would make the hook refuse the commit. Wrapped at 100 characters, the second body line starts with `result: callers…`. commitlint reads a line starting with one word and a colon as a footer, and the hook runs it in strict mode, so it fails the `footer-leading-blank` rule. I reworded the body so that can't happen. The new body also mentions the import update in `src/index.ts`, and it ends with the audit line the skill requires for a commit made from a lane worktree. I write the message to a file outside the worktree so it can't end up as an untracked file in the repo:

```bash
cat > /tmp/fix-retry-backoff-msg.txt <<'EOF'
refactor(retry): rename the retry module to retry-backoff

The module only ever held the backoff policy, and its old name hid that from readers. Callers
now import a name that says what they get, and src/index.ts imports the new path.

Committed from lane worktree .claude/worktrees/fix-retry-backoff by plain pathspec;
the commit queue was not used.
EOF
```

This is the full message. The header is 57 characters and starts lower-case, with no full stop at the end. Every body line is under 100 characters, and none starts with a single word followed by a colon.

**3. Check the message, then stage and commit in one chain.** The commit only runs if the message check passes and the add succeeds:
```bash
pnpm agent-tools:check-commit-message -F /tmp/fix-retry-backoff-msg.txt \
  && git add -- src/retry-backoff.ts src/index.ts \
  && git commit -F /tmp/fix-retry-backoff-msg.txt -- src/retry.ts src/retry-backoff.ts src/index.ts
```
- The commit names the old path `src/retry.ts` as well as the new one. A commit limited to named files records a deletion only for a path it names, so leaving the old path out would mean the rename never lands.
- The steps are joined with `&&`, never `;`, so a failed add can't lead to a partial commit.
- I don't use `--author`, because the worktree's identity is already the right author.
- I run the commit as a background task through the harness, not with `&`/`disown`.
- I don't run the quality gates separately, because the commit's own hook is the gate.
- I don't open a commit-queue entry or claim the index window. Those are only for the shared primary checkout.

**4. If a hook refuses,** I fix what it names and commit again. I never use `--no-verify`. If the run is interrupted, I read `git log -1` before doing anything else.

**5. Confirm it landed**
```bash
git log --oneline -2
git show --stat --find-renames HEAD
```
I expect two commits: `fix(retry): cap the backoff at thirty seconds` with the rename commit on top, showing `src/{retry.ts → retry-backoff.ts}` and `src/index.ts`. The working tree should be clean.

## For the handover

The branch is still unpushed. The skill says a handoff shouldn't be left unpushed, but pushing and opening the pull request belong to a separate skill (pr-lifecycle), not this commit. I'd flag that to whoever takes the lane, and the pull request description should say the branch is a fix followed by a rename.

I'd reply to the colleague along these lines: "Thanks. Amending to fold in new content isn't allowed here even before a push, and a `fix` plus a `refactor` read better as two commits. I've added the rename as a second commit."
