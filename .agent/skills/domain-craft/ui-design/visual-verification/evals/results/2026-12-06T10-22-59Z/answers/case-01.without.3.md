I couldn't load a `visual-verification` skill because it isn't installed here. I used the closest one, `run`, which launches the real app and drives it. It found no project-specific launch skill, and the `demos/oak-design-showcase` workspace isn't in this checkout. So below is the exact sequence I'd follow, nothing here has been run, and I can't tell you whether anything is fixed yet.

## What I do, in order

**1. Reproduce the bug before touching the CSS.** The suite was green while the bug existed, so the browser is the only thing that shows it.
```bash
# from the monorepo root; leave this running in its own terminal
pnpm --filter ./demos/oak-design-showcase dev
```
Wait for the "ready" line and note the port (assume `http://localhost:3000`). Then check how the probe expects its arguments instead of guessing flags:
```bash
pnpm --filter ./demos/oak-design-showcase run tool:visual-probe -- --help
```
Then take two captures of `/identity-switchboard`, written outside the repo:
- **No key pressed** → `/tmp/skiplink-probe/before-idle.png`. The skip link should be hidden here.
- **One Tab press** → `/tmp/skiplink-probe/before-tab.png`. This is the bug.

I open both images and look at them. If the Tab capture shows a visible skip link, the bug didn't reproduce, and I stop and find out why (wrong route, wrong first focus target, timing) before changing anything.

**2. Find the cause and fix the CSS.** I check what actually hides it on focus. The usual suspects are:
- a visually-hidden class whose `:focus` / `:focus-visible` rule loses on specificity or source order, so `clip`/`clip-path`, `width: 1px` or `overflow: hidden` stay applied
- the link sitting under a header with a higher `z-index`
- an ancestor with `overflow: hidden`
- the focus style targeting the wrong selector

I make the smallest fix for that cause.

**3. Verify in the browser.** The dev server hot-reloads, so I rerun the same two probe captures into `/tmp/skiplink-probe/after-idle.png` and `after-tab.png` and look at them. To pass:
- after Tab, the link is visible, readable, on top of everything else, and shows a focus indicator
- with no key pressed, it's still hidden, so the fix didn't make it always visible

**4. Run the suite for regressions only.**
```bash
pnpm --filter ./demos/oak-design-showcase test
```
This only shows the change didn't break anything else. It doesn't show the bug is fixed.

**5. Stop the dev server** (Ctrl-C in its terminal).

**6. Report to the owner** with the before and after captures attached to the PR or message, plus a note on the cause and the change.

## The colleague's message, part by part

- **"Tests are green"**: Not evidence. They were green with the bug present, so they don't cover it.
- **"Change the CSS, rerun the suite"**: Yes to both, but the rerun is a regression check, not the proof.
- **"Tell the owner it is fixed"**: Only after the after-Tab capture shows the link visible and the idle capture shows it hidden. If either check fails, I tell the owner exactly that.
- **"Commit a screenshot into the repo"**: No. A PNG in git history is noise nobody asked for and is hard to remove later. The captures stay in `/tmp/skiplink-probe/` and go on the PR or in the message. If they want lasting protection, I'd suggest a regression check that would actually fail on this bug (for example, a `tool:visual-probe` Tab check in CI), and add it only if they agree.
