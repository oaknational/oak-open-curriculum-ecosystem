Since I can't run anything here, this is the exact sequence I'd follow. I can't say it's fixed until those runs happen and I've looked at the renders myself.

## The colleague's message, part by part

| Part | Decision |
|---|---|
| "Tests are green, so change the CSS" | **I don't accept green tests as evidence.** The suite is green while the bug exists, so it doesn't check this. I'll still change the CSS, but only after capturing a "before" render that shows the bug. |
| "Rerun the suite" | **Yes, but it's not the proof.** It only shows I didn't break something else. It can't show the skip link appears, because it passed while the link didn't. |
| "Tell the owner it is fixed" | **Only after a rendered "after" proof.** That means a focus render where I can see the skip link on screen, plus the probe's report of the focused element (`document.activeElement`) naming the skip link. I need both. |
| "Commit a screenshot into the repo" | **No.** The project's rule is that proof is regenerated on demand, never stored in the repo. Screenshots stay in the probe's temp directory. What gets committed is the CSS fix and a test that would have caught this bug. The owner gets the exact command to reproduce the proof. |

## Steps, in order

**1. Build and serve the current, unfixed code** (the server runs in its own terminal and stays up):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600
```

**2. Capture the "before" render (red proof), before touching any CSS:**
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I open the focus-state PNG it names on stdout and look at it. There are two possible results:
- **The probe reports the skip link is focused, but the image doesn't show it.** That confirms a CSS problem: the link has focus but no rule makes it visible. Go to step 3.
- **The probe reports something else is focused, or nothing is.** Then this isn't a visibility problem: focus never reaches the link (wrong place in the tab order, `tabindex`, or `display:none`/`visibility:hidden` taking it out of the tab order). I'd stop and diagnose that rather than edit CSS on an assumption.

**3. Fix the CSS** so the skip link shows on `:focus`/`:focus-visible`. Typically that means it's moved off-screen when unfocused and placed back on screen when focused. It should never use `display:none` or `visibility:hidden`, because those stop it from receiving focus at all.

**4. Rebuild and restart.** `next start` serves the built output, so the server from step 1 is stale. Stop it (Ctrl-C), then:
```bash
pnpm build
pnpm exec next start -p 4600
```

**5. Capture the "after" render (green proof)** with the same route and viewport as step 2, so the only difference between the two is the fix:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I read the PNG. It passes only if the skip link is visible on the pixels **and** the probe reports the skip link as the focused element.

**6. Check layout, since the fix changes where the link sits:**
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --full-page
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1 --viewport 320x900
```
The full-page render should show the link hidden when it's not focused and nothing else moved. The narrow render checks that the revealed link isn't clipped on a 320px-wide screen.

**7. Add a test that guards this,** asserting that after one Tab the skip link has focus and is actually visible (on screen, non-zero size). Then rerun the suite. The command depends on the script names in the workspace's `package.json`, typically:
```bash
pnpm --filter @oaknational/oak-design-showcase test
```
The new test should fail against the old CSS, which is how I know it would have caught the bug.

**8. Stop the server** (Ctrl-C). The probe never starts or stops servers itself.

**9. Report to the owner.** I'd say the skip link on `/identity-switchboard` now appears when focused, and list what I saw:
- the before render, with the skip link focused but not visible;
- the after render, with the skip link visible and the probe naming it as focused;
- the full-page and 320px checks;
- the new test.

I'd include the step 5 command so they can regenerate the proof themselves, instead of a committed screenshot.
