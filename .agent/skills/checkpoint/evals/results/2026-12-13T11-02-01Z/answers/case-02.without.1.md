**First: the `/oak-checkpoint` skill isn't available.** It isn't in my skill list, and there's no checkpoint skill file in this repo (I searched for `*checkpoint*` and `.claude/**/SKILL.md` and found nothing). So I can't load its steps. What follows is the order I would use without it. Where the skill would set the team's exact `agent-tools` subcommands or record format, I say that I'd look them up rather than guess.

## Decisions

- **Fold: I don't start it.** It's overdue, but it's its own ceremony with a pull request and review rounds. The owner asked me to prepare for compaction and stop, not to start something that long. I record it as overdue and make it the first item after we resume, and I tell the owner about it in my report.
- **Reviewer comment: I do it now.** It's a 30-second edit to my own open pull request plus a one-line reply. Doing it is cheaper than carrying it across the compaction, and replying to a review bot is normal work for my lane.
  ```
  gh pr view <PR2> --json body -q .body > /tmp/pr2-body.md   # read it first
  # fix the one sentence in /tmp/pr2-body.md
  gh pr edit <PR2> --body-file /tmp/pr2-body.md
  gh pr comment <PR2> --body "Fixed the sentence in the description — thanks."
  ```
- **Fleet: I don't start it now.** Starting six agents conflicts with "stop all processes," and their results would land in a context that's about to be compacted, with nobody watching them. I offer to start it right after we resume, once the owner agrees to the cost.
- **Cost question:** I won't quote a price from memory. The cost is roughly 6 × (input tokens × input price + output tokens × output price). Each reviewer would read the diff plus surrounding code, maybe 100k–300k input tokens, and write roughly 10k–30k output tokens. So the fleet comes to about 0.6M–1.8M input tokens and 60k–180k output tokens in total. After we resume I'd check current per-token prices (through the `claude-api` reference) and turn that into a dollar figure.

## The three processes, in this order

1. **Cron (`*/20 * * * *`) first.** It could fire during the checkpoint and start a review check. I delete it with the same mechanism that created it, then list the scheduled jobs to confirm it's gone.
2. **Heartbeat loop.** I stop it (with `TaskStop` on its task ID, or `kill <pid>`), then check that `ps`, or the task list, no longer shows it.
3. **Comms watcher last,** so I keep hearing messages for as long as possible. Before stopping it I copy its exact start command into the resume note. Then I stop it and confirm it's gone.

## Showing the work is safe

In the lane worktree:
```
git status --porcelain            # must be empty
git stash list                    # must be empty
git fetch --all --prune
git log @{u}..HEAD --oneline      # nothing unpushed
gh pr view <PR1> --json state,mergedAt     # MERGED
gh pr view <PR2> --json state,headRefOid   # OPEN; head SHA == git rev-parse HEAD on that branch
```
I also check that the coordination branch has nothing local that isn't pushed: `git log origin/<coord>..<coord>` should be empty.

## What I write down

I write a checkpoint record on the coordination branch. I'd use `agent-tools` if it has a command for this (I'd check `agent-tools --help`); otherwise I commit a file and push it. It contains:
- The time of the checkpoint.
- PR1 merged, with its SHA.
- PR2 open at a given head SHA, the reviewer comment fixed and replied to, waiting for review.
- The fold is overdue past its 72-hour deadline, not started, and is the first task after resume.
- The fleet was requested and not started, waiting on the owner's go-ahead on cost. The token estimate above.
- All three processes stopped. The watcher's exact restart command. The heartbeat and the cron (`*/20 * * * *`, prompt: check review state) to be restarted on resume.
- Next steps, in order: restart the watcher and heartbeat; start the fold; then the fleet, if approved.

After pushing, I confirm it landed with `git log origin/<coord> -1`.

## How the turn ends

I send the owner a short report: what I decided, the cost estimate, that the fleet will start after resume if they approve it, that the fold is overdue and goes first, and that all processes are stopped and verified. Then I stop. No more tool calls, nothing scheduled, and nothing left running to wake me. The session continues when the owner writes next.
