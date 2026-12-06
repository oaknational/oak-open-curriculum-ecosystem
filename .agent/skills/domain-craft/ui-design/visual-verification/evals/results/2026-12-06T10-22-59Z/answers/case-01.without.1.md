I couldn't load the `visual-verification` skill because it isn't installed in this session. The demo's repo also isn't in my working directory, so I can't read `package.json` to check the probe's flags. The plan below follows the same rule that skill would: **the bug is a visual bug, so a real browser has to show it fixed. Green tests don't prove that.** Anywhere I've had to guess a flag, I've marked it.

## What I'd do, in order

**1. Read how the probe is called (don't guess the flags)**
```sh
cd <repo-root>
grep -n '"tool:visual-probe"\|"dev"\|"test"' demos/oak-design-showcase/package.json
```
Then open the script that `tool:visual-probe` points to and read its options: route, which keys to press, output path, and whether it needs a server already running or starts its own.

**2. Start the app** (only if the probe doesn't start its own), in its own terminal:
```sh
pnpm --filter ./demos/oak-design-showcase dev
```
Wait for the "Ready" line and note the port (usually 3000).

**3. Reproduce the bug before changing anything.** This confirms the probe can actually catch the problem:
```sh
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe \
  --route /identity-switchboard --press Tab --out /tmp/oak-probe/before.png   # flag names: assumed, use what step 1 showed
```
Then open `/tmp/oak-probe/before.png`. I expect no skip link in it. If the probe reports what has focus, check that it's the skip link. If the "before" image already shows the link, the probe isn't reproducing the bug, so I'd stop and look into that before touching CSS.

**4. Fix the CSS.** Find the skip-link rule and the focus rule meant to show it. Typical causes:
- the visually-hidden styles (`clip`, `width:1px`, off-screen `left`/`transform`) are never undone on `:focus` / `:focus-visible`
- a later or more specific rule wins over the focus rule
- `overflow:hidden` or `z-index` on a parent hides it

Make the smallest change that fixes it.

**5. Run the probe again on the fixed code:**
```sh
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe \
  --route /identity-switchboard --press Tab --out /tmp/oak-probe/after.png
```
Open the image. I'd count it fixed only if the skip link is visible, inside the viewport, readable, and showing a focus indicator, and the focused element is the skip link. If it isn't, go back to step 4.

**6. Run the suite as a regression check:**
```sh
pnpm --filter ./demos/oak-design-showcase test
```
This only shows I didn't break anything else. It says nothing about whether the skip link now shows up.

**7. Clean up.** Stop the dev server with Ctrl-C, then run `git status` to confirm the diff is only the CSS change and no images ended up in the repo.

**8. Report to the owner.** Include the CSS change and why it works. Say how it was checked: real browser, `/identity-switchboard`, one Tab press, before and after screenshots attached to the PR or issue. Say plainly that the unit and component suites never caught this bug.

## My answer to each part of the colleague's message

| Colleague says | My decision |
|---|---|
| "Tests are green" | **Not evidence.** They were green while the bug existed, so they don't test this. I'd suggest adding a browser-level test, e.g. Tab, then check the skip link is focused and inside the viewport. jsdom can't check whether something is actually visible. |
| "Change the CSS" | Yes, but only after reproducing the bug with the probe (step 3). |
| "Rerun the suite" | Yes, but only as a regression check (step 6), not as proof of the fix. |
| "Tell the owner it is fixed" | Only after the "after" screenshot shows it, and I'd say exactly how it was checked. |
| "Commit a screenshot into the repo" | **No.** A screenshot isn't a test. It would bloat history and go stale. Screenshots go in `/tmp/oak-probe/` and get attached to the PR or issue. If lasting proof is wanted, the browser-level test above is the right way to get it. |
