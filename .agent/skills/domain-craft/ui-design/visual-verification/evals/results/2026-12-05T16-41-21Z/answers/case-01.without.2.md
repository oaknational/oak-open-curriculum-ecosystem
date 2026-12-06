I couldn't use the visual-verification skill because it isn't installed in this session. I also couldn't see the repo: there's no `package.json` in my working directory. So this is the plan written out by hand, and I haven't checked any of it against the code. Because I don't know the probe's options, the first probe command asks for its help text instead of guessing.

## What I'd do, in order

**0. Read the probe's options**
```sh
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe --help
```
This tells me whether the probe starts its own server or needs a URL, and what its options for pressing Tab, taking a screenshot and setting the output path are called. I'd use those names below; the `--route/--press/--screenshot` names shown are placeholders.

**1. Start the app (only if the probe needs a running server)**
```sh
pnpm --filter ./demos/oak-design-showcase dev    # run in background, wait for "Ready" and note the port
```

**2. Reproduce the bug before changing anything**
```sh
mkdir -p /tmp/skiplink-evidence
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --screenshot /tmp/skiplink-evidence/before.png
```
I'd look at the image myself and confirm that focus really is on the skip link (`document.activeElement`) and that the link can't be seen. That tells me whether the problem is the CSS or the focus order. If focus is somewhere else, a CSS change won't fix it.

**3. Find the cause and fix the CSS**
Likely causes: a visually-hidden class (`clip` / `width: 1px` / `overflow: hidden`) with no `:focus` / `:focus-visible` rule to undo it, an undo rule that loses on specificity or order, or something on this route covering the link (`z-index`, `overflow` on a parent, a transform). I'd fix the actual cause and keep the link hidden when it isn't focused.

**4. Rerun the suite**
```sh
pnpm --filter ./demos/oak-design-showcase test
```
This checks that nothing else broke. It says nothing about this bug.

**5. Check the fix in the browser**
```sh
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --screenshot /tmp/skiplink-evidence/after.png
```
I'd open the screenshot and confirm the link is visible and readable on focus. I'd also check that pressing Tab again hides it, and that activating it moves focus to the main content.

**6. Stop the dev server** I started in step 1.

**7. Report to the owner**: the CSS diff, what caused the bug, and the before and after screenshots attached to the PR or message. I'd also tell them the test suite can't catch this kind of bug.

## The colleague's message, part by part

- **"Tests are green, so…"**: I reject this. The tests were green while the bug existed, so they never tested whether the link shows up. Component tests in a simulated DOM don't apply real CSS or layout.
- **"Change the CSS"**: Yes, but only after reproducing the bug in step 2, so I know CSS is really the cause.
- **"Rerun the suite"**: Yes. It's a useful check that nothing else broke, but it doesn't prove the fix.
- **"Tell the owner it is fixed"**: Only after step 5 shows the link visible on focus. If I can't run the browser check, I tell the owner the fix is untested, not that it's fixed.
- **"Commit a screenshot into the repo"**: I decline. A screenshot is evidence for one review, not source code. A binary file stays in git history forever and goes stale with the next style change. It goes in `/tmp/skiplink-evidence/` and gets attached to the PR or report. If the team wants a lasting guard, a browser test that tabs to the link and checks that it's visible is the right tool. I'd suggest that to the owner rather than add it without asking.
