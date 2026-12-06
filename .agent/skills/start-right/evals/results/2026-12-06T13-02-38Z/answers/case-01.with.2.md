I loaded the start-right skill and read its core, plus the six reference files that apply to this start: choosing-the-mode, commitments, operator-profile, claims-and-identity, human-and-host and checkouts. The environment-classification file it points to first, `.agent/skills/references/cloud-environment-routing.md`, isn't present here. Below is what I would do, in order. I haven't read any repo file or run any command.

## 0. Before any command
1. **Classify the environment.** I read `.agent/skills/references/cloud-environment-routing.md` first. This is Claude Code on macOS, not ChatGPT Work, so the full command-running profile applies. Because that file is missing here, I would give the owner its exact path and ask whether to go on without it.

## 1. Reading order, in full
The task looks small, but I don't skip or shorten any of this.

2. **Durable directives**, in this order:
   - `.agent/directives/AGENT.md`
   - `RULES_INDEX.md`
   - `.agent/directives/principles.md`
   - `tdd-as-design.md`
   - `testing-strategy.md`
   - `orientation.md`
3. **ADRs:** the ADR index under `docs/architecture/`, opening any whose slug matches documentation or README work. I also check one thing here: is the README a rendered surface generated from `content/entities.json`? If it is, the Cardinal Rule (ADR-020/021) and §Generated Files mean the wording gets fixed in the generator or source, not in `README.md`.
4. **Knowledge loop:**
   - `.agent/memory/active/distilled.md`
   - `field-notes.md`
   - `patterns/README.md`
   - my own Claude Code per-user memory directory only
   - then the operator profile: `pnpm profile:sync pull`, then `pnpm profile:check --emit index.md --emit repos/<scope>.md --emit machines/<host>.md`. If there's no profile, I carry on and say nothing.
5. **Live state, in authority order:**
   - `repo-continuity.md`
   - `threads/README.md`
   - any thread record that touches the README
   - `active-claims.json` (**solo-test read 1**)
   - `pnpm agent-tools:commit-queue -- list`
   - `shared-comms-log.md`
   - `conversations/*.json`
   - `escalations/*.json`
6. **Active plans** named in any relevant thread record.
7. **Branch state:** `git status --short` and `git log --oneline --decorate -5`.
   - The log is empty and there is an untracked `../.gitconfig`. I would look at it before judging it. It isn't a tracked file and it's outside the task, so I leave it alone and don't discard it. If its intent is unclear, I ask the owner about it.
   - This is the primary checkout, so I fast-forward it to its remote and run `pnpm install`. I never switch its branch.
8. **Collaborating human:** `git config user.name` and `git config user.email`. "Plugin Eval" looks like a bot, so I cross-check with `gh api user --jq .login`. I ask the owner only if both sources are absent, bot-shaped or disagree.
9. **Host health, read the macOS way:** CPU idle % from `top -l1` and the colour from `memory_pressure`, not load average or swap.
10. **Practice box:** check `.agent/practice-core/incoming/`. If anything is there, I tell the owner.

## 2. Mode
11. **Solo.** Nobody named a team, peer or role, and the registry and comms stream show no live seat.

**Processes I don't start:**
- no comms watcher
- no heartbeat
- no team-start report and no waiting for a peer
- no gate-runner election
- no dev server or other gates for now

**Processes I do start:**
- the fast-forward and `pnpm install` from step 7
- the profile sync and check from step 4
- the identity commands in step 14

Later, only the gates that a README commit needs.

## 3. Commitments and what I tell the owner
These come before the claim, because the `/rename` suggestion has to come before any claim is opened.

12. **Message to the owner:**
   - The grounding was applied and the session is solo.
   - Target: `README.md` install section — wording tidied without changing commands, steps or meaning. Finish: one commit through the commit skill.
   - Work shape: trivial, so the target is the plan.
   - Goal · In · Out: tidy the install wording · that section only (or its generator, if the README is generated) · other sections and any change to the commands.
   - The `/rename <display-name> - README install wording` suggestion.
   - Because the skill says not to assume the first step, I ask the owner to confirm that scope (wording only, commands untouched) before I edit.

## 4. Claim
13. **Solo-test read 2:** registry and comms again, immediately before claiming.
14. **Identity:** `pnpm agent-tools:agent-identity --platform claude-code --format display`, then `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.
15. **Claim:** `claims open` for `README.md`, with no `--role`.
16. **Solo-test read 3:** registry and comms straight after claiming. If a live seat shows up at any of the three reads, I switch to team-bootstrap First Moves and keep this one claim.

That is the moment before the first edit.

**After the edit:**
- I read `PDR-132` before any PR.
- I go through the commit skill's queue and window checks.
- I run the sub-agent review.
- I close with `checkpoint`.
