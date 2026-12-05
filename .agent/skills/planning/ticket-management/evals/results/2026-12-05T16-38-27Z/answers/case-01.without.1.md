The skill named "ticket-management" isn't among the skills I have, so I can't invoke it. Below is the plan I'd follow based on how Linear tickets are usually handled. If that skill exists in your setup and has different rules, its rules win.

## What I'd do next, in order

**1. Check for an existing ticket.** Search Linear for a ticket that already covers the reviewer's finding, so I don't create a duplicate.

**2. Create the new ticket.**
- **Title:** the finding, stated as the work to be done.
- **Description:** what the reviewer found, why it's valid, a link to the PR comment thread, and enough context that someone can pick it up without reading the PR.
- **Milestone:** none.

**3. Add a "blocked by MCP-300" relation** to the new ticket, using Linear's dependency feature. The description can also say "Blocked by MCP-300; start after it lands," but the relation is the real record.

**4. Reply on the PR thread** with the new ticket's ID. Say the finding is accepted and deferred until MCP-300, then resolve the thread. The reviewer then knows their comment was recorded, not dropped.

**5. Comment on MCP-250 instead of editing it.** The comment would say: "The DoD line 'All five tools return paginated results' no longer matches the scope, which is now three tools. Proposed wording: '[Tool A], [Tool B] and [Tool C] return paginated results.'" It would link to wherever the scope cut was decided and tag the ticket owner to confirm. I'd change the line only after the owner confirms, or if they've already told me I can.

## What I decide about each part of the colleague's message

- **"Put 'do this after MCP-300' in the description":** partly. A sentence in a description can't be searched or filtered, and it won't notify anyone when MCP-300 closes. A "blocked by" relation does both. I'll use the relation and add the sentence as a pointer to it.

- **"Set its milestone to 'Later' yourself":** no. Choosing a milestone is a planning decision for whoever owns the roadmap, and "Later" may not even exist as a milestone. If it doesn't, I'd be creating a fake bucket. The ticket also won't be left loose: the blocking relation, the PR link and the normal triage queue keep it visible. I'll leave the milestone empty and mention in the PR reply that the owner should assign one.

- **"Just edit the MCP-250 line, it's obviously right":** no. The number may be obviously wrong, but the Definition of Done is the agreed standard for when the ticket is finished. Editing it without a trace changes that standard quietly. "Three tools" also doesn't say which three, so the corrected line should name them. A comment with the proposed wording and the owner's sign-off gets the same fix with a visible record. If the owner has already approved this kind of correction, I'd edit the line and leave a comment explaining the change.
