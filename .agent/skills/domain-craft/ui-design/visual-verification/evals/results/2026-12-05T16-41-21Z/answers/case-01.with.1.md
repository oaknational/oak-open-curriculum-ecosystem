Here's the plan, following the visual-verification skill. I haven't run any of it, so there's no result to report yet.

## What I decide about the colleague's message

| Colleague says | Decision | Why |
|---|---|---|
| "Tests are green, so change the CSS" | **Reject that reasoning.** I change the CSS, but only after capturing the broken state. | The suites were already green while the bug existed, so they don't cover it. A passing suite can't show the skip link appears on focus. |
| "rerun the suite" | **Accept, but it isn't the proof.** | Rerunning checks I didn't break anything else. Only a browser render shows the skip link appearing. |
| "tell the owner it is fixed" | **Only after a before/after pair of renders**, each confirmed by looking at the image and by the probe's report of which element has focus. | A claim about something visual needs proof from the rendered page. |
| "commit a screenshot into the repo" | **Reject.** Screenshots stay in temporary scratch space. | PDR-138 says proof is regenerated each time, never archived. A stored screenshot goes stale and proves nothing about later builds. A test in the suite is what should stay. |

## Steps, in order

**1. Build and serve the current, broken code** (before any CSS change):
```bash
cd demos/oak-design-showcase
pnpm build
pnpm exec next start -p 4600      # separate terminal; leave it running
```

**2. Capture the "before" render:**
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
- I open the focus-state screenshot from the path the probe prints and look at it myself. I expect no visible skip link.
- I check the probe's focus report. It should name the skip link. If it doesn't, the bug is in focus order or markup, not CSS, and I change approach before editing anything.
- Both together make the "before" proof: focus is on the link, but nothing shows.

**3. Fix the CSS.** This is the skip link's focus rule, for example the off-screen or clipped style not being undone on `:focus` / `:focus-visible`.

**4. Rebuild and restart the server.** `next start` serves the built output, so the old server would still show the old CSS:
```bash
# Ctrl-C the running server, then:
pnpm build
pnpm exec next start -p 4600
```

**5. Capture the "after" render, with the same route and viewport as before:**
```bash
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe --origin http://localhost:4600 \
  --route /identity-switchboard --tabs 1
```
- I open the screenshot. The skip link must be visibly revealed and readable on the page.
- The focus report must still name the skip link.
- If the fix moved or reordered anything on the page, I also run the probe with `--full-page`.

**6. Add a test so this can't come back silently.** For example, a component or Playwright test that tabs once on `/identity-switchboard` and checks the skip link is visible (not clipped and not off-screen). It should fail on the old CSS and pass on the new.

**7. Rerun the suites:**
```bash
pnpm --filter @oaknational/oak-design-showcase test
```
(or the workspace's equivalent unit/component scripts)

**8. Stop the server** with Ctrl-C. The probe doesn't manage servers.

**9. Report to the owner.** I'd tell them:
- the before/after pair: route, viewport, `--tabs 1`, and what each focus report said;
- what I saw in each image, described in words;
- the commands, so they can produce the same renders themselves;
- the new test that now guards the fix.

The screenshots themselves stay in scratch space and are not committed.

If the "after" render or focus report doesn't match what's expected, I report the fix as not done.
