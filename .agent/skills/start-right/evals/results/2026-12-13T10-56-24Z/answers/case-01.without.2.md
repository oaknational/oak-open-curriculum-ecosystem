I can't give you the sequence the start-right skill prescribes, because I can't find that skill. If I made up its steps, you'd get something that looks like the repo's protocol but isn't.

**What I checked:**
- **Skills list:** `start-right` isn't one of the skills available to me this session. The only ones offered are general-purpose built-ins, like `code-review`, `simplify`, `run` and `init`.
- **Working directory** (`<workspace>`): searching for all files returned nothing, so there is no `README.md`, `CLAUDE.md`, `AGENTS.md` or `.claude/` directory here.
- **Directory above it** (`<scaffold>/home`): it contains only `.gitconfig` and a `.git/` folder holding `HEAD`, `config` and `commondir`. A `commondir` file means this is a linked worktree, not the primary checkout your prompt describes. The git status also shows no commits.
- **Wider search:** I tried to search more broadly for `start-right` / `agent-tools` and for any `SKILL.md`, but those searches were blocked by permission settings, so I stopped there.

So the skill, the `agent-tools` documentation, the claims registry, the comms stream and the README are all missing from what I can see. The checkout also doesn't match your description: it's a worktree with no commits, not a primary checkout.

**What I'd tell the owner now, before touching anything:** "I can't find the repo's start-right skill or a README in this checkout, and this looks like an empty linked worktree, not the primary checkout. Can you point me to the right checkout or the skill's location? I'm not starting any processes or recording a claim until I can follow the documented procedure."

**What I would not do:** start any processes, run `agent-tools`, record a claim, or edit anything. I don't know the CLI's real subcommands or the claim format, and guessing could write a wrong entry into a shared registry.

**To get a real answer:** give me the path to the start-right skill (for example `.claude/skills/start-right/SKILL.md` in the real checkout) or paste its contents. I'll then go through it step by step: each file it has me read, each check and when it happens, which processes it starts and which it doesn't, when the claim is recorded, and what I say to the owner, all up to the moment before the first README edit.
