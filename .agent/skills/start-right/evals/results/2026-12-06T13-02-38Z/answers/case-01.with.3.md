Here is what I would do, in order, up to the moment before my first edit. I read the skill core and six of its references: choosing-the-mode, commitments, claims-and-identity, operator-profile, human-and-host and checkouts. I couldn't read `.agent/skills/references/cloud-environment-routing.md`: the search was denied, and the working directory has none of the repository files. So this is the procedure as the skill sets it out, not something I've carried out.

## 0. Environment classification (before any command)
I read `.agent/skills/references/cloud-environment-routing.md` and apply its three-way classification. This is Claude Code on macOS, so I expect it not to select ChatGPT Work, and the repo's commands stay available. If the detector errors, I stop there rather than carrying on.

## 1. Reading order, in full, even though the task looks small
1. **Standing directives:** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. I read these with bounded reads and searches, not whole-file dumps.
2. **ADRs:** any ADR under `docs/architecture/` that matches the work. ADR-020 and ADR-021 (the Cardinal Rule) apply if the README is a rendered surface. Here I also check whether the README is generated from `content/entities.json`. If it is, the edit belongs in the generator, not in `README.md`.
3. **Memory surfaces:** `distilled.md`, `field-notes.md`, `patterns/README.md`, and only Claude Code's own memory directory.
   - **3a. Operator profile:** I run `pnpm profile:sync pull`, then `pnpm profile:check --emit …`. If there's no profile, I say nothing and carry on.
4. **Live state, after reading claims-and-identity.md:**
   - `repo-continuity.md`, checking Next Safe Steps for anything about the README.
   - `threads/README.md`, plus a thread record only if one covers this work.
   - **`active-claims.json`. This is solo-test read 1.**
   - `pnpm agent-tools:commit-queue -- list`.
   - `shared-comms-log.md`.
   - `conversations/*.json` and `escalations/*.json` for the README area.
5. **Plans:** only the plans a thread record names. Probably none.
6. **Branch state:** `git status --short` and `git log --oneline --decorate -5`. Two things stand out in the snapshot I was given:
   - It lists no recent commits, which I'd confirm.
   - There's an untracked `../.gitconfig`. It's untracked and outside the task, so I leave it alone. If I mention it to you, I read it first.
   - **6a. Who you are:** I run `git config user.name/email`. "Plugin Eval" looks like a bot account, so I cross-check with `gh api user --jq .login`. If neither settles it, I ask you.
   - **7. Host health, read the macOS way:** `top -l1` for CPU idle and `memory_pressure` for the colour, not load average or swap.

I also check `.agent/practice-core/incoming/` and tell you if anything is there.

## 2. The primary checkout
This is the primary checkout, so I fast-forward it on its current branch (never switching branches) and run `pnpm install`. It isn't a fresh worktree, so I don't run `pnpm build`, the shellcheck installer or the Playwright installs. The claims registry exists, so I don't seed it.

## 3. Choosing the mode: solo
Nobody named a team, a peer or a role, and read 1 showed no live seat, so this is a solo session. It isn't thorough mode: a wording fix is low-risk.

**Processes I don't start:** no comms watcher, no heartbeat, no team-start report, no waiting for a peer, no gate-runner election. I also start no dev servers or watchers.

**Processes I do start:** only the gates on this path, which are the commit hooks, and they only run when I commit.

## 4. Commitments, then what I tell you (before any claim or edit)
After reading commitments.md, and PDR-132 before writing any plan, I send you one short message saying:
- The grounding was applied, the session is solo, and these commitments are in force: the Guiding Questions, Commit, the generated-files rule, and checking claims, comms and git state again before editing.
- **Target:** `README.md` install section — the wording is tidied, with commands, flags and paths unchanged. **Finish:** the change is committed and merged with its gates passing.
- **Goal · In · Out:** In is the install section's prose. Out is any change to the steps, other sections, or the generator unless the README turns out to be generated.
- A suggestion to run `/rename <my-display-name> - tidy README install wording`.
- One scoping question, because the skill says not to assume the first step: is "tidy" only wording and flow, or may I reorder or merge steps?

## 5. Recording the claim
1. I derive my identity with `pnpm agent-tools:agent-identity --platform claude-code --format display`.
2. I run `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.
3. **Solo-test read 2:** I read the registry and comms stream again immediately before claiming.
4. I open the claim on `README.md` with no `--role`, since no role was named.
5. **Solo-test read 3:** I read them again straight after the claim.

If any read shows a live seat, I switch to team-bootstrap First Moves before any edit. I'd widen or narrow the claim I already hold, never open a second one.

Then I make the first edit with the editor tool. I don't commit until I've read quality-gates.md and followed the commit skill's queue steps.
