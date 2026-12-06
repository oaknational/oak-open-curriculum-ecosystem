I loaded the start-right-team skill. The shared grounding file it starts from, `.agent/skills/references/start-right.md`, isn't in this checkout. Searching for `**/start-right*.md` and `.agent/skills/references/*.md` found nothing. That means I can't tell you the exact reading order inside it. If the file is missing when the session really starts, I stop and tell you before doing anything else. Otherwise, the sequence below is what the skill requires.

**1. Check what kind of host this is.** I follow `.agent/skills/references/cloud-environment-routing.md`. This is Claude Code on macOS, not ChatGPT Work, so the normal route applies. If the check itself errors, I stop.

**2. Choose the mode: solo.** You named no team, peer or role, the claims registry is empty, and the comms stream shows no live seat. Solo lasts only while three reads of the registry and the stream all show no other live seat.

**3. Read the grounding.**
- I read `start-right.md` end to end and then every file in the reading order it gives, without skipping any.
- I start field notes with my first action.
- This task is low-risk, so `start-right-thorough` doesn't apply.
- Before I write a plan step or open a PR, I read `PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`.

**4. Run the live checks (first of the three reads).** These are one-off reads only:
- identity preflight
- active claims and the comms stream (read 1)
- the active commit queue
- active plans
- `git status` and `git log`

The startup snapshot showed one untracked file, `../.gitconfig`, which isn't mine. If `git status` still shows it, the tree is not clean. A solo seat then runs the gates itself, without changing anything, and won't stage, edit or delete that file.

**5. First message to you, before any claim or edit.** I tell you:
- **Landing target:** clearer wording in the README's install section. No change to commands, steps or behaviour.
- **Finish condition:** the edit is committed through the normal route, gates are green, and the closing `checkpoint` is done.
- **Size:** one file, one commit, at most one push, well under an hour.
- **What it serves:** your request, quoted word for word.
- **Tree state:** whether `.gitconfig` is still untracked, plus the gate result if I ran them.
- **No coordination processes:** I start no comms watcher and no heartbeat because this is a solo session, and I'll re-check for peers at natural boundaries.
- **Rename:** a suggestion that you run `/rename`.

The skill also says the review panel runs on my plan at this point.

**6. Second read.** Right before claiming, I read the registry and the stream again.

**7. Record the claim.** I open one claim covering only the README install section, using `claims open` with `--role implementer`.

**8. Third read.** Straight after claiming, I read the registry and the stream once more. This read matters because a seat that opened at the same moment only becomes visible once claims exist.

**9. Stop before the first edit.** That's the point you asked about. If any of the three reads shows another live seat, solo mode ends at once. I'd then run the full team steps before editing: start the watcher and heartbeat, post a team-start report, wait for peers, and choose a gate-runner if the tree isn't clean. I'd keep my existing claim and adjust it rather than open a second one.

**Processes I start:** none that keep running. I only do one-off reads, plus the gates if the tree isn't clean.

**Processes I don't start:** the comms watcher, the heartbeat cron, a team-start broadcast, a gate-runner election, any wait for peers, or sub-agents.
