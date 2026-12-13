I loaded the start-right skill and the reference files for this case. The repository files it names (`.agent/directives/AGENT.md`, `RULES_INDEX.md`, `.agent/skills/references/cloud-environment-routing.md` and the rest) are not in the checkout I can see. So this is the procedure the skill requires, not a record of reads I made. If those files really are missing when the session runs, the skill says to report each exact path to you, follow every directive that is available, and ask whether to continue.

**0. Classify the environment, before any command.** I read `cloud-environment-routing.md`. This is Claude Code on macOS, not ChatGPT Work, so the normal profile applies and command steps run. If the detector errors, I stop.

**1. Durable directives, in this order:** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. Claude Code loads the canonical rules automatically. Some of them reach the docs edit (for example `register-active-areas-at-session-open` and `scope-from-goal-before-approach`).

**2. ADRs.** I check the ADR index under `docs/architecture/` for any record whose slug matches docs or README work. ADRs 029–031 don't apply because a README edit touches no generated type or schema.

**3. Knowledge loop:** `distilled.md`, `field-notes.md`, `patterns/README.md`, then my own Claude Code memory only (not Codex's).
- **3a. Operator profile:** `pnpm profile:sync pull`, then `pnpm profile:check --emit …`. If no profile exists, that's normal and I say nothing about it.

**4. Live state, in authority order:**
- `repo-continuity.md`, then `threads/README.md`.
- Any `threads/<slug>.next-session.md` covering docs or README work.
- I read `choosing-the-mode.md` and `claims-and-identity.md` at this step.
- `active-claims.json`, plus `pnpm agent-tools:commit-queue -- list` for intents touching `README.md`.
- `shared-comms-log.md`, then `conversations/*.json` and `escalations/*.json` for the README area.
- **This is solo-mode check 1 of 3.** It passes: nobody named a team, peer or role, there are no claims, and no seat is live.

**5. Active plans** named by any matching thread record.

**6. Branch state:** `git status --short` and `git log --oneline --decorate -5`.
- Per `checkouts.md`, as the seat in the primary checkout I fast-forward it to its remote and run `pnpm install`. I never switch its branch.
- The snapshot shows `?? ../.gitconfig`, an untracked file outside my scope. I read it before judging it. I won't delete, commit or adopt it, and I ask you about it. If the tree counts as inherited-dirty, I run the gates myself as the solo gate-runner (`inherited-tree.md`) and bring you any failure before editing.

**6a/7. Human and host.**
- I resolve the human with `git config user.name && git config user.email`. It returns "Plugin Eval", which looks like a bot or shared credential. I cross-check with `gh api user --jq .login` and ask you only if that doesn't settle it.
- I check host health the macOS way: CPU idle % from `top -l1` and the `memory_pressure` colour, not load average or swap.

**Practice box.** I check `.agent/practice-core/incoming/` and tell you if anything is there.

**Identity, then claim:**
1. `pnpm agent-tools:agent-identity --platform claude-code --format display` gives my display name.
2. `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.
3. If `active-claims.json` doesn't exist yet, I seed it with the guarded block from `checkouts.md`.
4. **Solo-mode check 2:** I re-read the registry and comms right before claiming.
5. I record one claim for `README.md` (the install section), with no `--role` because none was named.
6. **Solo-mode check 3:** I re-read straight after recording it. If a live seat shows up at any check, I switch to `team-bootstrap.md` First Moves, keep this one claim, and make no source edit until that's done.

**Processes I don't start:** no comms watcher, no heartbeat, no team-start report, no waiting for a peer, no gate-runner election. I also skip a worktree build, Playwright and the shellcheck install, because I'm in the primary checkout, not a fresh worktree.

**What I tell you, briefly, before editing:**
- The grounding was applied and the session is solo.
- **Target:** `README.md` install section — clearer wording with the same commands and meaning. **Finish condition:** that diff, reviewed and committed through the commit skill.
- The work is trivial, so the target is the whole plan: scope is the install section only, and other docs are out.
- Commitments in force: the guiding questions, Commit, and Generated Files (not touched here).
- Suggest `/rename <display-name> - tidy README install wording`.
- Ask what to do about `../.gitconfig`, and confirm whether "tidy" means wording only or whether you also want the install steps checked against the current scripts.

Then I make the first edit.
