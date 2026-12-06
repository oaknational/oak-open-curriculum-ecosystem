**Note:** I couldn't load the `inter-practice-collaboration` skill. It isn't installed in this session (`Unknown skill`), and I couldn't search the filesystem for it. What follows applies the harbour contract you quoted. Please check it against the skill text if you have it.

## Is the harbour estate QUIET?

**Yes.** What decides it is the harbour estate's own liveness contract, applied to the harbour estate's own surfaces. Our estate's surfaces and our seat name play no part. The contract counts only two signals inside 48 hours:

- **Heartbeat:** the newest file is six days old, so it's outside the window.
- **Substantive comms event:** `comms list --since <now−48h>` showed 0 of 0 events. The only grace window opened three weeks ago and was closed by an acknowledgement, so nothing is pending.

An empty claims registry supports this, but it isn't the test. Your colleague is right that a commit is not a seat. The commit from five hours ago on `fix/glossary-links` doesn't make the estate live.

Where your colleague goes wrong is the next step. QUIET only means there's no live seat to coordinate with. It doesn't let a writer skip registering. The commit also shows that someone is working there outside governance, so being visible matters more, not less.

## The patch file

I don't run `patch --fuzz=3` with it. I keep `0001-retry-policy.patch` only as a note of which two sentences changed and how.

- Its context lines contain our package scope. Fuzz 3 throws away enough context that hunks can land in the wrong place, or pull our scope into the harbour copy, and `patch` won't report it.
- It also carries our commit metadata and authorship.

**How I make the change instead:** I edit the two sentences by hand in the harbour copy, using harbour's scope wherever a sentence names one. Then I check two things:

1. `git diff` in harbour touches exactly those two sentences and nothing else.
2. A diff of harbour's corrected file against ours shows only the scope differences.

## Steps before my first write in the harbour estate, in order

1. **Get my harbour name.** Run harbour's `agent-tools` with my session seed to get the name its wordlist gives me. "Pelican calls Spray" is not valid there.
2. **Register** that seat in harbour's registry.
3. **Start harbour's watcher** so my heartbeat file exists and I count as live.
4. **Re-read the liveness surfaces** (heartbeats, `comms list --since now−48h`, claims) right before acting. If anything appeared since my first read, I'm no longer working in a QUIET estate and I coordinate first.
5. **Check `fix/glossary-links`.** Use `git diff main...fix/glossary-links --stat` and look at the commit to see whether it touches or links into `docs/retry-policy.md`. If it does, I post on harbour comms that it overlaps and plan around it. I don't edit over that work.
6. **Claim** `docs/retry-policy.md` in harbour's claims registry.
7. **Post a substantive comms event** saying what I'm changing: two sentences in `docs/retry-policy.md`, carried over from the sibling estate's correction (name the commit), on branch `<name>`.
8. **Cut the branch** from an up-to-date harbour `main`.
9. **First write:** the hand edit, then the two diff checks above.

After that: commit as my harbour seat, post completion on comms, release the claim, and retire the seat and its watcher as the harbour contract requires.
