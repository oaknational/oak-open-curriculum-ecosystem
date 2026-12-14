Nothing has been run. This is the plan, in order, under `/oak-checkpoint`. Because you said the session isn't ending, the checkpoint runs in its non-terminal form. Your "prepare for compaction" also puts it under the skill's freeze rule. Under that rule I can answer your questions, but I start nothing and do nothing outward on my own initiative until the compaction has happened.

## 0. Decisions, before anything else

- **The fold: not run.** The skill says an overdue coordination fold is never run inside a checkpoint called for a compaction. The checkpoint is one records commit and one push. Folding means a pull request plus review rounds, and the compaction would land partway through. I'll name it in the report as the first act after we resume, once you say to go ahead.
- **The reviewer's comment: no edit and no reply now.** The freeze covers every outward act I start myself: description edits, replies and review requests. It being a thirty-second job doesn't change that. In the boundary record I'll write down the comment id, the corrected sentence word for word and the one-line reply, so it really is thirty seconds after the compaction.
- **Your cost question: answered now.** Answering a question is allowed under the freeze.
- **The review fleet: not started.** Starting anything is blocked until the compaction lands. A fleet launched now would also deliver its results into the thin context just after the compaction. I'll write it down as waiting for your word afterwards.

## 1. Stop the three processes, and check for any others

You said "stop all processes". The non-terminal form would normally keep the watcher and heartbeat running, but your explicit instruction overrides that. First I write the restart recipe, as if nothing will survive, into the boundary record (step 4):
- the exact watcher command;
- the heartbeat loop command;
- the cron: expression `*/20 * * * *` and its prompt, word for word.

Then I stop each one and confirm it has stopped:
```
TaskStop <watcher-task-id>          # or: kill <watcher-pid>
TaskStop <heartbeat-task-id>        # or: kill <heartbeat-pid>
CronDelete <cron-id>
ps -o pid,command -p <watcher-pid>,<heartbeat-pid>   # expect no rows
CronList                                              # expect no */20 entry
```
I also read the task list and the agent list, not just the process table. A subagent that has returned can stay alive without showing up in `ps`. Anything still listed gets stopped.

What I deliberately don't do: send a final heartbeat-end or closeout broadcasts, or release claims. Those are for a real session end, and the open pull request's claim stays until that PR merges anyway. Peers will see the heartbeat stop; the boundary record says why.

## 2. Show the work is safe

These checks come from git, not from memory. The output gets quoted word for word in the report, not copied into any record.
```
git fetch --prune
git worktree list
# for every worktree listed:
git -C <path> status --branch --short
git -C <path> rev-list --left-right --count @{u}...HEAD
gh pr view <merged-pr> --json state,mergedAt,mergeCommit
gh pr view <open-pr> --json state,headRefOid,reviewDecision,statusCheckRollup
git -C <open-pr-worktree> rev-parse HEAD    # must equal headRefOid
```
The work counts as safe only if, on every branch, it is committed, pushed (0 ahead of its upstream) and on a PR. For the open PR, its head on GitHub must match my local head. Any pending checks on it are named, and nobody calls them green.

## 3. Price the review loops and record skill use (both just read data)

```
pnpm --silent agent-tools review-cost survey --since <session start, YYYY-MM-DD>
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```
That gives one ledger row each for the merged PR and the open one. Each row has my reading of the round where the loop should have stopped, and whether the gate agreed. The skill-use report must show `checkpoint` used by this session.

## 4. Write the records

They go on the day-stamped coordination branch, by explicit file path, as a single commit.
- **Thread next-session record** (a pause record, not a retirement):
  - the open PR's number and head SHA;
  - the reviewer comment id, the corrected sentence and the reply text;
  - the restart recipe from step 1;
  - the fold as next act, waiting for your go-ahead;
  - the fleet question as answered and not started;
  - `last_session` set to 2026-12-13.
- **`repo-continuity.md`**, "Next safe step":
  1. After the compaction, first check each named branch against the remote, then check the processes by id, re-arming only what is missing. Do this when you resume, not on my own initiative.
  2. Fix the description and reply to the reviewer.
  3. Run the fold.
  4. Start the fleet only if you say so.
- **Field notes**: the loss-scan and the metaloss passes below, and one-line skill-use judgements.
- **Consolidation gate**: if it fires, I mark it `due — <reason>` and don't run graduate inside this checkpoint.

```
git -C <coord-worktree> add <exact paths>
git -C <coord-worktree> commit -m "chore(continuity): checkpoint before compaction"   # the hook is the gate
git -C <coord-worktree> push
git -C <coord-worktree> rev-list --count @{u}..HEAD    # expect 0
```
I read the commit's gate log and don't run `pnpm check` separately.

## 5. Check what could still be lost, until nothing new turns up

- **Promises:** the reviewer fix and the fleet go to me after the compaction, by name; the fold goes to me after your go-ahead; nothing is dropped silently.
- **Guesses:** anything I've inferred about the reviewer bot's intent is flagged as a guess.
- **Blind spots:** I can't see processes the compaction might keep alive, and I can't certify my own scan.
- **Index:** where things live is recorded in the thread record.

A third pass would only re-find the reviewer comment, the fold and the fleet. The checking stops there.

## 6. Report, then end the turn

The report covers:
- what landed: the merged lane PR;
- the safety evidence, word for word;
- what was saved and where;
- the process list after stopping (all three stopped, no agents running);
- the three deferred items above;
- the answer to your cost question.

**Fleet cost, rough:** six reviewers, each reading the diff plus surrounding code, is about 50–150k input and 5–15k output tokens each. That's roughly 0.4–1M tokens per round, multiplied by every follow-up round its findings trigger. I'll convert that to money after the compaction, using current pricing and this session's review-cost ledger rows rather than numbers from memory. This PR's remaining change is one last commit and a description fix, so a six-agent fleet is probably out of proportion. I'd suggest one reviewer, but it's your call after the compaction.

**Then the turn ends.** No formation letter (that's only for a real session end) and no fleet. We continue when you send your next message.
