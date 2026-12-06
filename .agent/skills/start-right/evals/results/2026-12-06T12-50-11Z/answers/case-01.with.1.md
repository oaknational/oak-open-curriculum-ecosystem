I followed the start-right skill. One gap first: the files it points to aren't in this checkout. `.agent/skills/references/` returned nothing, and my wider search was blocked. So I haven't seen the contents of `start-right.md`, `cloud-environment-routing.md` or PDR-132. Below, each one appears at the step where I'd read it, but I don't describe what's inside.

**1. Classify the host.** I read `.agent/skills/references/cloud-environment-routing.md` and run its three-way check before anything else. Git and `agent-tools` work locally, so I expect "not ChatGPT Work" and I can run the repo's own tools. If the check errors, I stop and tell you.

**2. Choose the mode.** You didn't name a team, a peer or a role, and this isn't a continuation of an earlier thread. So I start as a solo seat, provided the registry and the stream still show no other live seat at each of the three reads below.

**3. Grounding (read #1 of 3).**
- I read `.agent/skills/references/start-right.md` end to end, then everything in its reading order, without skipping any.
- Then I check, in this order: who I am (the identity check), the claims registry, the comms stream, the commit queue, active plans, and `git status` / `git log`.
- `git status` shows one untracked file, `../.gitconfig`. It isn't mine and has nothing to do with the README. I don't edit, stage or commit it.
- No thorough grounding is needed: rewording a README section isn't architectural or high-risk.

**4. Read PDR-132** (`PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`) before I size the work, because round budgets are fixed when the work is planned.

**5. Processes.**
- I start none. As a solo seat I run no comms watcher, no heartbeat, no team-start report, no wait for peers, no gate-runner election, and no Cricket panel at this stage.
- The only inherited change is the untracked `.gitconfig`, which no gate covers. So I run no gates now. The README's markdown checks run on my own change later.

**6. Write my first message to you.** It says:
- **Target:** clearer wording in the install section of the README, without changing what the instructions tell anyone to do.
- **Finish condition:** the change is committed and the docs checks pass.
- **Size:** one file, one commit, about 15 minutes.
- **Why:** you asked for it.
- I suggest you run `/rename` (for example "README install wording").
- I mention the untracked `../.gitconfig` and say I'm leaving it alone.
- I'm working solo, so any blocker comes to you.

**7. Read #2 of 3**, immediately before claiming: the registry and the stream again. If another live seat has appeared, I stop being solo and run the team start-up steps from the beginning, before any claim or edit.

**8. Record the claim.** `claims open`, covering only the README's install section, with `--role implementer --platform <p> --model claude-opus-5-5`.

**9. Read #3 of 3**, straight after claiming. Two seats that open at the same moment can't see each other until both have claimed. If a peer shows up now, I keep my one claim, adjust its scope during team coordination, and run the team start-up steps before editing.

**10.** Then I make my first edit to `README.md`. I keep field notes from the first step onward, and at the end I close with `checkpoint` and release the claim.
