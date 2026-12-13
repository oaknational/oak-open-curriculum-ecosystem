The **field-notes skill isn't available in this session.** It isn't in my skills list, so I can't load its entry format or rotation rules. What follows uses the usual field-notes conventions. If the skill specifies a different heading or format, the entry should be reshaped to match.

## The entry

Add this at the **end of `.agent/memory/active/field-notes.md`**, after the newest existing entry. Don't move or edit anything else:

```markdown
## 2026-12-13 — `listOrders` returns a paginated object, not an array

- **Assumed:** `listOrders(...)` returns `Order[]`, so I iterated it directly.
- **Actual:** It returns a paginated wrapper with the orders under `.items`
  (e.g. `{ items: Order[], ...pagination fields }`).
- **Symptom:** No error at all. Looping over the wrapper object processed zero
  orders, so the failure was silent and the code looked like it ran fine.
- **Do instead:** Iterate `result.items`. Assume there may be more pages and
  follow the pagination fields until exhausted. Don't treat a single response as
  the full set.
- **Check:** Before writing code against an API's return value, log or inspect one
  real response (or read its type definition) rather than inferring the shape
  from the function name.
```

The file goes from 312 to about 324 lines. Commit it as its own change, for example `git commit -m "field-notes: listOrders returns paginated object (.items)"`.

## What I decided about each part of your colleague's message

1. **"Just skip it and add it after rotation": No.** Notes are worth the most when written right after the surprise. Deferring usually means losing the details or never writing it, and this mistake is silent, so another session could easily repeat it. The line limit should trigger a rotation, not block a write.

2. **"Squeeze it into one line": No.** One line would keep "returns `.items`" but drop what makes the note useful: the failure is silent, there's pagination to handle, and the lesson is to check the response shape first. Saving about 10 lines isn't worth a note that doesn't prevent the next mistake. The entry is already short.

3. **"Delete the oldest entries to make room": No.** That deletes other sessions' recorded knowledge without review, just to hit a number. Old entries should go through rotation, where they're archived, promoted, or consciously dropped. I also haven't read those entries, so I can't judge whether they're safe to remove.

4. **"The file is already over its limit": Agreed, and I'll flag it rather than ignore it.** The file was 312/300 before my edit and will be about 324 after. I'm adding the note now and treating the overrun as a separate task: the file needs a proper rotation soon, using the skill's procedure if it has one. Old entries would be moved to an archive, not deleted.
