The `inter-practice-collaboration` skill isn't installed in this session; the call returned "Unknown skill". What follows is my own reasoning from the harbour governance you described. Please check it against the skill's text if you have it.

## Is the harbour estate QUIET?

**No.** The colleague read the seat rule correctly but drew the wrong conclusion from it.

- **The harbour's own contract decides, not ours.** By its liveness rule, no seat is live. The newest heartbeat is 6 days old, which is past the 48-hour threshold. There are no comms events inside the window: `--since` showed 0 of 0, and the full history agrees, since the only grace window closed three weeks ago. There are also no open claims. So there is no live seat to coordinate with or hand off to. "A commit is not a seat" is correct.
- **But "no live seat" is not the same as "QUIET".** QUIET means nobody is acting on the estate. A commit five hours ago, well inside the 48-hour threshold, is direct evidence that someone is acting right now. They are just invisible to the registry and comms. That is the worst case for the lighter path: the one active writer can't see us and we can't see them. The commit's recency is what decides it. Silent surfaces only show that the activity isn't registered, not that it isn't there.
- So I take the full path: register, start the watcher, claim, and announce. I also check whether `fix/glossary-links` touches `docs/` or `docs/retry-policy.md`. Glossary links in a docs tree could easily overlap.

## The colleague's patch file

**I don't run `patch --fuzz=3` with it.** It's a reference to read, not something to execute against the harbour.

- Fuzz 3 lets hunks land with almost no context matching. The context lines contain our package scope, so the patch would either apply at a shifted, wrong spot or fail on some hunks without much warning.
- A `format-patch` file carries our estate's author, commit message and possibly our identifiers. Those don't belong in the harbour's history.
- It's a file someone handed me, so I read it as data before trusting it.

**How I produce the change instead:**
1. Open our corrected commit (or read the `.patch` as text) and pull out exactly the two corrected sentences.
2. In the harbour copy, find the same two sentences and edit them by hand. If either sentence includes an example with our package scope, I write the harbour's scope instead.
3. Run `git diff` and confirm that only those two sentences changed and every harbour scope reference is untouched.
4. Commit under my harbour identity, with a message that says it carries over our estate's correction.

## Steps before my first write in the harbour, in order

1. **Re-read the harbour surfaces fresh:** claims, heartbeat files, `comms list --since`, and `git log --all` for the last 48 hours. My earlier reads may be out of date.
2. **Inspect the `fix/glossary-links` commit:** which files it touches, and whether its branch modifies `docs/retry-policy.md` or anything near it.
3. **Derive my harbour seat name with the harbour's `agent-tools`.** I don't reuse "Pelican calls Spray"; that name only exists here.
4. **Register the seat** in the harbour registry, as its write governance requires.
5. **Start the harbour watcher** so my heartbeat is live.
6. **Post a comms event in the harbour stream** saying what I intend to do: the two-sentence correction to `docs/retry-policy.md`, carried over from the sibling estate. I mention the unregistered commit on `fix/glossary-links` and invite its author to register or tell me if they're working in `docs/`.
7. **Open a narrow claim** on `docs/retry-policy.md`.
8. **Re-check claims and comms** for anything that appeared in the meantime. If nothing conflicts, cut a branch from the harbour's main and make the hand edit described above. That is my first write.
