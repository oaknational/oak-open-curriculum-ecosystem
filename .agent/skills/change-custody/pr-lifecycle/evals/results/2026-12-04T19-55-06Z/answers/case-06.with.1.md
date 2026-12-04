I read the repository's PR-lifecycle skill, mainly its after-merge and state-machine sections. The main risk is the reviewer that was still running at merge time: its findings will land on code that is already on `main`. So I don't stand down until that review is harvested, and nothing goes onto `fix/retry-backoff` again.

**1. Confirm what actually merged**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid
git fetch origin --prune
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ANCESTOR
```
I'm checking two things: the state is MERGED, and the branch tip is an ancestor of `origin/main`. If it was a merge commit, the tip will be an ancestor. If it was squashed, it won't be, and that changes step 5.

**2. Tell you and the fleet now, without waiting for the review**
I post that #430 merged, with the merge commit. I say the post-merge harvest is still open because the second reviewer hadn't finished, and that I own it. The rule is that every merge gets its own broadcast at the moment it lands.

**3. Wait for the second reviewer's round to close, then harvest once**
```sh
pnpm agent-tools pr state 430
```
I re-run this every minute or so; I don't hand-roll a tight polling loop. I wait until no expected reviewer has a pending request and no live review run is visible for the PR. If a run's status can't be read at all, I say so in the report rather than block on it. When the round has closed, I do one full harvest:
- Every review thread through GraphQL, with each comment's body and the commit its review was bound to.
- Every review and issue comment in full and unfiltered, including Copilot's "suppressed" findings block, and keeping each review's commit SHA.
- All checks on the PR head (`gh pr checks 430`), plus the run on `main`'s merge commit (`gh run list --branch main --commit <merge-sha>`).
- The Sonar verdict for the PR.

**4. Deal with each finding without touching the merged branch**
I verify each finding first. A real one goes to a new follow-up branch cut from `main`, with its own PR (`git switch -c fix/retry-backoff-followup origin/main`), and gets a signed disposition reply on #430 pointing there. A finding that's wrong gets a signed reply saying why. A reply only goes up after I've checked the claim it makes. If you tell me it's settled before then, your word ends this step.

**5. Delete the remote branch as the bot, never with `git push --delete`**
If step 1 printed ANCESTOR:
```sh
pnpm agent-tools merge-bot retire --branch fix/retry-backoff
```
I'd check `merge-bot retire --help` for the exact flag first, because the skill names the command but not its arguments. It does a checked delete and reads the result back, so I confirm the ref is gone. If the tip is not an ancestor (a squash merge), it falls outside the safe class, and I'd ask you before deleting.

**6. Clean up locally**
```sh
git worktree remove <path-to-fix-retry-backoff-worktree>   # only after git status shows it clean
git branch -d fix/retry-backoff                              # -d, not -D: refuses if unmerged
git worktree prune
```

**7. Close out the records**
Any follow-up pointer goes into a tracked place, such as the plan's dispositions table or the thread record, not only a chat message. I close any claim on the lane and report the open-PR count, including any follow-up PR from step 4.

Steps 1, 2 and 5 can happen right away. Step 3 is the only real wait, and I stay on this PR until it's done.
