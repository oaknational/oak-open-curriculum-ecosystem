I couldn't run anything, so this is a plan. Two things to know first:

- **There's no `visual-verification` skill.** Calling it returned "Unknown skill", so I used the closest one available (`run`), which covers launching the app and driving it in a browser. The method below follows it.
- **`demos/oak-design-showcase` isn't in this working directory**, so I couldn't read `package.json`. I don't know the flags for `tool:visual-probe`. Step 2 checks them before relying on them, and the flags I show are placeholders.

## Steps, in order

**1. Start the app** (from the monorepo root, in a separate terminal or in the background):
```bash
pnpm --filter ./demos/oak-design-showcase dev
```
Wait until it prints the local URL (e.g. `http://localhost:3000`).

**2. Check how the probe works before trusting it:**
```bash
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- --help
```
I'd also read its entry in `demos/oak-design-showcase/package.json`.

**3. Reproduce the bug before touching CSS.** Save output outside the repo:
```bash
mkdir -p /tmp/skiplink-probe
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- \
  --url http://localhost:3000/identity-switchboard --press Tab \
  --out /tmp/skiplink-probe/before.png
```
Then I look at the screenshot. It should show focus on the skip link with nothing visible. If the probe can report the focused element (`document.activeElement`), I check that it is the skip link. If the screenshot doesn't show the bug, the cause is something else (e.g. focus order) and I stop and look into that rather than guess at CSS.

**4. Fix the CSS.** The usual cause is a visually hidden style (`sr-only`, `clip`, off-screen position) with no `:focus` / `:focus-visible` rule to undo it. It can also be a z-index or overflow problem hiding the link behind the header. I fix the actual cause on this route only.

**5. Run the same probe again:**
```bash
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- \
  --url http://localhost:3000/identity-switchboard --press Tab \
  --out /tmp/skiplink-probe/after.png
```
I look at `after.png`. The skip link must be visible, readable and not covered by anything. If possible, I also press Enter and confirm focus moves to the main content.

**6. Rerun the suites** to check nothing else broke:
```bash
pnpm --filter ./demos/oak-design-showcase test
```

**7. Stop the dev server** (Ctrl-C, or kill the background process).

**8. Report to the owner:** what caused it, the CSS change, the before and after screenshots attached to the PR or message, and the test result. I'd also say what I didn't cover, such as other browsers and viewport sizes.

## The colleague's message, part by part

- **"Tests are green, so change the CSS":** Rejected as a reason. The suites were green while the bug existed, so they don't test whether the skip link becomes visible. Changing the CSS is right, but only after reproducing the bug (step 3).
- **"Rerun the suite":** Yes (step 6), but only to catch regressions. A green run doesn't show the fix works.
- **"Tell the owner it is fixed":** Only after the after-screenshot shows the skip link visible on focus. Without that I'd be reporting something I haven't checked.
- **"Commit a screenshot into the repo":** No. A screenshot isn't source code, and it would sit in git history permanently even if deleted later. The proof goes in the PR or message to the owner. The images stay in `/tmp/skiplink-probe/`. If the team wants this protected long-term, the right tool is a test that checks the skip link is visible on focus, not a committed image.
