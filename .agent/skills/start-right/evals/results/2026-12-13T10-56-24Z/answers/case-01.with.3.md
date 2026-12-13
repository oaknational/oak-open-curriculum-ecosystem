I loaded start-right and read the parts that apply here: the core, `choosing-the-mode.md`, `claims-and-identity.md`, `checkouts.md`, `operator-profile.md`, `human-and-host.md`, `commitments.md` and `inherited-tree.md`. One problem came up straight away. The core says to classify the environment using `.agent/skills/references/cloud-environment-routing.md`, and that file isn't in this checkout. The skill treats a detector error as a stop, so I would tell you about the missing path before going further (step 0 below).

This session runs **solo**: nobody named a team, a peer or a role, the registry holds no claims and the comms stream shows no live seat. A small task doesn't shorten the reading order.

## In order, up to the first edit

**0. Environment classification.** I'm Claude Code on macOS, not ChatGPT Work, so commands run normally. But the routing file is missing at the path above, so I report that path to you and ask whether to go on without it or whether you'll supply it. I continue only once you answer.

**1. Durable directives, read in full:** `.agent/directives/AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`. Claude Code loads the rules itself, so I don't read every rule file by hand.

**2. Decision records (ADRs):** I look in the index under `docs/architecture/` for any record about docs or the README. ADR-029 to ADR-031 only apply if the README is generated. I check that the README isn't generated or templated, because if it is, the fix belongs in the generator.

**3. Shared memory:** `distilled.md`, `field-notes.md`, `patterns/README.md`, and my own Claude Code memory directory only.
- **3a. Operator profile:** this runs `pnpm profile:sync pull` and then `pnpm profile:check --emit …`, so it comes after the install in step 6a. If there's no profile, that's normal and I say nothing about it.

**4. Live state, in authority order:**
- `repo-continuity.md`
- `threads/README.md`
- any thread record that covers the README
- `active-claims.json`: **solo-test read 1 of 3**. If the file is missing, I run the guarded seed block from `checkouts.md` before any collaboration write.
- `pnpm agent-tools:commit-queue -- list`
- `shared-comms-log.md`
- `conversations/*.json` and `escalations/*.json` for anything about docs or the README.

**5. Active plans:** any plan named in a thread record that touches the README.

**6. Branch state:** `git status --short` and `git log --oneline --decorate -5`. The status snapshot I was given already shows an untracked `../.gitconfig`, so I confirm it live.
- **6a. Primary checkout upkeep** (`checkouts.md`): fast-forward `main` and run `pnpm install`. I don't switch branches. I don't run `pnpm build`, the shellcheck installer or the Playwright install, because those are for fresh worktrees. Then I do step 3a.
- **6b. The dirty tree:** I read `../.gitconfig` and leave it alone; it isn't mine. Because the tree isn't clean, as a solo seat I'm my own gate-runner: I run `pnpm check` only to observe the state, with no fixes. A failing result goes to you before any source edit.
- **6c. Who you are:** `git config user.name` and `user.email` give "Plugin Eval", which looks like a bot, so I cross-check with `gh api user --jq .login`. If that doesn't settle it, I ask you.
- **6d. Host health:** `uptime`, `sysctl -n hw.ncpu`, `top -l1 | grep -E "CPU usage|PhysMem"` and `memory_pressure | tail -1`. On a Mac I go by CPU idle % and the memory-pressure colour, not load average or swap.

**7. Other checks:** I check `.agent/practice-core/incoming/` and tell you if anything is there. This isn't architectural or high-risk work, so I don't do the extra deep-grounding pass.

**8. Identity:** `pnpm agent-tools:agent-identity --platform claude-code --format display`, then `pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-5`.

**9. First message to you:**
- Grounding is done; any missing files are named, and the routing file comes first.
- Target: `README.md` install section, with the wording tidied, steps and commands unchanged, landed as one commit.
- Finish condition: that commit is in, and nothing I started is still running.
- Goal: clearer install text. In scope: the install section's prose. Out of scope: the commands, other sections, and `../.gitconfig`.
- What I found about `../.gitconfig` and the gate results.
- One assumption to confirm: "tidy" means prose only, not the commands.
- The `/rename <display-name> - README install wording` suggestion.

The task is trivial, so the target is the whole plan.

**10. Solo-test read 2 of 3:** I read the registry and the comms log again immediately before claiming.

**11. Claim:** I open one claim on `README.md` with the collaboration-state helper, with no `--role`.

**12. Solo-test read 3 of 3:** I read the registry and the comms log straight after claiming. If another seat shows up, I keep my claim and run the First Moves in `team-bootstrap.md` before editing.

**13. First edit**, using the editor tool on that file only.

## What I don't start

No comms watcher, no heartbeat, no team-start report, no gate-runner election, no waiting for peers, no `pnpm build` or Playwright install, and no extra helper agents. The only commands are the short ones listed above. Before committing, I'd read PDR-132 and use the commit skill's queue.
