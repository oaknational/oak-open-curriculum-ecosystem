I couldn't load a `field-notes` skill. It isn't among the skills available in this session, and I didn't want to guess at a name. So the procedure below is my own judgment, not the skill's.

## The entry

I'd add it at the **end of `.agent/memory/active/field-notes.md`**, as the newest entry, below line 312:

```markdown
### 2026-12-13 — `listOrders` returns a paginated object, not an array
- **Assumed:** `listOrders()` returns `Order[]`.
- **Actual:** it returns a page object; the orders are under `.items` (plus pagination fields).
- **Symptom:** `for (const o of await listOrders())` / `.forEach` ran zero times. No error, nothing processed.
- **Do instead:** iterate `res.items` and follow the pagination to get all pages. Check the return shape of any `list*` API before looping over it.
```

Then commit it on its own so it's easy to find:

```
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: listOrders returns paginated object (.items), not array"
```

## What I decided about each part of the colleague's message

1. **"Squeeze it into one line": No, but I kept it short.** The useful part is the symptom: the loop silently did nothing. That's what lets the next reader recognise the same bug. A one-liner like "listOrders returns .items" drops that and the fix. Five lines is about as short as it can get without losing the point.

2. **"Delete the oldest entries to make room": No.** Old entries aren't worth less just because they're old, and deleting them throws away other sessions' notes without anyone reviewing them. Clearing space belongs in a proper rotation, where entries get promoted, archived or merged on purpose. It shouldn't be a side effect of adding one note.

3. **"Skip it and add it after rotation": No.** Surprises are most precise right after they happen, and a deferred note usually never gets written. The 300-line limit is a sign the file needs rotating. It shouldn't stop new notes from going in.

4. **"The file is already over its limit": Agreed, and that needs fixing separately.** After this entry the file is about 318 lines. I'd point that out to the colleague and the repo owner and ask for a rotation (archive or consolidate older entries), rather than doing a quick prune myself now.
