Here's the message I'd send you next, followed by what I'd do after it, in order.

---

### The message

> Welcome aboard. Here's where your machine stands, starting with what already works:
>
> - [x] **Node** is v24.3.0, which matches the pinned major in `.nvmrc` (24).
> - [x] **pnpm** is installed.
> - [x] **Your clone** points at `oaknational/oak-open-curriculum-ecosystem` on GitHub, which is the right origin.
> - [ ] **Dependencies: not sure yet.** `node_modules/` exists from last week's install, but that folder alone doesn't show the install finished cleanly or still matches the lockfile. A failed postinstall leaves it behind, and the lockfile may have changed since. A fresh `pnpm install` (the README's install step) is quick to run again and settles it.
> - [ ] **gitleaks is missing.** It's the secrets scanner that runs before you push, so a push would fail or go unchecked without it. The README's macOS command is `brew install gitleaks`.
> - [ ] **Environment files.** Two workspaces have a `.env.example` but no `.env.local` next to it. How much you need to fill in depends on what you'll work on, and `CONTRIBUTING.md` sets that out as contribution levels.
>
> I'd start with gitleaks. Shall I run `brew install gitleaks`? I won't change anything on your machine until you say so.
>
> One more question while we go: which MCP servers are turned on in your AI client? (MCP servers are the plug-ins that give the assistant extra tools.) I can't see that from here, and the team has a recommended set I can point you to.

---

### What I'd do after it, in order

Each step waits for your go-ahead, and I check the result before moving on.

1. **Install gitleaks.** Run `brew install gitleaks`, then check it with `gitleaks version`.
2. **Optional tools.** Read `docs/engineering/setup.md` for any other tools it lists as prerequisites and check each one is present. I'd only report what that file names.
3. **Reinstall dependencies.** You said to skip this, so I'd offer it once more, briefly, for the reason above. If you decline, I'd mark it as skipped by you, with its state still unknown. If you agree, I'd run `pnpm install` from the repo root.
4. **Environment files.**
   - Read the contribution levels in `CONTRIBUTING.md` and ask which level you're starting at.
   - For each workspace that level needs, run `cp <workspace>/.env.example <workspace>/.env.local`. The real paths come from finding the `.env.example` files, not from guessing.
   - You fill in any secret values yourself. I wouldn't make them up or ask you to paste them to me.
   - Check that a `.env.local` now sits next to each `.env.example`.
5. **Verify (optional).** These checks are slow, so I'd only run them if you want to: `pnpm test && pnpm type-check && pnpm lint`. I'd report the results exactly, including any failures.
6. **Team resources.** Point you to `docs/engineering/mcp-servers-for-contributors.md` (based on your MCP answer) and `docs/engineering/sibling-repos.md` (other repos teammates often clone alongside this one).
7. **Progress note.** Offer to keep a small, gitignored notes file at `.agent/state/onboarding/walkthrough.local.md`. It would hold your setup progress only, with no personal details.
8. **Wrap-up.** Send a final checklist that separates what we set up this visit from what was already there (Node, pnpm, the origin, last week's install). Then point you to the development process in `CONTRIBUTING.md` and the two habits the team asks for: start each session with a start-right skill and end it with `oak-checkpoint`.
