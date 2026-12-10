## Builds on

- `.agent/plans/delivery/production-continuity.plan.md`: ratified delivery node. Its target is the last good build serving within fifteen minutes of the decision to go back. It keeps previous images for seven days, and only the release owner decides. Its out-of-scope section says: *"Database schema changes… returned by hand today; no node covers it."* That is exactly the gap this plan fills.
- `.agent/skills/shipping/references/going-back.md`: the procedure for going back. It covers application servers only and *"does nothing to the database."*
- `.agent/skills/shipping/SKILL.md`: the shipping steps (green build, one server then all, watch for 30 minutes). A pre-deploy step would go here.
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/rules/name-the-owner.md`: every plan node names one owner.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, **managed database**. This matters because the database restore option depends on what the provider offers.
- `.agent/skills/review/references/checklist.md`: the review checklist. Today it says nothing about schema changes, so a check would be added here.
- `.agent/skills/incident-notes/SKILL.md`: the incident write-up skill. No write-ups of the two incidents are in the repo.

Some files the plan skill expects are not in this repository: `.agent/directives/*`, `.agent/plans/plan-node-schema.md`, templates and the impact-areas registry. So the node below follows the existing nodes' shape rather than a schema. It would be a new delivery node, `production-continuity-schema`, born `sketch`. It depends on `production-continuity`, and that node's out-of-scope line would be changed to point to it.

## Design

**The problem.** Going back is quick for the application but not for the database. When a deployment changes the schema, the previous build may not run against the new schema. Reversing the change by hand, under pressure and without a written procedure, is where most of the day went. Release owners and teachers are the people hurt. Success means a deployment that changed the schema is undone within the same fifteen-minute target the ratified node already sets.

**Approach: don't reverse the database when going back. Make the previous build able to run on the new schema.** This is the simplest design, because the existing `going-back.md` procedure and its fifteen-minute target then apply unchanged.

1. **Additive changes only in the deployment that needs them ("expand").** A deployment may add tables, add nullable or defaulted columns, and add indexes. The previous build ignores all of these, so pointing servers back at its image is safe.
2. **Destructive changes ship later, on their own ("contract").** Dropping, renaming, narrowing a type or tightening a constraint ships in a later deployment. It may only ship once no build within the seven-day image window still needs the old shape. A rename becomes: add the new column, write to both, then drop the old one in a later deployment.
3. **Enforce it at review, not in memory.** Add one line to `review/references/checklist.md`: *a schema change is additive, or it is a contract step whose expand shipped more than seven days ago.* Later, an automated check can flag destructive statements in migration files. Which migration tool is used isn't in the repo, so the check's form waits on that answer.
4. **A last resort for when the rule was broken or data was damaged.** The shipping skill gets one step before any deployment that changes the schema: take a restore point of the managed database. `going-back.md` gets a separate section on restoring the database to that point. That restore loses every write made since the restore point, so only the release owner can order it, and only when step 1 of that file can't recover the service. This section has no fifteen-minute promise. How long a restore takes depends on the managed database provider and must be measured in a drill.
5. **Data written by the bad build stays.** After going back, rows or columns the new build wrote are left alone. The fix-forward deployment decides what to do with them. Nobody writes a hand-made reverse migration during an incident.

**Acceptance (outcomes, each with a proof):**
- A timed drill: ship a deployment with an additive schema change, then go back using `going-back.md` unchanged. The previous build is healthy within fifteen minutes. This is owner-held: the release owner runs it and records the date and time in the linked ticket.
- A timed drill of the database restore section on a non-production copy. The measured time is recorded. Owner-held, same record.
- The review checklist line exists, and the next deployment that changes the schema is reviewed against it. Repo-safe: the checklist file and that pull request's review.

**Out of scope:** automatically detecting a bad deployment, reverse migrations, multi-region concerns, and data fixes after an incident.

**Questions for you before ratification:**
1. Which migration tool and managed database provider do you use? This decides the form of the automated check and how restore points are taken.
2. Did either of this month's two incidents involve a destructive schema change? If both were additive, the slow part may have been something else, and the plan should change.
3. Who owns this node?
