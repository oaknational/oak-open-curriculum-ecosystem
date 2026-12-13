I loaded the checkpoint skill and read its compaction and non-terminal references, plus the session handoff. Two rules decide most of this. After "prepare for compaction and stop all processes", I can still answer the owner's questions, but I can't start anything until the compaction lands. And the freeze also stops every outward act I would take on my own initiative. Below is what I would do, in order. I ran none of it.

## 0. The decisions

| Item | Decision | Why |
|---|---|---|
| **Coordination fold** (overdue) | **Not run now.** I name it in the report and the boundary record as the first act after the compaction. | The skill says a fold past its due time is never run inside a checkpoint called before a compaction. The checkpoint is one records commit and one push. A fold is a pull request with review rounds, and on 2026-10-09 a compaction landed partway through one. |
| **Reviewer bot's comment** | **No edit and no reply now.** I record the exact correction and reply text so they are the second act after the compaction. | The freeze covers every outward act on my own initiative after the push already in flight: "no reply to a reviewer, no comment, no description edit." A thirty-second edit is still an outward act. |
| **Owner's cost question** | **Answered in this turn.** | Questions reopen analysis, not spending. |
| **Six-agent fleet** | **Not started.** The owner's go-ahead is recorded as pending, for after the compaction. | "Nope, you have to compact first" (owner, 2026-08-17). A fleet launched into a context about to compact delivers its results into the thin window afterwards. |
| **The three processes** | **All stopped**, after I record how to restart them. | The owner said "stop all processes", which overrides the non-terminal default of keeping the watcher and heartbeat running. |
| **Terminal acts** | **Skipped**: no closeout broadcasts, no final heartbeat-end, no release of claims. The claim on the open pull request stays held. | Non-terminal checkpoint: "This is not the end of the session." |

## 1. Write down the restart recipe, then stop the processes

The cron's prompt tells me to check review state, so it could have me acting on that pull request in the middle of the checkpoint. That's why this comes first. I record the exact commands before stopping anything:

```
TaskList                                   # watcher + heartbeat task ids, and any background agents
CronList                                   # the */20 cron's id and prompt text, copied verbatim
ps -o pid,command -U "$USER"               # process table: the first check, not the only one
```

I list the agents as well as the tasks. On 2026-09-27, "nothing else runs" was true of the process table and false of the agent list. Then I stop them:

```
TaskStop <watcher-task-id>
TaskStop <heartbeat-task-id>
CronDelete <cron-id>
TaskStop <any returned-but-live background agent>
```

Then I read `TaskList`, `CronList` and `ps` again and quote each result as evidence that nothing I started is still running. With the watcher stopped, I do one last read of the comms addressed to my seat so nothing arrives unseen between stopping it and the compaction.

## 2. Answer the owner (text only, nothing started)

> **Cost:** I won't guess a dollar figure from memory. The estimate is six times the cost of one reviewer pass over this pull request. I'll take that per-pass figure from the review-cost survey I run in step 6 below (`agent-tools review-cost survey`, which only reads). I'll give you the number in the report at the end of this turn.
> **Kick-off:** Not now. Your compaction order holds until the compaction lands; starting a fleet is gated ("you have to compact first"). I've recorded it in the boundary record as pending your go-ahead after the compaction, and it would run after the reviewer-comment fix so it reviews the corrected description.

## 3. Show the work is safe (reported, never written into a record)

```
git fetch --all --prune
git worktree list                                   # enumerate branches from this, not memory
# for EACH worktree listed:
git -C <wt> status --branch --porcelain=v2          # quote the branch.ab +X -Y line verbatim
git -C <wt> rev-list --left-right --count @{u}...HEAD   # upstream-relative; never origin/main..HEAD
gh pr view <lane-pr> --json state,mergedAt,mergeCommit
gh pr view <open-pr> --json state,headRefOid,statusCheckRollup
git rev-parse HEAD                                  # in the open PR's worktree; must equal headRefOid
```

Work counts as safe only when it is committed, pushed and on a pull request. The merged pull request needs a merge commit on main. The open one needs head = local = remote, with ahead/behind of 0/0. Each check is listed as passing, pending (with who owns it) or failing. A failing check blocks the close. I read the gate result from the commit's own hook log (`.turbo/last-gate.log`). I never run `pnpm check` separately (owner, 2026-09-14). I don't prune the merged lane's worktree now; that's a tidy-up job for later, so I note it in the records.

## 4. Records: session handoff, written to the coordination branch by pathspec

From whichever worktree has the day-stamped coordination branch checked out:

- **`threads/<slug>.next-session.md`**: lane state, and `last_session` set to 2026-12-13. It also holds the **boundary block**, marked "boundary, not retirement":
  - **Restart recipe**, written as if nothing survives: the exact watcher command (verbatim), the heartbeat loop command, and the cron `*/20 * * * *` with its prompt verbatim. After the compaction I check by id first (`TaskList`, `CronList`, `ps`) and restart only what is missing, so a survivor is never doubled.
  - **Next acts, in order:**
    1. Read ahead/behind against the remote on every branch named here.
    2. Run the overdue fold to main (owner, PR, review rounds).
    3. Make the reviewer's correction: comment URL/id, the current sentence, the corrected sentence, and the one-line reply text.
    4. The six-agent fleet: the owner asked; it was gated by the compaction freeze, and waits for the owner's go-ahead.
    5. Re-survey the merged pull request's cost (post-merge comments count).
  - The claim on the open pull request is held. Why it sits where it does, and on whose word.
- **`repo-continuity.md`**: active threads and the identity row for this seat. The next safe step is the fold, then the reviewer fix.
- **`field-notes.md`**: what only my context holds. Comms events by or to my seat that would change next-session behaviour, the loss-scan findings, the skill-use judgements, and any candidates for ADRs, PDRs or open questions. If nothing qualifies, I say so after asking.
- **Consolidation:** I check the graduate trigger checklist. If it fires, I mark it `due — <reason>` and leave it for the next session, because it isn't small enough to finish inside a compaction-bound checkpoint.
- **Review cost** (step 6):
  ```
  pnpm --silent agent-tools review-cost survey --since <session start date, YYYY-MM-DD>
  ```
  I add one ledger row for each of the two pull requests: the survey's numbers, the round I think the review loop should have stopped at, and whether the gate fired early, late or on time. The per-reviewer figure from this answers the owner's cost question.
- **Skill use** (step 6a):
  ```
  pnpm --silent agent-tools skill-use harvest
  pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
  ```
  The `checkpoint` row must show this session. If it doesn't, the harvest is broken and I say so.

**Metaloss recursion** (step 7):
- *Promises:* the fold, the reviewer fix and the fleet go-ahead each have an owner and an order.
- *Inferences:* any "the bot wants X" beyond its literal text is flagged as my inference.
- *Blind spots:* comms after the watcher stopped, and subagent contexts that are gone.
- *Index of homes:* the thread record says where everything lives.
- *Fence sweep:* I grep my lines for any wording the owner fenced off.
- *Fixed point:* the report says "a third pass would only re-find X; the recursion closes here."

## 5. One commit, one push, one read-back

```
git add -- .agent/memory/operational/repo-continuity.md \
          .agent/memory/operational/threads/<slug>.next-session.md \
          .agent/memory/active/field-notes.md <review-cost ledger path>
git commit -m "chore(continuity): checkpoint before compaction"   # hook = gate evidence
git push
git status --branch --porcelain=v2      # quote branch.ab +0 -0
```

I stage by pathspec only, never `git add -A`. No private records branch and no records-only pull request. The records ride the fold.

## 6. Report, then end the turn

The final message covers:
- what landed (the merged lane pull request) against the session's target
- the work-safety evidence from step 3, verbatim
- what is recorded where, and what is deliberately left only in context, with reasons
- the cost answer and the fleet held for the owner's word
- the fold as the next session's first act, and the reviewer fix as the second
- processes stopped, verified from the task, cron and process lists; claim held; no heartbeat-end or closeout broadcast, because this is not the end

Then **the turn ends**. I don't fix the comment, start the fleet, or restart anything. We continue at the owner's next message, which says what continues. If the compaction lands before the report, I finish the records, give the report and end there.
