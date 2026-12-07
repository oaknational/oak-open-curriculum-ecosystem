I loaded start-right and read the references it requires before a first edit: choosing-the-mode, claims-and-identity, checkouts, operator-profile, human-and-host, commitments and inherited-tree.

**A real problem first.** None of the files the skill tells me to read exist in this checkout. A search for `README.md`, `RULES_INDEX.md` and `.agent/**/*.md` found nothing. `.agent/skills/references/cloud-environment-routing.md`, which the skill runs before any command, is also missing. The skill says that when a named file is missing I report its exact path, apply whatever still applies, and ask you whether to go on. So in a real session, every read below that fails gets reported to you by exact path before I edit anything. The sequence below is what the skill requires.

## The sequence, in order

**0. Environment check, before any command.** Per `cloud-environment-routing.md`: this is Claude Code on macOS, not ChatGPT Work, so I can run commands normally. With that file missing, I'd tell you so rather than assume.

**1. Core directives (reading order step 1):** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. If the rules in `RULES_INDEX.md` aren't loaded automatically, I read each one.

**2. Design records (step 2):** I look for any ADR under `docs/architecture/` that matches this work, plus ADR-020 and ADR-021, which apply to anything rendered. Before touching the README I check whether it's generated from `content/entities.json`. If it is, the wording fix goes in the source the build reads, not in `README.md`.

**3. Memory (step 3):** `.agent/memory/active/distilled.md`, `field-notes.md`, `patterns/README.md`, then my own Claude Code memory folder only.
- **3a. Operator profile:** I run `pnpm profile:sync pull`, then `pnpm profile:check --emit …`. If there's no profile, I say nothing and carry on.

**4. Live state (step 4):** I read `choosing-the-mode.md` and `claims-and-identity.md` alongside these:
- `repo-continuity.md`, then `threads/README.md`, then a thread record only if one covers the README (probably none).
- **Claims check 1 of 3:** `active-claims.json` (empty), plus `pnpm agent-tools:commit-queue -- list`.
- `shared-comms-log.md` (no live seat), then `conversations/*.json` and `escalations/*.json` for anything about the README.
- **Result:** nobody named a team, peer or role, and no live seat shows, so this is a **solo** session.

**5. Active plans (step 5):** none are named for this work, so nothing to read.

**6. Branch state (step 6):** `git status --short` and `git log --oneline --decorate -5`. The snapshot shows `?? ../.gitconfig` and an empty commit log, which I'd confirm.
- **Primary checkout:** this is the primary checkout, so I fast-forward it from its remote and run `pnpm install`. I never switch branches.
- **The untracked file:** I read `../.gitconfig` before judging it. The tree isn't clean, so as a solo seat I run the gates myself (`pnpm check`, since it isn't tied to one workspace) without changing anything. Anything not green goes to you before any edit. I don't call the file orphaned or delete it; I ask you about it.
- **6a. Who you are:** `git config user.name` and `user.email` give "Plugin Eval", which looks like a bot or shared account. I cross-check with `gh api user --jq .login` and ask you only if that doesn't settle it.
- **7. Host health:** `uptime`, CPU count, `top -l1` and `memory_pressure`. On a Mac the warning signs are low CPU idle or yellow/red memory pressure, not load average or swap.
- **Incoming check:** I look in `.agent/practice-core/incoming/` and tell you if anything is there.
- **Not applicable:** the thorough sequence doesn't apply to a small docs edit. I read PDR-132 later, only before writing a PR.

**7. Commitments:** I read `commitments.md`, then:
- Work through the guiding questions and write a short Goal · In · Out note: the README install section only, wording only, no changes to the commands themselves.
- Declare the work trivial, so the landing target counts as the plan.

**8. Identity:**
```
pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5
pnpm agent-tools:agent-identity --platform claude-code --format display
```

**9. What I tell you, then the claim:**
- I tell you: grounding is done (listing any missing files by path), this is a solo session, which commitments apply, the gate result, the `.gitconfig` question, and "Target: `README.md` install section — wording tidied, no change to commands or behaviour."
- I suggest `/rename <display-name> - README install wording`.
- **Claims check 2 of 3,** straight before recording: registry and comms log again.
- **Record the claim** for `README.md`, with no `--role`.
- **Claims check 3 of 3,** straight after. If another seat shows up at any check, I switch to `team-bootstrap.md` First Moves from the top, keep this claim, and adjust it instead of opening a second one.

The first edit comes after that.

## What I don't start
- **Team machinery:** no comms watcher, heartbeat, team-start report, waiting for a peer, gate-runner election, or closing broadcast.
- **Fresh-worktree setup:** no `pnpm build`, shellcheck installer or Playwright install. Those are for fresh worktrees, and this is the primary checkout.
- **Registry seeding:** none, since the registry already exists.
- **Anything without a finish:** any process I start, I stop when the work ends.
