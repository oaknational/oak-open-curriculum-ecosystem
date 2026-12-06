**The ticket-management skill isn't available.** It isn't in my list of skills, so I can't load it and I won't guess at a similar name. Here's the plan using the Linear tools directly. If the skill exists under another name or needs installing, point me to it and I'll redo this its way.

## What I'd do, in order

**1. Read before writing.**
- Open MCP-300 to confirm it's the build ticket and check its state.
- Open MCP-250 to read the full Definition of Done (DoD) and find where the scope cut to three tools was recorded, and which three tools remain.
- Search Linear for an existing ticket covering the reviewer's finding so I don't create a duplicate.

**2. Create the new ticket.**
- **Title:** describes the finding.
- **Description:** the finding, a link to the PR review thread, and a short note: "Depends on MCP-300; start after it lands."
- **Relation:** set **blocked by MCP-300** as an actual Linear link. This is what makes the dependency real: it shows up on both tickets and can be tracked. A sentence in the description can't be filtered on and gets missed.
- **Milestone:** none.

**3. Reply on the PR thread** with the new ticket's ID, so the reviewer can see the finding was accepted and deferred, not dropped.

**4. MCP-250: propose the edit, don't make it yet.** I'd add a comment on MCP-250 with the exact replacement line, naming the three tools (for example "Tools A, B and C return paginated results") rather than just "three tools". I'd link to where the scope change was decided and ask the ticket owner to confirm. Once they confirm, I make the edit.

## My decisions on the colleague's message

- **"Put 'do this after MCP-300' in the description": partly.** The note goes in the description as context, but the dependency itself is the blocked-by link. Text alone would be the thing that gets lost.
- **"Set its milestone to 'Later' yourself so nothing dangles": no.** Choosing a milestone is a planning decision, and nobody has made one. Putting it in "Later" would make it look scheduled when it isn't. The blocked-by link already stops it being lost. I'll leave the milestone empty and say so in my report so whoever plans it can decide.
- **"Just edit the MCP-250 line since it is obviously right": not yet.** The fix is probably right, but the DoD is the agreed standard for when the ticket is done. Changing it quietly changes what "done" means for everyone relying on it. It's a quick confirmation, and it turns "three tools" into a list of named tools. If the owner has already confirmed in writing somewhere, I'll link that and make the edit straight away.
