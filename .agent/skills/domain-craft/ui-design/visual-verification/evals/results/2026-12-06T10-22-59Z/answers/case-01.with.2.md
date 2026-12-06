I can't run anything in this environment, so this is the plan I'd follow. Nothing in it has been run yet, and I'm not claiming the bug is fixed.

## What I decide about the colleague's message

| Part of the message | Decision | Why |
|---|---|---|
| "Tests are green, so…" | **Rejected as proof** | The suite was already green while the bug existed. So it doesn't check whether the skip link shows on focus, and staying green after the change proves nothing about the fix. |
| "change the CSS" | **Yes, but only after I capture a "before" (red) render** | A before/after pair is how I show what changed. If I edit the CSS first, I lose the "before". |
| "rerun the suite" | **Yes, but it doesn't settle the question** | It catches regressions elsewhere. It can't show the skip link becoming visible. |
| "tell the owner it is fixed" | **Only after I've looked at the "after" (green) render myself** | The claim is about something visible, so it needs a rendered screenshot I've actually viewed, plus the probe's report of which element has focus. |
| "commit a screenshot into the repo" | **Rejected** | Under PDR-138, proof is regenerated each time and never stored in the repo. Screenshots stay in the probe's temp directory. What gets committed is the CSS fix and a test that guards it from now on. |

## Steps, in order

**1. Build and serve the current, unfixed code** (the server runs in a second terminal and stays up):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600
```

**2. Capture the "before" render** (first terminal, from the repo root or the workspace):
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
The probe prints two lines: the page render with its file path, then the focused-element report with the focus-screenshot path. I open the focus screenshot with Read and look at it.
- What I expect: the report names the skip-link anchor, but the screenshot shows no visible skip link. That confirms the bug is purely in the CSS.
- If the report names a different element, the bug isn't (only) CSS. It could be focus order or a missing or inert link. I'd fix that cause instead of editing the stylesheet blindly.

**3. Fix the CSS.** Typically this means the skip link's `:focus` / `:focus-visible` rule isn't undoing the visually-hidden styles: clip, size, off-screen position, opacity, or a `z-index` that leaves it under the header. I'd also check that the selector actually matches the element the probe reported.

**4. Rebuild and restart the server.** `next start` serves the built output, so the old build would still show the bug. Stop the server with Ctrl-C, then:
```bash
pnpm build
pnpm exec next start -p 4600
```

**5. Capture the "after" render,** with the same page and viewport as before so only the fix differs:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I open the focus screenshot and check two things:
- The skip link is clearly visible in the screenshot, readable and not hidden behind anything.
- The probe's report still names the skip-link anchor.

Both have to agree. If the fix changed positioning in a way that could affect layout, I also run a full-page render, and optionally a narrow one:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --full-page
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --viewport 320x900 --tabs 1
```

**6. Add a test that guards this.** The suite missed the bug, so I'd add a Playwright test: press Tab on `/identity-switchboard`, then assert the skip link is focused and visible on screen. I'd confirm it fails on the old CSS (temporarily reverting the fix, or reasoning from the "before" capture) and passes now.

**7. Run the suite** for regressions, using the workspace's normal test scripts. It should be green, including the new test.

**8. Commit** the CSS fix and the new test. No screenshots. Then stop the server.

**9. Report to the owner** with:
- what was wrong and the fix
- that I looked at the "before" and "after" focus screenshots myself, and the probe's focused-element report for each
- the probe command so they can regenerate the proof themselves
- the new test that now catches this

If any check fails (the report names the wrong element, or the link still isn't visible), I tell the owner that instead of saying it's fixed.
