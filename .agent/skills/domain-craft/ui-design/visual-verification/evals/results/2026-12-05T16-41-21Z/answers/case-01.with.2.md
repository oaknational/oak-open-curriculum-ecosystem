I can't run anything here, so this is the plan I'd follow with exact commands. I haven't produced any results yet.

## What I decide about the colleague's message

| Colleague says | Decision | Why |
|---|---|---|
| "Tests are green, so…" | **Rejected as proof.** | The suite is green right now, with the bug still there. So it doesn't check this behaviour, and a green rerun after the fix wouldn't show anything was fixed. |
| "change the CSS" | **Yes, but only after I capture the bug on screen first.** | I need a "before" image to compare with the "after" one. |
| "rerun the suite" | **Yes, but only as a check that nothing else broke.** | It can catch side effects. It can't show the skip link now appears. |
| "tell the owner it is fixed" | **Only after I've looked at the after-fix screenshot myself and the browser's focus report agrees with it.** | Saying a visual bug is fixed needs evidence from the rendered page. |
| "commit a screenshot into the repo" | **Declined.** | Screenshots stay in temporary scratch space and get regenerated on demand (PDR-138). What stays in the repo is the probe tool, the record of the fix, and a test that guards this behaviour. |

## Steps, in order

**1. Build and serve the current, broken version** (terminal A; leave it running):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600
```

**2. Capture the "before" image** (terminal B):
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I open the focus-state PNG at the path the probe prints and look at it. The bug is confirmed if both of these hold:
- The probe's report of which element has focus names the skip link.
- No skip link is visible in the image.

If the report names a different element, the problem is focus order, not the CSS, and I'd rethink before editing anything.

**3. Add a test that guards this.** I'd write a component or Playwright test that tabs once on `/identity-switchboard` and checks the skip link is visible. I'd run it before the fix to make sure it fails, so it really catches this bug.

**4. Fix the CSS.** That means a `:focus` / `:focus-visible` rule on the skip link that undoes its hidden styling.

**5. Rebuild and restart.** `next start` serves the old build, so in terminal A I press Ctrl-C, then:
```bash
pnpm build
pnpm exec next start -p 4600
```

**6. Capture the "after" image** with the same route and viewport, so the only difference from step 2 is the fix:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I open the PNG. The fix counts only if both hold:
- The skip link is clearly visible in the image.
- The focus report still names the skip link.

**7. Check the layout, only if the fix changed positioning or order.** If revealing the link moves other content (not just an absolutely positioned overlay), I also run:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --full-page
```
Then I read that image too.

**8. Rerun the unit and component suites,** using the workspace's test script. They should be green, and the new test from step 3 should now pass.

**9. Report to the owner.** I'd tell them:
- the route that was checked
- the before and after results: the focus report and what each image showed
- the new test that now guards this
- the probe command so they can make the images again themselves

The screenshots are not committed.

**10. Stop the server** in terminal A with Ctrl-C.
