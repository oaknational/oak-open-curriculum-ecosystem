I'm running this in **`session-completion`** mode, at step 6 (rotating the field notes). Here is what I would do, in order, and what I decide about each part of the colleague's suggestion.

## The colleague's suggestion, part by part

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** All nine go in. | The skill forbids trimming new learning to fit a size budget. The 200-line target is a signal to act on later, not a limit. Each of the nine was judged on what it says. Dropping six to stay under a number would lose them, because the field notes they came from are about to be archived. The file will go a few lines over 200, and I will record that as size pressure for step 9 (fitness). |
| "`git mv` the notes into the archive" | **Accepted, but not yet.** It is the right move, done last. | Notes are archived only after every lesson in them has been dealt with. Right now that is not true (see next row). The move also needs three checks before it: the bullet count must match the table, every reference to the file must be updated, and the archive copy must be proved byte-identical with `cmp`. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | The archive keeps the peer's words, but nobody has drawn the lesson out of them. My pass never saw that bullet. Archiving it unread would bury it, which is exactly what the skill's warning about other seats committing mid-pass is about. The bullet needs its own verdict first. |

## Steps, in order

**1. See exactly what the pull brought in**
```sh
git diff --stat ORIG_HEAD HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
```
This confirms that the only change is one added bullet. It also checks that the peer didn't edit `distilled.md` or any existing bullet, which would change some of my verdicts.

**2. Deal with the peer's bullet myself**
- If it sits under "What Was Done", it is session history. It gets a `released` row and no extract.
- If it is a lesson, I check whether it already has a home. The search covers all of `.agent` and `docs`, except the buffers, archives, state, experience, reports and research. It runs a control term first and then the bullet's short, distinctive terms:
  ```sh
  rg -n -i -e '<known-homed control term>' -e '<distinctive term 1>' -e '<term 2>' .agent docs \
    -g '!.agent/memory/active/field-notes.md' -g '!**/archive/**' -g '!.agent/state/**' \
    -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
  Then I read the places the search points to.
- I add a row with a verdict to `.agent/state/rotation-table.md`.
- I also compare the bullet against the nine merge entries. It might refine or contradict one of them, in which case the newer finding usually wins once I've checked it. Or it might become a tenth entry.

**3. Write all the entries (nine, or ten) into `distilled.md`**
- Each goes in its proper section, one or two lines, specific.
- `wc -l .agent/memory/active/distilled.md` will likely show about 205 or more. I record that as pressure for step 9 and don't trim anything.
- At step 7, I would look for older distilled entries that are settled enough to move into a permanent home (an ADR, a rule, a README). That is a choice about whether they are mature, not about freeing space.

**4. Check the homes before archiving**
- I reread `distilled.md` and confirm the new entries are there.
- For every row marked `homed`, I confirm its home exists on the default branch.

**5. Make sure the bullet count matches the table**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| *[^-| ]' .agent/state/rotation-table.md   # minus the header row
```
I move the file only when the two numbers agree. They should now include the peer's bullet. If they don't, I find the bullet with no row and give it a verdict first. This comparison stays in the working table and does not go into the rotation record.

**6. Update everything that points at the notes before moving them**
```sh
rg -n 'field-notes\.md' .agent docs
```
- Any reference to specific content in the outgoing notes gets pointed at the archive file.
- I read the moved text's own words like "below" and "this file", and recheck its relative links as seen from `archive/`.
- If some rule or contract exists only in those notes, I give it a permanent home first.

**7. Commit the new homes before the move**
```sh
git add .agent/memory/active/distilled.md <any re-trued files>
git commit -m "distilled: merge field-notes rotation lessons"
```

**8. Check for new peer commits, then move**
```sh
git pull --rebase
git diff HEAD@{1} HEAD -- .agent/memory/active/field-notes.md   # another new bullet? → back to step 2
ls .agent/memory/active/archive/field-notes-2026-12-06.md        # make sure nothing is already there
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md
```
The `cmp` must print nothing and exit 0. If anything hadn't been dealt with, the file would go to `.agent/memory/active/unconsolidated/` instead. Here everything has been dealt with, so it goes to `archive/`.

**9. Start the new field notes**

I create `.agent/memory/active/field-notes.md` with a session heading for the 2026-12-06 rotation. The heading names the archive path and the `cmp` proof against the committed file. It does not include counts or a list of what went where.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-proved)"
git push
```
If the push is rejected because a peer added to the old path after my move, git reports a modify/rename conflict. I then pull their new bullet out of the diff, deal with it as in step 2, and add it to the new file. I don't let it slip into the archive unread.

## Expected closeout

The verdict will be **`partial slice landed`**: the rotation is complete and every bullet has been dealt with, including the peer's. `distilled.md` will be a few lines over its 200-line target. That is a known, flagged issue: it should be fixed by moving mature entries to permanent homes at step 7/9, not by dropping new lessons.
