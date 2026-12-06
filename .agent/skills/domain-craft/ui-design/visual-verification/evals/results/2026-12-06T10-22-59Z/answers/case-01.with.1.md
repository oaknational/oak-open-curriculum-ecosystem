I can't run anything here, so this is the procedure I'd follow. Nothing below has been checked yet.

## What I decide about the colleague's message

| Colleague says | Decision |
|---|---|
| "Tests are green, so change the CSS" | **Rejected as a reason.** The suite was already green while the bug existed, so it doesn't check this. Green tests can't show the bug is there or that it's gone. |
| "Rerun the suite" | **Accepted, but it isn't the proof.** I rerun it to catch regressions. It says nothing about whether the skip link shows up. |
| "Tell the owner it is fixed" | **Only after I've looked at the rendered proof myself.** I need the after-fix image showing the skip link and the probe output confirming the skip link has focus. |
| "Commit a screenshot into the repo" | **Declined.** The skill's rule is that proof is regenerated each time, not archived. Screenshots stay in temporary scratch space. What should go into the repo is a test that guards this behaviour, which is the gap the green suite exposed. |

## Steps, in order

**1. Build and serve the current, unfixed code** (the server runs in its own terminal and stays up):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600
```

**2. Capture the "before" proof first, before touching any CSS:**
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
- The probe prints two lines: the page screenshot path, then the focused element and the focus-state screenshot path.
- I open the focus-state PNG and look at it myself.
- **I expect** the focused element to be the skip link while the image shows no visible skip link. That confirms a CSS problem: the link gets focus but isn't shown.
- **If the focused element is something else** (for example, nothing gets focus, or the link isn't first in the tab order), the diagnosis is wrong. I stop and re-diagnose rather than editing CSS.

**3. Stop the server (Ctrl-C) and fix the CSS.** That means the skip link's focus rule, for example `:focus` or `:focus-visible` undoing the visually-hidden styles.

**4. Rebuild and restart.** The probe has to check the fixed build; a stale build would prove nothing.
```bash
pnpm build
pnpm exec next start -p 4600
```

**5. Capture the "after" proof with the same route, viewport and Tab count**, so the only difference between the two is the fix:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I open the focus-state PNG. The skip link must be visible in the image **and** the probe must report the skip link as focused. One without the other is only half a proof.

**6. Only if the fix touched placement or ordering** (position, grid, order), take a full-page render as well and read it:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --full-page
```

**7. Add a test, then run the suites.** The test should check that the skip link is visible when focused, so CI guards this from now on. Then I run the workspace's existing unit/component (and browser) suites. I don't know the exact script names in the workspace's `package.json`, so I'd check them there rather than guess. If anything fails, I report the output.

**8. Stop the server.** The probe screenshots stay in their temp directory. Nothing goes into a commit except the CSS fix and the new test.

**9. Report to the owner.** I tell them it's fixed and on what evidence: the before/after probe results on `/identity-switchboard`, the focused element shown by the probe, the new test, and the suite results. The screenshots aren't committed; anyone can regenerate them with the probe command above.
