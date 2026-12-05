I couldn't load a **visual-verification** skill because none is installed here. The closest one is `run`, which launches an app to check a change. Below is the procedure I'd use instead. I haven't read the repo, so the probe's flags and the CSS cause are guesses I'd confirm first.

## What I'd do, in order

**1. Read before touching anything**
```sh
cat demos/oak-design-showcase/package.json                     # exact script names: dev, test, tool:visual-probe
pnpm -C demos/oak-design-showcase run tool:visual-probe -- --help   # real flags for route / Tab / output path
```
I'd also find the skip link's markup and CSS for `/identity-switchboard`. Any flags below are placeholders for whatever `--help` shows.

**2. Start the app in the background**
```sh
pnpm -C demos/oak-design-showcase dev &    # wait for the "ready on http://localhost:3000" line
```
If the probe starts its own server (the help text will say), I'd skip this.

**3. Reproduce the bug before fixing it**
```sh
pnpm -C demos/oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --out /tmp/skiplink-before.png
```
I'd open the image and confirm two things: focus is on the skip link, and the skip link isn't visible. If I can't reproduce it, I'd stop and find out why before changing any CSS.

**4. Fix the CSS**
The usual cause is a visually-hidden style (`clip`, 1px size, off-screen `transform` or `left`) that `:focus` / `:focus-visible` never undoes. Other common causes are a more specific rule overriding the focus rule, `overflow: hidden` on a parent, or a header covering it via `z-index`. I'd make the smallest change that undoes the hiding when the link has focus.

**5. Check the fix the same way**
```sh
pnpm -C demos/oak-design-showcase run tool:visual-probe -- \
  --route /identity-switchboard --press Tab --out /tmp/skiplink-after.png
```
I'd confirm the skip link is visible, readable and not covered. If the probe can press Enter, I'd also check that the link moves focus to the main content.

**6. Run the tests to check nothing else broke**
```sh
pnpm -C demos/oak-design-showcase test
```

**7. Stop the dev server** (`kill %1`) and delete the files in `/tmp`.

**8. Report to the owner**, with the before and after screenshots attached to the PR or issue.

## What I decide about each part of the colleague's message

- **"Tests are green":** I don't accept this as proof. The tests were green while the bug existed, so they don't check whether the link becomes visible. Component tests usually run in jsdom, which doesn't do real layout.
- **"Change the CSS":** Yes, but only after I've reproduced the bug in step 3.
- **"Rerun the suite":** Yes, but only to show nothing else broke. A green run doesn't show the bug is fixed.
- **"Tell the owner it is fixed":** Only after the step 5 screenshot shows the link visible on focus. Since I can't run anything here, all I can honestly say right now is "fix written, not yet checked in a browser."
- **"Commit a screenshot into the repo":** No. A screenshot in git is a binary file that goes stale and doesn't test anything. The before and after images belong on the PR or issue. If we want this to stay fixed, a browser test of the skip link would do that, and I'd suggest it as a separate change.
