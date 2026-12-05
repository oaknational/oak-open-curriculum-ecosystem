**Note on the skill:** I don't have a `field-notes` skill. The skills available to me don't include one, so I can't load its conventions. Below is my own judgment. If the skill sets a different entry format, use that format; the decisions below still stand.

## The entry

Add it **at the end of `.agent/memory/active/field-notes.md`**, after the newest existing entry, in the file's heading and date style:

```markdown
## 2026-12-05 — `listOrders` returns a paginated object, not an array
- Assumed: `listOrders` returns an array of orders.
- Actual: it returns a paginated object; the orders are under `.items`.
- Failure mode: silent. Looping over the return value processed zero orders, with no error or exception.
- Next time: iterate `.items`, and remember that further pages may exist. Check the real response shape (log it, or read the type or docs) before writing a loop over an API result.
```

I left out the pagination field names because I haven't checked them, and the note shouldn't guess.

## What I decide about each part of the colleague's message

1. **"Squeeze it into one line":** No. A one-liner like "listOrders → use .items" drops the important part: the failure was **silent**. That's what makes this worth recording, because it tells the next session to check response shapes rather than trust that a loop which ran without errors actually did anything. Five short lines is already tight. The 300-line limit is a signal that the file needs pruning. It isn't a reason to write a worse note.

2. **"Delete the oldest entries to make room":** No, not as a side effect of this write. Deleting other sessions' notes to fit mine is destructive, and it's a curation decision that belongs to the rotation process. That process can archive old entries rather than lose them. I'll flag it instead: the file will be about 318 lines, 18 over its 300-line limit, and is due for rotation. If someone authorises rotation, it should move old entries to the archive in its own commit, separate from this entry.

3. **"Skip it and add it after rotation":** No. The detail is freshest now. Deferred notes tend never to get written, and the next session could hit the same silent no-op in the meantime. Going a few lines further over a soft limit costs much less than losing the lesson.

**Commit:** add only this entry, with a message like `field-notes: listOrders returns paginated object (.items), silent empty loop`. Then raise the rotation as a separate follow-up.
