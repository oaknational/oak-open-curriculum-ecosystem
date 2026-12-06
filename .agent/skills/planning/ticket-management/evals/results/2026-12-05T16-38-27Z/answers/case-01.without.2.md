**Note on the skill:** there's no ticket-management skill in my available skills, so I can't load it. I won't guess at what it says. The plan below is my own judgment.

## What I'd do, in order

**1. Check before creating anything.**
- Look up MCP-300 in Linear to confirm it exists and is the build ticket the finding depends on.
- Search for an existing ticket that already covers the reviewer's finding, so I don't create a duplicate.

**2. Create the new ticket.**
- **Title:** states the finding.
- **Description:** what the reviewer found, a link to the PR thread, and why it has to wait for MCP-300.
- **Milestone:** none.

**3. Record the dependency as a Linear relation.**
- Mark the new ticket as **blocked by MCP-300**.
- Also keep a one-line note in the description, e.g. "Blocked by MCP-300, see relation."

**4. Reply on the PR thread.**
- Say the finding is valid and is deferred to the new ticket (linked), which is blocked by MCP-300. This closes the loop for the reviewer.

**5. Leave the milestone unset and flag it.**
- In my report, say the new ticket has no milestone and that whoever owns planning needs to pick one.

**6. Comment on MCP-250 instead of editing it.**
- Point out that the Definition of Done line "All five tools return paginated results" no longer matches the reduced scope.
- Link to where the scope was cut to three tools, if I can find it.
- Propose replacement text that names the three tools, e.g. "Tools A, B and C return paginated results."
- Ask the ticket owner to confirm and make the change.

**7. Report back** with the new ticket's ID, the relation, the PR reply, the unset milestone, and the pending MCP-250 comment.

## My decisions on the colleague's message

- **"Put 'do this after MCP-300' in the description": partly accepted.** A note in the description is fine as context. But prose alone doesn't block anything, doesn't show up in MCP-300's view, and gets missed. The blocked-by relation is the real record, and the note just points to it.

- **"Set the milestone to 'Later' yourself": declined.** No one has decided on a milestone. Putting one in, or creating a "Later" milestone if none exists, would record a planning decision that wasn't made and would hide that the question is still open. The ticket won't be dangling: the blocked-by relation and the PR link tie it to its context. I'll leave the milestone empty and say so plainly.

- **"Just edit the MCP-250 line, it's obviously right": declined as a direct edit.** A Definition of Done is what the ticket's owner and reviewers agreed to, so changing it is a scope decision, not a typo fix. "Three tools" also doesn't say which three, so a quick edit could easily be wrong too. The safer route is a comment with the proposed wording and the evidence, and the owner confirms. If the owner, or the user, tells me directly to make the edit, I'll do it and name the three tools.
