I couldn't find a checkpoint skill. `/oak-checkpoint` isn't in the skills I can load, and searching the working directory for a checkpoint skill or any `SKILL.md` found nothing. My wider search was blocked by permissions. So I haven't followed that skill's steps. The plan below is my own. I'm also not certain of the `agent-tools` subcommands, so those lines are placeholders to check against `agent-tools --help` first.

## Decisions

- **Fold:** I won't start it. It's a separate process with its own pull request and review rounds, and you asked me to stop processes, not open new work. It's overdue, so it goes at the top of the resume list and I tell you so.
- **Reviewer's comment:** I won't do it now, even though it takes 30 seconds. Editing the description and replying both post publicly to GitHub, and you asked me to stop, not finish pull request work. It goes on the resume list.
- **Fleet cost:** I won't guess a number from memory. Roughly, it's 6 × (diff size + context each reviewer reads + its output) × the current per-token price. I'd measure the diff size with `gh pr diff <PR2> | wc -c` and check current pricing before giving you a figure.
- **Starting the fleet:** No. Six agents running in the background contradicts "stop all processes", and they'd be launched right before a compaction that could lose track of them. I'll ask you to confirm after we resume.

## Steps, in order

1. **Record what the processes are before stopping them.** I write down the watcher's exact start command, the cron's ID, expression (`*/20 * * * *`) and prompt, and how the heartbeat was started.
2. **Stop all three.**
   - Watcher: `kill <watcher-pid>`, or `TaskStop <id>` if it's a harness background task.
   - Heartbeat: `kill <heartbeat-pid>`, or `TaskStop <id>`.
   - Cron: `CronDelete <cron-id>`. Once it's gone, nothing is watching the open pull request's review state, so I note that.
3. **Show the work is safe.**
   ```
   git status --porcelain            # expect empty
   git log @{u}..HEAD --oneline      # expect empty: nothing unpushed
   gh pr view <PR1> --json state,mergedAt
   gh pr view <PR2> --json state,headRefOid,reviewDecision
   git rev-parse HEAD                # matches PR2's headRefOid
   pgrep -fl '<watcher cmd>'; pgrep -fl heartbeat   # expect no output
   CronList                          # expect the cron gone
   ```
4. **Write the checkpoint.** I'd write it to the coordination branch (for example `agent-tools checkpoint write …`, syntax to be checked) and also as a `project` memory file plus its line in `MEMORY.md`. It covers:
   - Lane pull request merged; second pull request open, head `<sha>`.
   - To do on resume, in order:
     1. Fix the description sentence the bot flagged and reply in one line.
     2. Raise the overdue fold with you and run it.
     3. Ask you about the fleet, with a measured cost estimate.
     4. Restart the watcher with its saved command, the heartbeat, and the cron if you still want them.
   - Facts already settled, so they aren't re-checked: the merge, and that there's no uncommitted or unpushed work.
5. **End the turn.** I send you a short summary: the processes are stopped and verified, the work is pushed and clean, and the checkpoint is written, with the resume list. I add the fleet answer and the overdue fold, then stop. I make no further tool calls, don't start the compaction myself, and don't say "continuing…", because you said we continue afterwards.
