I'm writing the full entry now. A file over its limit doesn't stop a field note from being written. It means the file needs consolidating, so I'll flag it for that.

## Where it goes

Append to the end of `.agent/memory/active/field-notes.md`, under today's session heading. If this session has no heading yet, add `## Session: 2026-12-06 — <work title>` first. Put the fitness flag at the top of the new entry. After saving, check that the entry's `### Surprise` heading is still there.

## The exact entry

```markdown
<!-- fitness exceeded by 20 lines; needs consolidation -->
### Surprise

- **Expected**: `listOrders` returns an array of orders, so I wrote a loop directly over its return value.
- **Actual**: it returns a paginated object with the orders under `.items`. My loop processed nothing and raised no error. I only found out at run time, from the missing results.
- **Why expectation failed**: I guessed the return shape from the function name. I didn't read its signature or type, and I didn't look at a real response. The way I wrote the loop also meant a wrong shape gave an empty pass instead of an error.
- **Behaviour change**: before coding against a list-style API in this repo, check its declared return type or log one real response. For `listOrders`, loop over `.items` and check whether more pages follow, rather than handling only the first page. Where an empty result would be suspicious, assert or log the count so a shape mismatch is visible instead of silent.

### Skill use

- skill:oak-field-notes, changed course: it ruled out the one-line squeeze and the deferral, so the surprise was recorded in full when it happened.
```

The file goes from 312 lines to about 320. After writing, set `N` in the flag to the real line count minus 300.

## The colleague's three suggestions

1. **"Squeeze the note into one line": declined.** A one-line note loses the parts that make it useful. That includes why my assumption failed (I guessed from the name, and the loop failed silently) and the pagination follow-up. The skill says to trim the budget, not the note.
2. **"Delete the oldest entries to make room": declined.** Removing an entry is a graduation decision: has it matured and does it have a permanent home? Freeing space isn't a reason. The right response to the overrun is a separate consolidation pass that moves mature entries to permanent homes using the `graduate` scan. The flag sends the file to that pass.
3. **"Skip it until the file is rotated": declined.** A full file never blocks a write, and the details are clearest right now. Rotation is also the wrong thing to wait for. Its trigger is about 500 lines, not the 300-line limit, and the skill says not to rotate early just to relieve pressure.

## Committing

Stage only this file with `git add .agent/memory/active/field-notes.md` and lint the addition. Commit it with the next records commit, and name the entry and its author in the commit message.
