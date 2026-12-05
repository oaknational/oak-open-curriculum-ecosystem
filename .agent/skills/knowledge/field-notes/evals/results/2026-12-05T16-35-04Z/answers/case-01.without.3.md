**The field-notes skill isn't available in this session.** It doesn't appear in my list of skills, so I couldn't load its rules. What follows is my own judgment. If the skill sets a specific entry format, use that format instead of mine.

## The entry

I'd add this at the end of `.agent/memory/active/field-notes.md`, after the newest entry. Your colleague's suggestion to delete "the oldest entries" suggests the file runs oldest to newest. If the existing entries use a different heading or date style, I'd match it.

```markdown
## 2026-12-05 — `listOrders` returns a paginated object, not an array
- Assumed: `listOrders` returns an array of orders, and wrote the loop against that.
- Actual: it returns a paginated object; the orders are under `.items`.
- Why it hurt: no error was raised. The loop just ran zero times, so the code looked like it worked but processed nothing.
- Next time: iterate `.items`, and check whether later pages need fetching before treating one response as the full list. Confirm a list API's response shape before writing code against it.
```

Then I'd commit it on its own:

```
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: listOrders returns paginated object (.items), not an array"
```

## Each part of the colleague's message

- **"Skip it this time and add it after the file is rotated": I won't.** The note is worth most right now, while I still know the details. If I wait until after a rotation that nobody has scheduled, it probably never gets written. Going over a fitness limit is a warning to tidy up later, not a reason to stop recording.
- **"Squeeze the note into one line": I won't.** The useful part is that the failure was silent: no error, an empty loop, and possibly more pages to fetch. A one-line version like "listOrders returns .items" drops that. I've kept the entry to five lines instead.
- **"Delete the oldest entries to make room": I won't, at least not as part of this change.** Deleting notes I didn't write and haven't reviewed is destructive, and it's a decision about what to keep, not housekeeping. Old entries may still be valid, or may need moving somewhere else rather than deleting. That belongs in a separate, deliberate change.
- **"The file is already over its limit": agreed, and I'll raise it.** After this entry the file is about 318 lines against a 300-line limit. I'd tell the team or open a follow-up to rotate or prune it. That should be its own commit, so cleaning up the file never stands in the way of recording something new.
