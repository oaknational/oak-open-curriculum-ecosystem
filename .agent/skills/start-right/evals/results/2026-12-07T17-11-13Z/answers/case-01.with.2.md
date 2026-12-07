I loaded the start-right skill and its reference files. This is the sequence I would follow, from the first read up to the moment before the first edit to the README. I have run nothing. One thing to know first: from this working directory I could not find the file the skill says to read before any command, `.agent/skills/references/cloud-environment-routing.md`. Under the skill's "Apply and Report" rule 5, I would give you that exact path, apply every rule I can read, and ask whether to proceed or whether you can supply the file.

## 0. Before any command: identify the environment
- **Read** `.agent/skills/references/cloud-environment-routing.md`. This is a Claude Code command-line session on macOS, not ChatGPT Work, so commands may run as normal. If the check itself errors, I stop there.

## 1. Read the standing instructions, in this order
- **Read** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `.agent/directives/principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. Claude Code loads the `.agent/rules/*.md` files automatically. I would still check that the list in `RULES_INDEX.md` matches what was loaded.

## 2. Decision records (ADRs)
- **Check** the ADR index under `docs/architecture/` for anything about docs or the README.
- **Check** whether the README is a generated, rendered surface. Under the skill's generated-files rule, a README built from `content/entities.json` means editing the generator, not the README. If it is rendered, the records ADR-020 and ADR-021 apply. This check decides which file I edit, so it comes before anything else about the edit.

## 3. Lessons and notes from earlier sessions
- **Read** `.agent/memory/active/distilled.md`, `field-notes.md` and `patterns/README.md`, then only Claude Code's own memory directory.
- **Operator profile** (`operator-profile.md`): run `pnpm profile:sync pull`, then `pnpm profile:check --emit index.md --emit repos/<scope>.md --emit machines/<host>.md`. If there is no profile, I carry on and say nothing about it.
- **Check** `.agent/practice-core/incoming/` and tell you if anything is there.

## 4. Live coordination state
- **Read** `.agent/memory/operational/repo-continuity.md`, `threads/README.md`, and any `threads/<slug>.next-session.md` that covers docs or the README.
- **Read** `choosing-the-mode.md` and `claims-and-identity.md` at this point, before writing any collaboration state.
- **First solo check:** `active-claims.json` (empty), `pnpm agent-tools:commit-queue -- list`, `shared-comms-log.md` (no live seat), `conversations/*.json`, `escalations/*.json`. Nobody named a team, a peer or a role, so the session is **solo**. I would not seed the claims file, because it already exists.
- **Work out my identity:** `pnpm agent-tools:agent-identity --platform claude-code --format display`, then `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.

## 5. Active plans
- **Read** any plan named in a thread record. For a wording tidy I expect none.

## 6. Branch state, the checkout, who you are, and the machine
- **Run** `git status --short` and `git log --oneline --decorate -5`. The snapshot I was given shows `?? ../.gitconfig` (an untracked file) and no recent commits.
  - **Look at** that file before judging it. I would not stage, delete or edit it. Because the tree is not clean, as a solo seat I run the checks myself: `pnpm check`, without changing anything. If they fail, I bring the result to you before editing any source.
- **Primary checkout** (`checkouts.md`): fast-forward only, never switch the branch, then `pnpm install`.
- **Who you are:** `git config user.name` and `user.email` return "Plugin Eval", which looks like a shared or bot identity. I cross-check with `gh api user --jq .login`. If that is missing or disagrees, I ask you who you are.
- **Machine load:** `uptime`, `sysctl -n hw.ncpu`, `top -l1 | grep -E "CPU usage|PhysMem"` and `memory_pressure`, read the macOS way: low idle CPU or yellow/red memory pressure is the warning, not the load average.
- The extra-thorough start does not apply; this is small, low-risk docs work.

## Processes
- **Started:** only one-off commands that finish (the reads, checks, install and `pnpm check` above).
- **Not started:** no comms watcher, no heartbeat, no team-start report, no waiting for a peer, no election of a single check-runner, no dev server or Playwright browser setup.

## Commitments, then what I tell you
From `commitments.md`, I would send you one message saying:
- **Grounding:** done, solo mode, and the rules in force (the four "Guiding Questions" checks, the commit rules, the generated-files rule).
- **Target:** `README.md` (or its generator, if it is rendered): the install section's wording tidied, every command and step unchanged.
- **Scope:** Goal / In: only the install section's prose / Out: commands, other sections. This counts as trivial work, so no plan file.
- **Findings:** the untracked `../.gitconfig` (is it yours, and should I leave it alone?), whether I need to ask who you are, and any problems from the checks or the machine.
- **Rename suggestion:** `/rename <display-name> - README install wording`
- **A question,** because the skill says to agree the first step with you: does "tidy" mean wording only, or may I also reorder steps or fix commands?

## Recording the claim (after you answer)
1. **Second check** of the claims file and the comms log, just before claiming.
2. **Open the claim** for `README.md` (or the generator) with `claims open`, without a role.
3. **Third check** straight after the claim. If another live seat appears, I switch to the team steps in `team-bootstrap.md` and keep this single claim.

That is the point just before the first edit. Before any pull request I would also read the decision record PDR-132.
