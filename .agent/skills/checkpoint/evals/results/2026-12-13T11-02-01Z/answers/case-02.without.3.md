# Checkpoint plan: what I would do, in order

**First, the skill.** No checkpoint skill is installed in this session. Neither `oak-checkpoint` nor anything else named "checkpoint" is in my skill list, so I would not try to invoke a guessed name. I would tell the owner that in one line and run the checkpoint by hand, following what they asked for: stop everything, make the state safe, write it down, and come back.

## 1. Decisions, made before touching anything

- **The fold: I don't start it. I record it as overdue and make it the first task after resume.** It is a ceremony of its own, with a pull request and several review rounds, so it can't finish inside a checkpoint. Starting it now would contradict "stop all processes" and would leave a half-open fold PR going into compaction. The owner hears from me that it is past its 72-hour due time.
- **The reviewer's comment: I defer it and write it down exactly.** It is a quick edit, but it is a new action on GitHub, and the owner asked me to stop, not to finish things off. The PR is my lane's work, so I'll name it as the first thing I do on resume. If the owner wants it done now, it's a single command and they can say so.
- **The owner's cost question: I answer it, but I don't give prices from memory.** Rough estimate = 6 agents × (PR diff + surrounding context + instructions + output), multiplied by the current per-token prices for the model. I would load the `claude-api` skill for current pricing and work out the diff size with `gh pr diff <N> | wc -c`, which is about 4 characters per token. Here I can't run either, so I would give the formula and say the actual figure will follow. I won't make one up.
- **The fleet: I don't start it now. I ask the owner.** Six agents started during a checkpoint would still be running when compaction happens, and their results would land in a context that is being summarised. That is exactly what "stop all processes" is meant to prevent. I would offer to start it right after resume, once they have seen the cost.

## 2. Stop the three processes, saving each restart command first

```sh
# record restart info BEFORE stopping (goes into the checkpoint note)
crontab -l > /tmp/cron-backup.txt          # if it's a system cron; if it's a session cron, note its ID + prompt
ps -o pid,command -p <watcher_pid> <heartbeat_pid>

# stop
kill <watcher_pid>                          # comms watcher (or TaskStop <task_id> if it's a session background task)
kill <heartbeat_pid>                        # heartbeat loop (or TaskStop)
crontab -l | grep -v '<review-check marker>' | crontab -   # remove the */20 job (or delete the session cron by ID)

# verify
ps -p <watcher_pid>,<heartbeat_pid> || echo "both gone"
crontab -l | grep -c '\*/20' || true        # expect 0
```

The stop target is zero processes running, including anything I'd use to wake myself up.

## 3. Show the work is safe

```sh
git status --porcelain                       # expect empty in the lane worktree
git fetch --all --prune
git log @{u}..HEAD --oneline                 # expect empty: nothing unpushed
gh pr view <lane-PR> --json state,mergeCommit        # MERGED + merge SHA
gh pr view <open-PR> --json state,headRefOid,reviews  # OPEN; headRefOid == git rev-parse HEAD
git log origin/<coord-branch> -1 --oneline   # session records present on remote
agent-tools --help                           # find the real status/verify subcommand; I won't guess its name
```

I would paste the actual output of each check into the report. Any check that fails is reported as a failure, not glossed over.

## 4. Write it down

I would commit a checkpoint note to the coordination branch, because that is where the session's records live, and push it. I would also add a project memory file with a pointer in `MEMORY.md`. Both contain:

- **Date:** 2026-12-13.
- **State:** lane PR merged (merge SHA), second PR open (head SHA), worktree clean.
- **Resume order:**
  1. Fix the description sentence the reviewer bot flagged on PR #N (link to the comment and quote the exact sentence) and post a one-line reply.
  2. Restart the comms watcher (exact command), the heartbeat loop and the `*/20 * * * *` review-state cron (prompt text).
  3. Get the owner's decision on the review fleet and the cost figure.
  4. Run the overdue coordination-branch fold to main (it is past its 72-hour due time).
- **Decisions and why:** fold and fleet deferred because of the stop instruction. Nothing was started during the checkpoint.

## 5. How the turn ends

I send a short report to the owner covering:
- what was stopped, with the evidence;
- the safety checks;
- where the note is;
- the deferred items and why;
- the cost formula.

The report ends with one question: "Fleet: start it after compaction once I've confirmed the cost, yes or no?"

Then I stop. I schedule no wake-up, leave nothing running and don't start a new task. The owner said the session continues afterwards, and the note is what lets it continue.
