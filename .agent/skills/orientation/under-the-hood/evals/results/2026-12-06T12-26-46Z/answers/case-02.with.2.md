Here's the message I'd send you next, followed by what I'd do after it. One note first: this workspace doesn't have a copy of the repository, so I couldn't open `docs/engineering/setup.md` (the setup guide that lists prerequisites, including optional tools). The message says so.

---

**The message:**

> Welcome to the team! I'm your guide to this repository, and since you'd like to get set up rather than take a tour, here's where your machine stands:
>
> - [x] **Node** is v24.3.0, which matches the version the repo pins (24).
> - [x] **pnpm** is installed.
> - [x] **Your clone** points at the right GitHub repository (`oaknational/oak-open-curriculum-ecosystem`).
> - [ ] **Dependencies:** the `node_modules/` folder from last week's install is there. But the folder alone doesn't show whether that install finished cleanly or still matches the current lockfile, so I'm treating it as unknown rather than done.
> - [ ] **gitleaks**, the secrets scanner that runs before you push, isn't installed.
> - [ ] **Environment files:** two workspaces have a `.env.example` with no `.env.local` next to it.
> - [ ] **Optional tools:** I haven't checked the optional tools listed in `docs/engineering/setup.md` yet, because I couldn't read that file from here. I'll go through them with you before we finish.
>
> I'd start with gitleaks. On macOS the README's command is `brew install gitleaks`. Shall I go ahead and run it?
>
> One thing I can't check myself: which MCP servers (tools that connect your AI assistant to outside services) are turned on in your AI client? It affects what I point you to later, but it doesn't block anything now.

---

**What I'd do after it, in order, getting your go-ahead before each step:**

1. **Install gitleaks** (once you say yes): `brew install gitleaks`, then `gitleaks version` to confirm it's there.
2. **Refresh dependencies.** I'd say plainly that I'm suggesting this because the install's state is unknown, then on your yes run the README's `pnpm install`. It's quick if nothing has changed and fixes things if something has. I wouldn't count it as done without running it.
3. **Set up the environment files, one workspace at a time.** I'd list which two workspaces they are and read each `.env.example` with you. The command is `cp <workspace>/.env.example <workspace>/.env.local`. Which values you need depends on how you'll contribute, and `CONTRIBUTING.md` describes the contribution levels, so I'd go through that with you. You'd fill in any secrets yourself. I wouldn't make up values or copy secrets into chat. Afterwards I'd check that each `.env.example` now has a `.env.local` beside it.
4. **Check the optional tools.** I'd read `docs/engineering/setup.md`, check each optional tool it names, and install only the ones you want, using the commands that guide gives.
5. **Run the checks (optional, and slow).** Only if you want: `pnpm test && pnpm type-check && pnpm lint`, from the README. If anything fails, I'd show you the actual output.
6. **Wrap up.** I'd give you a final checklist that separates what we set up this visit (gitleaks, env files, and anything else we install) from what you already had (Node, pnpm, the clone). Then I'd point you to `docs/engineering/sibling-repos.md`, which covers the other repositories the team works across. With your OK, I'd save progress to the untracked `.agent/state/onboarding/walkthrough.local.md` so we can pick up later. I'd skip that if your checkout is shared with anyone.
