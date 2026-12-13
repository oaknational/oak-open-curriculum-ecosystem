I've loaded the start-right skill and read every reference that applies to this start: choosing-the-mode, claims-and-identity, operator-profile, human-and-host, checkouts, commitments and inherited-tree. One gap to flag first: the repository files the skill names aren't present in this checkout. That includes `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `.agent/skills/references/cloud-environment-routing.md` and the rest of `.agent/`. If I had to proceed here, I would tell you those exact paths, apply what I can, and ask whether to continue or whether you'll supply them. The sequence below is what I would do with them in place.

### 0. Before any command
1. **Read `.agent/skills/references/cloud-environment-routing.md`** and classify the environment. This is Claude Code on macOS, not ChatGPT Work, so the repo's own CLIs may run. If the detector itself errors, I stop there rather than guess.
2. **Bring the primary checkout up to date** (`checkouts.md`). Run `git status --short`, then a fast-forward-only pull of the branch it's on (`main`). I never switch branches. Then run `pnpm install`. I don't run `pnpm build`, the shellcheck installer, Playwright browser installs or the registry seeding: those are for a fresh worktree, and the registry already exists.

### 1–6. The reading order, in full even though the task is small
Throughout I use partial reads and content searches, not whole-file dumps.
1. **Durable directives:** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. I read every rule listed in `RULES_INDEX.md` only if the platform hasn't auto-loaded them.
2. **ADRs:** I check the ADR index under `docs/architecture/` for any record on docs or the README. The Cardinal Rule ADRs (029–031) only apply if the install section quotes generated types or schemas.
3. **Memory:** `distilled.md`, `field-notes.md`, `patterns/README.md`, and only my own platform's memory (`~/.claude/projects/<project>/memory/`).
   - **3a, operator profile:** run `pnpm profile:sync pull`, then `pnpm profile:check --emit …`. If there's no profile, that's normal and I say nothing about it.
4. **Live state:** `repo-continuity.md`, then `threads/README.md`, and the docs or README thread record if one exists. At this point I read `choosing-the-mode.md` and `claims-and-identity.md`. Then:
   - `active-claims.json`, `pnpm agent-tools:commit-queue -- list`, `shared-comms-log.md`, `conversations/*.json` and `escalations/*.json`.
   - **First solo read:** no claims and no live seat, and nobody named a team, peer or role, so the session is solo.
5. **Active plans:** whatever the thread record names, probably none for a README edit.
6. **Branch state:** `git status --short` and `git log --oneline --decorate -5`, run fresh rather than trusting the snapshot. The snapshot showed an untracked `../.gitconfig`. If it's still there, I look at it, leave it alone and read `inherited-tree.md`. As a solo seat I'm my own gate-runner: I run `pnpm check`, which modifies nothing, and take any failure to you before editing.

### After the reading order
- **Collaborating human** (`human-and-host.md`): run `git config user.name` and `git config user.email`. The name "Plugin Eval" looks like a bot, so I cross-check with `gh api user --jq .login` and only ask you if that doesn't settle it.
- **Host health (macOS):** `top -l1` for CPU idle % and `memory_pressure` for its colour. I don't read load average or swap, which over-read on a Mac.
- **Practice box:** check `.agent/practice-core/incoming/` and alert you if anything is there.
- **Thorough start:** not needed. This is low-risk, single-file and not architectural.
- **Identity:** `pnpm agent-tools:agent-identity --platform claude-code --format display`, then `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.
- **Commitments** (`commitments.md`): landing target, finish condition, Goal · In · Out. The work is trivial, so the target is enough of a plan.

### What I tell you, before claiming anything
- **Grounding:** applied, solo mode. The commitments in force are architectural correctness, the generator-first rule, and asking the guiding questions again before I call it done.
- **Target:** `README.md` install section — wording tidied, with commands, versions and steps unchanged. Finish condition: the edit is reviewed and committed through the commit skill.
- **Goal · In · Out:**
  - Goal: clearer install text.
  - In: prose in the install section.
  - Out: commands, other sections, and `../.gitconfig`.
- **My assumption:** you want wording only, not a change to the install steps. Correct me if not.
- **Rename:** suggest `/rename <display-name> - README install wording`. I suggest this once, before opening the claim.

### Recording the claim
1. **Second solo read**, of the registry and the comms log, immediately before claiming.
2. `claims open` for the `README.md` install section, with no `--role` because none was named.
3. **Third solo read** straight after recording it. If any of these reads shows another live seat, I stop and run team-bootstrap's First Moves before editing.

Then the first edit. If this goes to a PR, I read PDR-132 before writing it.

### Processes I do not start
No comms watcher, no heartbeat, no team-start report, no gate-runner election, no peer wait, no sub-agents, no build or Playwright, and no `--role`.
