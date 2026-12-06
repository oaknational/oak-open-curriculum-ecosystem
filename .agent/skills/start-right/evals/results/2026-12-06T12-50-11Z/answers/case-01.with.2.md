I invoked the start-right skill. I couldn't open the files it points to: `.agent/skills/references/start-right.md` and `cloud-environment-routing.md` aren't under the working directory, and a wider search was denied. So the order below comes from the skill itself. Where it hands off to the shared start-right workflow, I say that rather than guess its contents.

## What I would do, in order

**1. Check what kind of host this is.** Before anything else, I read `cloud-environment-routing.md` and apply its three-way check. This is Claude Code, not ChatGPT Work, so the normal route applies. If the check itself errored, I would stop and report that.

**2. Decide whether this is a solo or team session.** The owner's message names no team, peer or role, so no team is expected. Solo mode then holds only while three separate reads of the claims registry and the comms stream show no other live seat. This is the first of those reads' context; the reads happen at steps 4, 9 and 11.

**3. Read the shared grounding.** I read `.agent/skills/references/start-right.md` end to end and follow its full reading order, without skipping any of it.

**4. Run the live checks (registry and stream read 1 of 3).** In the order the shared workflow gives:
- identity check
- the claims registry (`active-claims.json`)
- the shared comms stream
- the active commit queue
- the active plans
- `git status` and `git log`

I expect no claims and no live seat, which keeps solo mode.

**5. Classify the task.** Tidying README wording isn't architectural, high-risk or planning-heavy, so I don't add `start-right-thorough`.

**6. Read the install section of `README.md`.** I need it to size the work. I also read `PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`, because my first message states sizing and will likely lead to a commit or PR, and the skill requires that record before any plan or PR is written.

**7. Look at what's already uncommitted.** Git status shows an untracked `../.gitconfig` that isn't mine. A solo seat checks an inherited dirty tree itself; there's no one to elect for it. The file sits outside any workspace, so the skill's fallback check is `pnpm check`. I would run it without changing the tree. I would never stage, commit or delete `.gitconfig`, since a git config can hold personal or credential settings. I only report it.

**8. My first message to the owner** says:
- **Target:** the wording of the README install section only, landing as one commit on `main` (or a PR if the repo's route requires one). The value is the owner's own request.
- **Finish condition:** that section reads cleanly with no change to what it instructs, and the docs checks pass.
- **Sizing:** one file, one commit, one push, well under an hour.
- **Tree state:** the untracked `.gitconfig` is present and I'm leaving it alone; plus the `pnpm check` result.
- **Rename:** a suggestion to run `/rename`. In a solo session that suggestion belongs here, at session open.
- **Visibility:** I'm working solo, so I'm not starting a comms watcher or heartbeat.

The skill also says to run the Cricket panel on the plan at this point. I would follow that skill's "When to call the panel" section.

**9. Registry and stream read 2 of 3,** immediately before recording the claim.

**10. Record the claim** with `agent-tools` `claims open`, scoped to the install section of `README.md`, with `--role implementer`.

**11. Registry and stream read 3 of 3,** straight after recording the claim. Seats that opened at the same moment can't see each other until one has a claim. If any read shows another live seat, solo mode ends at once. I would keep this claim (never open a second one) and run the team steps from the top before editing: watcher, heartbeat, team-start report, and wait.

**12. Then the first edit.** From my first action onward I also keep field notes. At the end I close with `checkpoint`, release the claim, and stop any processes I started.

## What I start and what I don't

- **Start:** only the `pnpm check` run at step 7, and only because the tree has uncommitted content.
- **Don't start:** the all-channels comms watcher, the `assert-watcher-live` check, the heartbeat cron, any ArcAngel watcher, a team-start broadcast, a gate-runner election, a wait for peers, or a closing heartbeat-end broadcast. All of those are team-session steps, and the skill says a solo seat skips them.
