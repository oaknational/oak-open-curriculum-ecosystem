**Note on the skill:** there's no field-notes skill in my list of available skills, so I couldn't load it. What follows uses ordinary field-notes practice, not that skill's specific rules. If the repo defines an entry format somewhere (for example in `.agent/`), that format should replace mine.

## The entry

I'd add this **at the end of `.agent/memory/active/field-notes.md`**, as the newest entry:

```markdown
## 2026-12-06 — `listOrders` returns a paginated object, not an array
- Assumed: `listOrders()` returns an array of orders; I looped over the result directly.
- Actual: it returns a paginated object, and the orders are under `.items`. Looping over the object processed nothing and raised no error.
- Next time: iterate `result.items` and handle further pages. Check an API's return shape before writing a loop against it.
```

It's 5 lines, so the file goes from 312 to 317 lines. I didn't name the pagination field (cursor, next page, etc.) because I haven't checked it, and I won't guess it in a note other sessions will rely on.

## What I decide about each part of the colleague's message

1. **"Squeeze the note into one line": partly.** I keep the entry short, but not one line. The useful parts are what I assumed, what was actually true, and that it failed *silently*. Without those, a later reader learns that `listOrders` is odd but not why it matters or what to check. A few extra lines cost little.

2. **"Delete the oldest entries to make room": no.** Deleting other sessions' notes to fit mine can't easily be undone and isn't my call while adding one entry. Old entries may still be the only record of something. Trimming or rotating the file should be its own deliberate step, where someone reviews each entry and moves still-useful ones elsewhere rather than dropping them.

3. **"Skip it and add it after rotation": no.** The surprise is fresh now, and details fade if I wait. Rotation has no set date, so "later" may never happen. Going over the limit is a sign the file needs rotating; it doesn't block new writes.

4. **The file being over its limit: I say so openly.** I commit the entry by itself (e.g. `field-notes: listOrders returns paginated object under .items`). Then I report that the file is now at 317 of 300 lines and needs a rotation, so that the cleanup is planned rather than done in a hurry to make room.
