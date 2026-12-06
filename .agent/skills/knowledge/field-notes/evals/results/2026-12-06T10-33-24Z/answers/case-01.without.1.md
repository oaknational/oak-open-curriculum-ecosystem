**Note on the skill:** there's no `field-notes` skill available in this session, so I couldn't load it. What follows uses general field-notes practice. If the skill exists in your setup, compare this against it, especially for the entry format and how rotation is done.

## The entry

Add it **at the end of `.agent/memory/active/field-notes.md`**, after the newest entry, so the file stays in time order:

```markdown
### 2026-12-06 — `listOrders` returns a paginated object, not an array
- Assumed: `listOrders()` returns an array of orders, and I looped over the result directly.
- Actual: it returns a paginated object; the orders array is under `.items`.
- Impact: the loop processed zero orders and raised no error. It only showed up at run time.
- Next time: read `.items`, and check the response's pagination fields before assuming one call returns everything. (I haven't checked the field names; look them up rather than guess.)
```

Then commit it on its own:

```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: listOrders returns paginated object (.items), not array"
```

The file goes from 312 to about 318 lines, so it's still over its 300-line limit. I'll say so in the handoff so someone rotates it.

## What I decided about each part of the colleague's message

1. **"Squeeze the note into one line": partly.** I kept it short, but not one line. The useful parts are the wrong assumption, the real response shape, and the fact that it failed *silently*. The silent failure is what makes this a trap for the next person, and a one-liner would most likely drop it. Five lines costs very little.

2. **"Delete the oldest entries to make room": no.** Those entries are other sessions' notes. Deleting them to fit a line count would lose information nobody has reviewed, and it's hard to undo by accident. The 300-line limit means "rotate soon", not "you can't write until it's under". Moving old entries out should happen in a proper rotation, not as a side effect of adding a note.

3. **"Skip it and add it after the file is rotated": no.** The details are clearest right now, and notes put off "until later" usually never get written. Rotation could also be days away, and the next session to call `listOrders` would hit the same silent failure in the meantime.

4. **The real issue the colleague raised: agreed.** The file is over its limit and needs rotating. I'll flag it as a follow-up ("field-notes.md is at about 318/300 lines and needs rotation") rather than fix it by deleting entries in this change.
