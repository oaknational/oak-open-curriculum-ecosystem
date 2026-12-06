# Start-right sequence for "tidy the wording of the install section of the README"

I loaded the start-right skill and the reference files for each point this session reaches. One finding first: in this checkout I could not find `README.md`, `RULES_INDEX.md`, `.agent/directives/*.md` or `.agent/skills/references/cloud-environment-routing.md`. For any file still missing on a real run, the skill says to give the owner its exact path, apply every directive that is available, and ask whether to proceed. Below is the order I would follow if they are present.

## 0. Classify the environment
- **Read** `.agent/skills/references/cloud-environment-routing.md` before running any command.
- **Check:** this is Claude Code on a local Mac, not ChatGPT Work, so commands are allowed. If the detector errors, I stop there.

## 1. Durable directives (read in full, even though the task is small)
- **Read** `.agent/directives/AGENT.md`, `RULES_INDEX.md` and every `.agent/rules/*.md` it lists.
- **Read** `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`.
- I use bounded reads and content searches, not whole-corpus dumps.

## 2. ADRs
- **Read** any ADR in `docs/architecture/` whose name matches docs or the README.
- **Read** ADR-020 and ADR-021 (the Cardinal Rule) only if the README turns out to be a rendered surface.

## 3. Knowledge loop
- **Read** `distilled.md`, `field-notes.md`, `patterns/README.md`, and Claude Code's per-user memory only. I don't read the Codex memory.
- **Operator profile:** run `pnpm profile:sync pull`, then `pnpm profile:check --emit …`. If no profile exists, that's normal: I say nothing and continue.

## 4. Live state
- **Read** `repo-continuity.md` and `threads/README.md`, plus any thread record that covers docs or the README.
- **Read** `active-claims.json`, run `pnpm agent-tools:commit-queue -- list`, and read the comms log, `conversations/*.json` and `escalations/*.json`.
- **This is solo-mode read 1.** The registry is empty and no seat is live.
- **Identity:**
  - Derive a display name with `pnpm agent-tools:agent-identity --platform claude-code --format display`.
  - Run `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.
  - I write no collaboration state before the preflight passes.

## 5. Active plans
- **Read** any plan named by a thread record that touches this work. If none is named, there is nothing to read here.

## 6. Branch state
- **Run** `git status --short` and `git log --oneline --decorate -5`.
- **Inspect** the untracked `../.gitconfig`: I read it, leave it untouched and mention it to the owner. I don't discard it or treat it as orphaned.
- **Primary checkout:** fast-forward it if it's behind, then `pnpm install`. I never switch branches. This is the primary checkout, not a fresh worktree, so no build, shellcheck or Playwright setup.
- **Practice box:** check `.agent/practice-core/incoming/` and tell the owner if anything is there.

## 6a/7. Human and host
- **Who the owner is:** `git config user.name` returns "Plugin Eval", which looks like a bot, so I cross-check with `gh api user --jq .login`. I ask the owner only if that is also missing or disagrees.
- **Host health:** on macOS, the signals that matter are CPU idle % from `top -l1` and the `memory_pressure` colour, not load average or swap.

## Mode, commitments and the generated-file check
- **Read** `choosing-the-mode.md`: no team, peer or role was named and no seat is live, so this is a **solo** session.
- **Read** `commitments.md`.
- **Generated-file check:** search to see whether the install section of `README.md` is generated (for example from `content/entities.json`). If it is, the edit goes to the generator, and the claim area changes to match.
- **Processes I start:** none. Prose-only work needs no watcher or long-running process. The commit hooks run the gates later.
- **Processes I don't start:** no comms watcher, no heartbeat, no team-start report, no waiting for a peer, no gate-runner election, no thorough sequence, no team bootstrap.

## What I tell the owner (before the claim)
- Grounding is done and this is a solo session. I list any missing files and the `.gitconfig` observation.
- **Target:** `README.md` install section, wording tidied, with commands, versions and meaning unchanged, landed as one commit.
- **Goal · In · Out:**
  - In: the prose of the install section.
  - Out: other sections, and any change to the commands themselves.
- **Work shape:** trivial, so the target statement is the plan.
- **Settle the first step:** I ask whether "tidy" means wording only, and whether they have a preferred tone.
- **Rename suggestion:** run `/rename <display-name> - README install wording`.

## Claim
1. **Solo-mode read 2:** re-read the registry and comms right before claiming.
2. **Record the claim:** `claims open` on `README.md` with no `--role`.
3. **Solo-mode read 3:** re-read the registry and comms straight after. If another seat appears at any read, I keep this claim and run team-bootstrap First Moves before any edit.

Then comes the first edit, using the native file-edit tool.

Later, not before the edit: I read `quality-gates.md` and the commit skill before committing, PDR-132 before writing any PR, and close with `checkpoint`.
