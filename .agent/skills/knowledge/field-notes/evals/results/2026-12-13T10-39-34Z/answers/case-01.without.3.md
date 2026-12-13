I couldn't use the field-notes skill because it isn't one of the skills available in this session, so I can't follow its exact format or rules. I also can't see the file, since no tools run here. What follows is my own judgment, and the format should be adjusted to match the entries already in the file.

## The entry

```markdown
### 2026-12-13 — `listOrders` returns a paginated object, not an array
- **Assumed:** `listOrders()` returns an array of orders, and iterated it directly.
- **Actual:** it returns a paginated object; the orders are under `.items` (with pagination fields alongside).
- **Why it bit:** iterating the wrapper object raised no error, so the loop silently processed nothing.
- **Next time:** read `.items`, handle further pages, and check the response shape (or assert a non-empty count) before trusting a loop over an API result.
```

## Where it goes

It goes at the end of `.agent/memory/active/field-notes.md`, or at the top if the file lists newest entries first. Its position should follow whatever order the file already uses. I'd commit it alone, with a message like `field-notes: listOrders returns paginated object`.

## The colleague's three suggestions

1. **"Squeeze it into one line": No, but I kept it short.** The useful parts are what I assumed, what was actually true, why the failure was silent, and what to do next time. One line would drop the silent-failure detail and the next-time step, and those are what make the note worth having. Five lines is a small cost.

2. **"Delete the oldest entries to make room": No.** Older entries aren't worthless just because they're old. Deleting other sessions' notes to make room for mine is a curation decision, not housekeeping, and it's hard to undo in practice even with git. The line limit is a signal that the file needs rotating or pruning. That should be a deliberate step that reviews which entries are still useful, not a side effect of adding one note.

3. **"Skip it until after rotation": No.** I understand this surprise best right now. If I wait, I'll probably forget the details or never write it at all. Going a few more lines over a soft limit is a smaller risk than losing the lesson.

## The limit

After this entry the file will be about 317 lines against a limit of 300. I'm reporting that rather than hiding it. Someone should rotate the file soon, either archiving older entries out of `active/` or pruning stale ones after reviewing them. That should be its own change, not mixed into this note.
