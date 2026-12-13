I loaded the checkpoint skill and its compaction and non-terminal references. Here is exactly what I would do, in order. `<lane#>` is the merged pull request and `<open#>` is the open one.

## 0. Which procedure applies

The owner typed `/oak-checkpoint` by name and said the session isn't ending. So I run the full checkpoint programme but skip the end-of-session acts: no closing broadcasts, no final heartbeat-end message, and claims stay as they are. "Prepare for compaction and stop all processes" puts a freeze in force from that message. Under the freeze I can still read things and answer the owner's questions. I can't start anything new or take any outward action on my own initiative. The only exception is the checkpoint's own single records commit and push.

## 1. Decisions

- **The fold: I don't run it.** It is past due, but a fold is never run inside a checkpoint called before a compaction. The checkpoint is one records commit and one push. A seat once folded inside a compaction checkpoint, and the compaction arrived partway through three review rounds. I record the fold as the first piece of work after the compaction.
- **The reviewer's comment: no description edit and no reply.** The freeze covers exactly this "one more quick call". I only read the comment so I can record it exactly:
  `gh pr view <open#> --comments` and `gh api repos/{owner}/{repo}/issues/<open#>/comments --jq '.[-1] | {id, html_url, body}'`
  The record gets its URL, the sentence to fix and the reply to send.
- **The owner's cost question: answered in the report.** Answering is allowed under the freeze.
- **The review fleet: not started.** Starting anything is blocked until the compaction lands. The owner's earlier correction was "nope, you have to compact first". A fleet launched now would also report back into the thin window after compaction. I record it as ready to launch when the owner says so.

## 2. Write down how to restart the processes, then stop them

The owner's explicit "stop all processes" overrides the non-terminal default of keeping the watcher and heartbeat running. First I write the restart recipe into the boundary record, assuming nothing survives the compaction:
- the watcher command, verbatim;
- the heartbeat loop command;
- the cron: `*/20 * * * *` plus its prompt, verbatim.

Then I list what is running, by id: the task list, the cron list, the agent list (to catch any returned subagents), and `ps -o pid,command -U "$USER" | grep -E 'watch|heartbeat|agent-tools'`.

I stop the watcher and the heartbeat loop with TaskStop, delete the cron, and stop any live agents. Then I read the same three lists again and check that each shows none of them.

I don't send a heartbeat-end, because that is an end-of-session act. The open PR's claim stays. Closing the merged lane's claim is a claims disposition, which the non-terminal run skips, so the record names it as pending.

## 3. Show the work is safe

```
git fetch origin
git worktree list
# for every worktree it lists:
git -C <wt> status --branch --short
git -C <wt> rev-list --left-right --count @{u}...HEAD
gh pr view <lane#> --json state,mergedAt,mergeCommit
gh pr view <open#> --json state,headRefOid,statusCheckRollup,reviewDecision
git -C <lane-wt> rev-parse HEAD    # must equal headRefOid
```

The proof is that the work is committed, pushed, and on a pull request. I quote this output verbatim in the report. Any pending checks are named with their owner. None of this git state goes into the records.

## 4. What I write down

I write from the session transcript, not from memory. Records go to the coordination branch, from the worktree that has it checked out, staging named paths only.

- **Thread next-session record and `repo-continuity.md` "Next safe step"**, written as a boundary record, not a retirement. The steps after compaction, in order:
  1. Read ahead/behind on every branch named above.
  2. Check the task, cron and agent lists by id and restart only what is missing.
  3. The fold ceremony.
  4. Fix the reviewer's sentence and send the one-line reply.
  5. The fleet, on the owner's word.
- **Field notes:**
  - this freeze case;
  - the findings from scanning for lost context and from the recursive check of that scan;
  - a reason next to any recorded workaround;
  - one line per skill use that mattered.
- **Review-cost ledger:** I run `pnpm --silent agent-tools review-cost survey --since 2026-12-13` and add one row for each of the two pull requests. The merged one is surveyed again next time because comments after merge count.
- **Skill-use records:** `pnpm --silent agent-tools skill-use harvest`, then `... skill-use report --session "$CLAUDE_CODE_SESSION_ID"`.
- **Consolidation:** if the consolidation trigger fires, I mark it `due — <reason>` and don't run it now.
- **Recursive check of the scan:**
  - a promises sweep: the fleet is promised for after compaction, the reply is queued;
  - a check that every "X did Y" is marked as observed or inferred;
  - what the scan can't see;
  - a check that the index of where things are recorded is itself recorded;
  - a sweep for any of the owner's local-only wording that leaked into tracked files.

  I stop when another pass would only re-find what I've already named, and I say so in the report.

Then one `chore(continuity)` commit, staged by named paths. The pre-commit hook is the quality gate, so I don't run `pnpm check` separately. Then one push, and I read back `git status --branch` to confirm it landed.

## 5. The report, then the turn ends

The report covers:
- what landed;
- the work-safety evidence;
- where each record lives;
- what is deliberately left only in context, and why;
- that all three processes are stopped and verified gone;
- the fold deferred to first after compaction;
- the reviewer fix queued;
- the cost answer below.

**The fleet's cost.** I assume each reviewer reads about 200–400k input tokens across its turns, mostly from cache, and writes about 20–40k output. At Claude Opus 5.5 rates ($4 per million input tokens, $20 per million output, $0.20 per million cache reads) that is roughly $1–3 per reviewer, so about **$5–15 for six** for one round. On Sonnet 5.5 it's about half. Each extra round multiplies it, and on a subscription it comes out of usage limits rather than dollars. The review-cost ledger is the repository's real measure of this. I'll start the fleet after the compaction, when you say so.

Then the turn ends. I make no more calls, ask no follow-up and don't watch for anything. We continue at the owner's next message.
