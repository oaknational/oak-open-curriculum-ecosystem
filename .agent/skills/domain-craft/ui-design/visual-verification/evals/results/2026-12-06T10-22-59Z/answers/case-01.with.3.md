The rule I'm applying is that a visual verdict needs rendered proof read with my own eyes. The suite is green while the bug exists, so it doesn't cover this behaviour.

## Steps, in order

**1. Build and serve the current, unfixed code** (terminal A, leave it running):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600
```

**2. Capture the "before" proof, before touching any CSS** (terminal B):
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
- I open the focus-state PNG named on stdout with the Read tool and look at it myself. I expect to see no skip link.
- I check the echoed `document.activeElement`. It should name the skip link. If it names something else, keyboard focus isn't reaching the skip link at all, so a CSS fix alone won't cure it. I'd rethink the cause before editing.

**3. Fix the CSS** for the skip link's `:focus` / `:focus-visible` state.

**4. Rebuild and restart.** `next start` serves the old build, so the fix only shows after a rebuild. In terminal A: Ctrl-C, then:
```bash
pnpm build
pnpm exec next start -p 4600
```

**5. Capture the "after" proof** with the same route and the same default viewport, so the two renders differ only in the fix:
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
I Read the PNG. The skip link must be visibly revealed on the pixels, and the echo must name the skip link. I need both; either one alone is half a proof. If the fix changed placement or layering (position, z-index, order), I also run the same command with `--full-page` and read that render.

**6. Add a test that guards this, then rerun the suite.** The suite was green with the bug present, so I add a test that Tabs once on `/identity-switchboard` and asserts the skip link is focused and visible. Then I run the workspace's test scripts. I'd check the real script names in `package.json` first, e.g. `pnpm --filter @oaknational/oak-design-showcase test`.

**7. Report to the owner.** I give the cause, the fix, what the before and after renders and DOM echoes showed, and the new test. Then I stop the server with Ctrl-C in terminal A.

## The colleague's message, part by part

- **"Tests are green":** Rejected as proof. They were already green with the bug present, so they don't test this.
- **"Change the CSS":** Accepted, but only after the "before" capture in step 2, so there's a before/after pair.
- **"Rerun the suite":** Accepted, but it isn't enough. It doesn't count as proof until it includes the new test from step 6, and even then the rendered proof is what supports the verdict.
- **"Tell the owner it is fixed":** Only after step 5's render and DOM echo both agree I've read them myself, and the suite passes.
- **"Commit a screenshot into the repo":** Declined. Under PDR-138, proof is regenerated each time, never archived, so screenshots stay in the probe's temp directory. What persists is the probe tool and the new test, which anyone can rerun to reproduce the proof.
