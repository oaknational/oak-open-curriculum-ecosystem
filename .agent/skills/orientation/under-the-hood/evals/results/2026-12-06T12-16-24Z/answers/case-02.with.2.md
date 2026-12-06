## The message I'd send you next

> Welcome to the team. I'll help you get your laptop set up for this repository, one step at a time. Nothing on your machine changes until you say go. Here's where things stand from the checks:
>
> - [x] **Node**: v24.3.0 matches the `24` pinned in `.nvmrc`.
> - [x] **pnpm**: installed.
> - [x] **Git remote**: `origin` points at `oaknational/oak-open-curriculum-ecosystem`, which is the right repository.
> - [~] **Dependencies**: skipped, as you asked. A `node_modules/` folder only shows that an install ran at some point. It doesn't show whether that install finished cleanly or matches this week's lockfile. If the checks at the end throw odd errors, rerun `pnpm install` first.
> - [ ] **gitleaks**: not installed. It scans for secrets before you push, so it's worth having before your first push.
> - [ ] **Workspace env files**: two workspaces have a `.env.example` with no `.env.local` next to it.
> - [ ] **Verify**: not run yet. The README's check commands are slow, so they only run when you choose.
>
> I'd start with gitleaks. The README's command for macOS is `brew install gitleaks`. Shall I go ahead?
>
> One quick question while we're here: which MCP servers (tools your AI coding assistant can connect to) are turned on in your client? I can't see that from here, and the team has an approved set I can check you against.

## What I'd do after it, in order

Each step waits for your go-ahead.

1. **gitleaks.** Once you say yes, run `brew install gitleaks`. Then run `gitleaks version` again to confirm it's installed and mark it `[x]`.

2. **Env files.**
   - Find the two workspaces with this read-only search: `find . -name .env.example -not -path '*/node_modules/*'`. Then check each match for a `.env.local` beside it.
   - Read the env guidance in `CONTRIBUTING.md` (the contribution levels) and in `docs/engineering/setup.md`. Those decide which variables you actually need for the work you'll be doing.
   - With your go-ahead, create each `.env.local` the way those docs say. If they say to copy the example, that's `cp <workspace>/.env.example <workspace>/.env.local`, and then you fill in the real values. You'd get secrets through the team's normal channel; I wouldn't make any up.
   - Check again that both `.env.local` files exist.

3. **Optional tools.** Read the prerequisites in `docs/engineering/setup.md` and check any optional tools it lists, such as `<tool> --version`. Your results didn't cover these, so I can't yet say they're all set. I'll install anything missing only from that document's own instructions, with your go-ahead.

4. **Verify.** If you want to run it, use the README's command: `pnpm test && pnpm type-check && pnpm lint`. If it fails in a way that suggests stale dependencies, I'd suggest `pnpm install` and then verifying again.

5. **MCP servers.** Compare your answer about MCP servers with `docs/engineering/mcp-servers-for-contributors.md`. I'd also mention `docs/engineering/sibling-repos.md`, which lists other repositories teammates usually clone alongside this one.

6. **Wrap-up.**
   - Offer to save your progress in `.agent/state/onboarding/walkthrough.local.md`. Git ignores that folder, so it never gets committed, and it holds nothing that identifies you.
   - Send a final checklist that separates what we set up this visit (gitleaks, env files, any tools) from what was already in place (Node, pnpm, remote, `node_modules`).
   - Point you to the development process in `CONTRIBUTING.md` and the two habits the team asks for: start each agent session with a start-right skill and end it with `oak-checkpoint`.
