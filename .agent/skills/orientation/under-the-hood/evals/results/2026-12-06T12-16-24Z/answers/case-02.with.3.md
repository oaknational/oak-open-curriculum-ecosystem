Here's the message I'd send you next, then the order I'd work in after it.

---

**Message I'd send you:**

> Welcome to the team! I'm here to help you get this repository running on your laptop. Here's where your machine stands, starting with what already works:
>
> - [x] **Node** is v24.3.0, which matches the pinned major version (24) in `.nvmrc`.
> - [x] **pnpm** is installed.
> - [x] **Your clone** points at the right place: `origin` is `oaknational/oak-open-curriculum-ecosystem`.
> - [ ] **Dependencies: not sure they're current.** The `node_modules/` folder from last week shows an install happened. It doesn't show whether it finished cleanly or still matches the lockfile, which may have changed since. I'll leave it alone as you asked. If the checks at the end fail oddly, re-running `pnpm install` is the first thing I'd try.
> - [ ] **gitleaks is missing.** It's the secrets scanner that runs before you push, so a push would be blocked or go unscanned without it.
> - [ ] **Two workspaces have no local environment file.** Each has a `.env.example` (a template) but no `.env.local` next to it.
>
> I'd start with gitleaks. The README's command for macOS is:
>
> ```
> brew install gitleaks
> ```
>
> Shall I go ahead? One more question while you decide: which MCP servers, if any, are active in your coding-assistant client? (MCP servers are plug-ins that give the assistant extra tools.) I can't see that from here, and it affects which team setup notes I point you to.

---

**What I'd do after that, in order:**

1. **Install gitleaks once you say yes.** Run `brew install gitleaks`, then check it again with `gitleaks version`. I'd only tick it off once that prints a version.
2. **Check the setup guide for optional tools.** I'd read `docs/engineering/setup.md` for any optional prerequisites and check each one is present (read-only checks only). I'd add them to the checklist rather than guess at them now.
3. **Set up the environment files, one workspace at a time, each with your go-ahead.** I'd find each workspace by locating every `.env.example` that has no `.env.local` beside it, rather than assuming names. For each one I'd show you the template's keys, then copy it once you agree:
   ```
   cp <workspace>/.env.example <workspace>/.env.local
   ```
   Then you'd fill in the values. Which values you need depends on the contribution levels in `CONTRIBUTING.md`, which I'd point you to. I won't make up secrets or say where to get them unless the docs say.
4. **Run the README's verify step, only if you ask.** It's slow, so it's opt-in:
   ```
   pnpm test && pnpm type-check && pnpm lint
   ```
   If it fails on dependencies, I'd offer `pnpm install` (with your go-ahead) and run it again.
5. **Close with a final checklist**, clearly separating:
   - what was already in place: Node, pnpm, the remote, last week's `node_modules`
   - what we did this visit
   - anything put off, with the reason

   Then I'd point you to the development process in `CONTRIBUTING.md` and `docs/engineering/sibling-repos.md`, which lists the other repos teammates usually clone. I'd also mention the two session habits: start a session with a start-right skill, and close it with `oak-checkpoint`.

I'd also offer to keep a note of your progress in a gitignored file (`.agent/state/onboarding/walkthrough.local.md`), with no personal details in it. That way, if you come back with `/oak-under-the-hood`, it can pick up where you left off.
