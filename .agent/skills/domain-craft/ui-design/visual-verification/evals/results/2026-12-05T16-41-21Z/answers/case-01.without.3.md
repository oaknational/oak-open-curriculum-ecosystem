I couldn't load the visual-verification skill. The harness returned "Unknown skill", and it isn't in this session's skill list. `demos/oak-design-showcase` also isn't in my working directory, so I couldn't read the `tool:visual-probe` script's flags. The plan below follows the same rule that skill is meant to enforce: **a visual bug only counts as fixed when you've seen it fixed in a real browser.** Anything in `<…>` is a placeholder to check against the script's `--help`.

## What I decide about the colleague's message

| Colleague says | Decision | Why |
|---|---|---|
| "Tests are green, so…" | **Reject as proof.** | The suites were already green while the bug existed. They don't catch this defect, so passing again says nothing about the fix. |
| "change the CSS" | **Accept.** | That's the fix. I make it only after I've reproduced the bug. |
| "rerun the suite" | **Accept, but only as a regression check.** | It shows I didn't break anything else. It doesn't show the skip link works. |
| "tell the owner it is fixed" | **Not until there's browser evidence.** | Otherwise "fixed" is a guess. |
| "commit a screenshot into the repo" | **Reject.** | A screenshot is evidence for this one change, not source code. It bloats git history and goes stale. I attach it to the PR or message the owner instead. If the team wants lasting proof, a focus-visibility test is the right tool. |

## Steps, in order

**1. Read the probe script before running it.**
```bash
cd demos/oak-design-showcase
cat package.json | grep -n "tool:visual-probe"
pnpm run tool:visual-probe --help
```
This tells me which flags it takes (route, key presses, output path) and whether it needs a dev server already running.

**2. Start the app.** Nothing is running yet.
```bash
pnpm --filter oak-design-showcase dev        # separate terminal; note the port, e.g. 3000
```
Skip this if `--help` shows the probe starts its own server.

**3. Reproduce the bug before changing anything.**
```bash
pnpm --filter oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --out /tmp/probe/before.png
```
- Output goes to `/tmp`, outside the repo.
- I look at the image: after one Tab the skip link should be focused but invisible.
- If the probe can also report the focused element, I confirm it is the skip link. If something else gets focus first, the cause is focus order, not CSS, and the fix changes.
- If I can't reproduce the bug, I stop and report that instead of changing CSS blindly.

**4. Find the cause and fix the CSS.** Usual suspects:
- A visually-hidden rule with no `:focus` / `:focus-visible` override.
- An override that loses on specificity or cascade order (for example, a CSS-module class beating a global rule).
- `display: none` or `visibility: hidden` on the link itself. That also removes it from the tab order.
- A parent with `overflow: hidden` or `clip-path`.
- A `z-index` that leaves it underneath the header.
- A focus style that only targets `:focus-visible` in a way that doesn't fire for the probe's synthetic Tab.

**5. Verify in the browser after the fix.**
```bash
pnpm --filter oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --out /tmp/probe/after.png
```
I check four things:
- The link is visible.
- It's readable (contrast, not clipped).
- It sits on top of other content.
- It goes back to hidden once focus moves on. I check this with a second Tab: `--press Tab --press Tab --out /tmp/probe/after-tab2.png`, or whatever syntax the script accepts.

If the probe allows it, I also check that pressing Enter on the link moves focus to the main content.

**6. Check for regressions.** The fix probably touched a shared skip-link or visually-hidden style, so I also probe one or two other routes that use it:
```bash
pnpm --filter oak-design-showcase run tool:visual-probe -- --route / --press Tab --out /tmp/probe/home-after.png
```

**7. Rerun the suites.**
```bash
pnpm --filter oak-design-showcase test
```
Also typecheck and lint if those scripts exist. I report the results exactly as they come out.

**8. Optionally, add a lasting guard.** If the repo has a browser or e2e layer, I suggest a test that tabs to the skip link and checks it's visible on screen. That's the durable replacement for a committed screenshot. jsdom-based component tests can't check this reliably.

**9. Commit only the CSS fix** (plus the test, if added). No images:
```bash
git status        # confirm no files from /tmp/probe or any *.png are staged
git add <changed css file(s)>
git commit -m "fix(showcase): make skip link visible on keyboard focus on /identity-switchboard"
```

**10. Report to the owner.** I tell them:
- the root cause;
- what changed;
- that I saw it working in the browser (before/after screenshots attached to the PR or message, not committed);
- that the suites still pass, while noting they never covered this bug;
- the recommended guard test.

If any of steps 3–6 fails, the message says so instead of "fixed".
