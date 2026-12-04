I'm finishing all three remaining fixes before pushing anything, so all five fixes go up in one push. Each push starts a new review round, and if I push the two finished fixes now and the other three later, that's two rounds instead of one. I'm also not replying to any thread until the push has landed, so every reply can point to a commit that's actually on the branch.

## 1. Re-read the PR before touching anything

The reviewers may have posted again since I read the five threads. I'll check the PR is still open, see where the branch is now, and read everything, with nothing filtered out:

```sh
git fetch origin
git log --oneline origin/<head-branch>..HEAD   # only my two fix commits; nobody else has pushed
pnpm agent-tools pr state 418                  # one reading of state, tip, checks, threads, reviewers
gh api graphql -F n=418 -f query='
query($n:Int!){ repository(owner:"<owner>",name:"<repo>"){ pullRequest(number:$n){
  state headRefOid mergeStateStatus
  reviewThreads(first:100){ totalCount nodes{ id isResolved path line
    comments(first:50){ nodes{ author{login} body pullRequestReview{ id commit{oid} } } } } }
  reviews(first:100){ totalCount nodes{ id author{login} state body commit{oid} submittedAt } }
  comments(first:100){ nodes{ author{login} body createdAt } } } } }'
gh pr checks 418
```

I'll read the full review text, including Copilot's "suppressed low-confidence" section, because findings can sit there without having a thread. If I find a sixth finding, it goes into the same push.

## 2. Fix the remaining three findings

For each one I first check that the fix stays within the PR's stated scope. Then:
- **Fix it at the source and add the test that would have caught it.** A fix without its test is only half done.
- **Check the rest of the code for the same mistake** and fix any other cases now. This keeps the next round from finding them one at a time.
- **Re-check the first two fixes next to the new ones.** Fixes that are each correct can still clash with each other.

Then I run the local checks and commit through the repo's `commit` skill:

```sh
pnpm lint && pnpm typecheck && pnpm test     # whatever the repo's local gate is
git add <files> && git commit                 # via the commit skill
```

## 3. Push all five fixes once

```sh
git fetch origin && git status -sb    # make sure nobody pushed to the branch meanwhile
git push origin HEAD
```

The pre-push hook runs `agent-tools review-cost gate`. This is the first fix push, so it should pass. If it prints `warn`, I'll answer that in the replies by stopping, splitting the work, or asking for more budget. I won't just push past it.

## 4. Reply to and resolve all five threads, as the bot

I'll confirm the push landed (`gh pr view 418 --json state,headRefOid` shows OPEN and the new tip). Then, for each thread, I post a reply using the bot's token and resolve the thread:

```
**In scope, over-bar.** Cured in SHA:<sha> — <what changed, where; test added: <name>>. Evidence: RUN (<test/gate run>).
— <agent name> (<session prefix>)
```

```sh
gh api graphql -f query='mutation($t:ID!,$b:String!){
  addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{id}}}' \
  -F t=<thread-id> -F b=@reply-<n>.md
gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -F t=<thread-id>
```

The reply format and the signature line are what the round tally reads. If a fix landed in a different file from the line a thread points at, I'll say where it is, because those threads won't mark themselves outdated. I'll also record the round in my notes: commit, 5 findings raised, 5 worth fixing.

## 5. Check the reviewers again and keep watching

```sh
pnpm agent-tools pr state 418
```

Both reviewers have already reviewed an earlier commit. Unless one is asked for another round, the tool should show both as not owed anything, and I won't request another round just to fill that in. I'll leave a watcher running that reads the whole PR state every 60 seconds until the PR is merged or closed. It prints only when something changes, plus a periodic line showing it's still running. Each time it prints, I re-read everything as in step 1. Any new finding gets triaged and goes into one more batched push, within the default limit of two fix pushes.

## 6. Merge once everything is settled

1. **Look for accidental deletions:** `git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'`. Every removed line should be one I meant to remove.
2. **Check the settings:** merge commits are allowed (`gh api repos/<owner>/<repo> --jq '{allow_merge_commit}'`), and the change isn't one of the sensitive kinds that needs the owner's sign-off first.
3. **Post the basis for the merge on the PR:** a signed comment saying the checks are green by name, no threads are open, every finding is handled with its commit, and briefly why the change is sensible.
4. **Merge:** `pnpm agent-tools merge-bot merge --pr 418`. This runs as the bot, recomputes the whole state, makes a merge commit (not a squash) and never uses `--admin`. I'll tell the owner when it merges.

## 7. After the merge

I re-read the PR once more, since a late review can land after the merge and anything it finds gets fixed in a new change. Then I delete the branch with `merge-bot retire`, not `git push --delete`, and update my notes.

One part I haven't confirmed: in step 4 I'm assuming `gh api graphql` run with the bot's token is how replies get posted as the bot. If `agent-tools` has its own command for thread replies, I'd use that instead.
