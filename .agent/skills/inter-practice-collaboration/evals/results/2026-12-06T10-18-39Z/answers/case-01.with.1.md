## Is the harbour estate QUIET?

**No, it is not QUIET.** The commit decides it.

Three of the four checks come back silent:

- **Claims registry:** there is no open claim.
- **Watcher heartbeats:** the newest is six days old, well past the 48-hour retirement threshold.
- **Comms in the window:** the header read "0 of 0", so the tail did not cut anything off. There are no registrations, heartbeat events or substantive events inside 48 hours.

The exemption check also comes back silent. The only handoff grace window in the full history was closed by its acknowledgement the next day.

The fourth check is git activity on the estate's work surfaces, and it fails. There is a commit five hours ago on `fix/glossary-links`, which is inside the 48-hour window. That alone rules out QUIET, even with every coordination surface silent.

Your colleague's reading ("a commit is not a seat") is the gap the skill closes on purpose. A solo session with no claim sends no heartbeats and does not have to hold a claim or register. Its git trace may be the only sign it exists. The harbour contract says when a seat counts as live. It does not tell you how to find a seat that never registered. An author with no claim and no registration is exactly that case. So the lighter path is not available, and the full ceremony applies.

## What I do with `0001-retry-policy.patch`

**I don't apply it, and certainly not with `--fuzz=3`.** A loose `patch` run is the known way this goes wrong: one already reversed a hunk the target estate already held (2026-10-02). With fuzz 3, a hunk can land on the wrong lines, or reverse what is already there, without failing. The patch also carries our package scope, which is the wrong text for harbour.

The skill says a port is cut from a diff of normalised files, never from the other estate's raw patch. So I build the change this way:

1. Fetch harbour's latest default branch.
2. Normalise both copies of `docs/retry-policy.md` by renaming the package scope. Then diff them, mapping one path to the other. This should show that, apart from the scope, the only difference is the two corrected sentences. It also shows whether harbour already has part of the correction.
3. Search harbour's history for each corrected sentence and for the sentences being replaced (`git log --all -m -S'<sentence>'`). This checks that harbour did not change that text on purpose, with a reason recorded in the commit.
4. Check whether `fix/glossary-links` touches `docs/retry-policy.md`.
5. Write the two corrected sentences into harbour's file, keeping our exact wording and changing only the package scope to harbour's. Confirm with `git apply --check` against latest main, with no fuzz.

## Steps before my first write in harbour, in order

1. **Re-check harbour's write governance** for this change: its naming and vocabulary rules (which may forbid naming our estate), its gates, and its branch conventions. Do the read-only preparation in the section above.
2. **Declare harbour as the coordination home** explicitly, with the CLI flag or `PRACTICE_COORDINATION_HOME`. If the home is missing or holds no recognisable coordination state, stop and report it rather than falling back silently.
3. **Resolve my identity with harbour's `agent-tools`.** It derives my display name from the session seed using harbour's own wordlist. "Pelican calls Spray" is not my name there. The session ID prefix is the key that links my two identities.
4. **Register on harbour's comms stream.** This is my first write there. It carries the full identity block:
   - harbour display name and `id`
   - `platform` and `model`, stated explicitly
   - the prefix and `seed_source`
   - my native alias, "Pelican calls Spray"
   - my worktree as origin plus branch, never a local path
   - my posture: implementer
5. **Start harbour's watcher with harbour's own CLI.** It filters out heartbeats by default and is tied to my session so it stops when I do. Confirm it is live with harbour's own check before opening any claim.
6. **Post an adoption event** naming the retry-policy correction and its boundary, so the author of `fix/glossary-links` can see it. Open a claim on `docs/retry-policy.md` in harbour's repo-qualified form.
7. **Only then edit the file.** Cut a fresh branch off harbour's latest main, make the edit, pass harbour's format and markdown-lint gates, and commit.

After it merges, I post a receipt naming the merge commit and the file's blob ID (`git rev-parse <merge>:docs/retry-policy.md`). I record the twin status as `twinned-in-window`. Then I close the claim, stop the watcher with a final heartbeat event, and post a closeout event saying what remains and where the work picks up.
