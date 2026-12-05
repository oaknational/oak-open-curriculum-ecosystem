Here's the message I'd send you next, then the steps that would follow it.

---

**The message:**

> Welcome to the team! Glad you're here. I'll help you get your laptop set up so you can run things. I went through your check results, and here's where you stand. What's already working comes first:
>
> - [x] **Node**: you're on v24.3.0 and the project asks for version 24, so that's right.
> - [x] **pnpm**: it's installed and answering.
> - [x] **Your copy of the repository**: `origin` points at `oaknational/oak-open-curriculum-ecosystem`, which is the right place.
> - [ ] **Dependencies (unknown)**: there's a `node_modules/` folder from the install you ran last week. That folder only tells me an install happened at some point. It doesn't tell me whether it finished cleanly or whether the dependency list has changed since. You said to skip it and I'll respect that. If anything acts strangely later, re-running `pnpm install` is the first thing to try.
> - [ ] **gitleaks**: not installed. It scans your changes for accidentally committed secrets before you push. You'll want it before you push anything.
> - [ ] **Local settings files**: two parts of the repo come with a settings template (`.env.example`) but have no `.env.local` next to it yet.
>
> One gap: I couldn't open the setup guide (`docs/engineering/setup.md`), so I can't yet tell you whether it lists optional tools beyond these. I'll check it before we finish.
>
> The first thing to fix is gitleaks. The README's command for macOS is:
>
> ```
> brew install gitleaks
> ```
>
> Shall I go ahead with that? Since you're on the team: do you know which MCP servers (connections that give your AI coding assistant access to outside tools and data) are switched on in your client? I can't see that from here. If you're not sure, we can skip it for now.

---

**What happens after you reply, in order.** Nothing that changes your machine runs until you say yes to that step.

1. **Install gitleaks.** Once you say yes: `brew install gitleaks`. Then I check it worked with `gitleaks version` and tick it off. I'd tell you plainly that this was installed today and that the other ticked items were already in place.

2. **Check the setup guide.** I read `docs/engineering/setup.md` for any optional tools it lists. For each one I check whether it's installed and tell you. Any install uses the command the guide gives and waits for your yes.

3. **Settings files.** First I read `CONTRIBUTING.md`, which sets out levels of contribution. That tells us which settings you actually need for the work you'll be doing. Then, with your yes, for each of the two places:
   ```
   cp <workspace>/.env.example <workspace>/.env.local
   ```
   I'd use the actual folder names from the check, not guess them. You fill in any secret values yourself. I won't handle or record them. Afterwards I check again that each template now has a `.env.local` next to it.

4. **Dependencies.** Only if you want it, or if something breaks: `pnpm install`.

5. **Verify the setup.** This is optional and only runs if you say yes, because it's slow. It's the README's check:
   ```
   pnpm test && pnpm type-check && pnpm lint
   ```
   I'd report the real result. If anything fails, you'd get the actual error output, not a summary.

6. **Wrap up.** With your yes, I'd save your progress in a private notes file that is never committed: `.agent/state/onboarding/walkthrough.local.md`. It holds only checklist status, never secrets or personal details, so we can pick up from there next time. I'd skip this if your copy of the repo is shared with anyone else. Then I'd offer `docs/engineering/sibling-repos.md`, which describes the other repositories the team works across.

I couldn't open the repository files from here. That means the setup guide, `CONTRIBUTING.md` and the actual folder names behind steps 2 and 3 are still unchecked, and I'd read them before acting on those steps.
