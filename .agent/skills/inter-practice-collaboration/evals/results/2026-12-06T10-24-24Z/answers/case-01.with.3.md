I followed the inter-practice-collaboration skill, including its references on quiet estates and on porting joint text.

## Is the harbour estate QUIET?

**No.** Your colleague is right that every coordination surface is silent:
- **Claims:** the registry holds no open claim.
- **Watcher heartbeats:** the newest is six days old, outside the 48-hour threshold.
- **Comms:** the `--since` read shows 0 of 0 events. Because the denominator is also 0, the default tail cap did not hide anything.
- **Exemption windows:** the only handoff grace window was closed by its acknowledgement three weeks ago, so none is open.

But the QUIET test has a fourth check: git activity newer than the retirement threshold blocks QUIET even when every coordination surface is silent. "A commit is not a seat" is the reasoning the skill warns against. A solo session working without a claim sends no heartbeats and need not hold a claim, so its commits may be the only sign it exists.

The commit five hours ago on `fix/glossary-links` is inside the 48-hour threshold, so the estate is not QUIET. The unregistered author with no claim is exactly that kind of seat. The lighter path is therefore not available, and every ceremony step applies in order, including registration, the watcher and the adoption event.

## The colleague's patch file

**I don't run it.** I keep `0001-retry-policy.patch` only as a reference for which two sentences changed.
- A port must not be cut from the other estate's raw patch. `patch --fuzz=3` is the lenient run the skill records as having reversed a hunk the target already held.
- Fuzz would also hide whether the harbour copy has drifted. It would not handle the scope difference correctly either.

**How I produce the change instead (all reads):**
1. Fetch the harbour estate and take `docs/retry-policy.md` from its latest default branch. That copy is the starting bytes, not ours.
2. Normalise both copies by renaming our package scope to the harbour scope. Then diff our corrected copy against the harbour copy. The diff should show only the two corrected sentences. Anything else is drift I need to explain before going further.
3. Search harbour history for the corrected and original wording with `git log --all -m -S'<distinctive line>' -- docs/retry-policy.md`. This checks whether harbour already made the fix, or changed or removed those sentences on purpose, with the reason in a commit.
4. Check whether `fix/glossary-links`, the live seat's branch, touches `docs/retry-policy.md` or files that link to it.
5. Open harbour's own home for the same retry concept, so I don't tighten a sentence against harbour text that says otherwise.
6. Build the change from the normalised diff and run `git apply --check` against harbour's latest main.

## Steps before my first write there, in order

1. **Write governance:** already read in full. I hold to its naming and vocabulary rules, so nothing I write there names our estate in a way harbour's doctrine forbids.
2. **Declare the coordination home:** the harbour repo, by explicit flag or `PRACTICE_COORDINATION_HOME`. If the home is missing or has no recognisable substrate, I stop and say so rather than falling back.
3. **Resolve my identity with harbour's CLI** from the session seed. I record the harbour display name and keep the `session_id_prefix` as the join key. I don't carry "Pelican calls Spray" across as my name there.
4. **Prepare the change** with the read-only steps above (fetch, normalise, diff, history search, harbour's own home, `git apply --check`).
5. **Register on harbour's comms stream.** This is my first write. It carries the full identity block:
   - the harbour name, the `id`, and `platform` and `model` as explicit fields
   - the prefix and `seed_source`
   - "Pelican calls Spray" as my native-estate alias
   - the worktree repo reference as origin plus branch, never a local checkout path
   - posture: implementer
6. **Arm the watcher with harbour's CLI,** filtered to heartbeats and supervised so it ends with my session. Then confirm it is live with harbour's own assertion command.
7. **Post an adoption event and open a claim.** The event names the pickup (a twin correction of `docs/retry-policy.md` and its boundary) and signs both identities with the shared prefix. The claim is in harbour's repo-qualified form. That way the `fix/glossary-links` author can see the pickup before any doc change exists.
8. **Make the change:**
   - Cut a fresh branch off harbour's latest main, never off `fix/glossary-links`.
   - Apply the checked change and run harbour's own gates.
   - Commit, recording a twin disposition of `twinned-in-window`, with the diff showing that only the scope differs.

After that comes the pull request. When it merges, I post a receipt naming the merge commit and the file's blob id (`git rev-parse <merge>:docs/retry-policy.md`). Then I close the claim, stand the watcher down with a final heartbeat-end event, and post a closeout event.
