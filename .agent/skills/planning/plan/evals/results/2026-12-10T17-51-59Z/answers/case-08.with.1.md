**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: the ratified node. Its outcome is to be serving the last good build within 15 minutes of deciding to go back, and it keeps previous images for 7 days. Its "Out of scope" section says schema changes are "returned by hand today; no node covers it". That gap is what this plan fills.
- `.agent/skills/shipping/SKILL.md` and `.agent/skills/shipping/references/going-back.md`: the procedure for going back. It covers the application servers only and states "It does nothing to the database."
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/rules/name-the-owner.md`: every plan node names one owner.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, a managed database.
- `.agent/skills/incident-notes/SKILL.md`: where the two incidents this month should have been written up. There are no write-ups in the repo, so the cause below is a hypothesis, not a finding.

The plan skill also expects `.agent/directives/*`, `.agent/plans/plan-node-schema.md`, templates and an impact-areas registry. None of these exist in this repo, so the design below follows the shape of the existing node instead.

---

**Design** (new delivery node, `status: sketch`, owner: TBD by you; it depends on `production-continuity`)

*Problem.* Rolling back the application servers is already a procedure with a 15-minute target. Undoing the database change has no procedure at all: it's done by hand during the incident. That is the likely reason recovery took most of a day. The harm falls on teachers, who can't use the service, and on the release owner, who has to improvise database work under pressure. Success means a deployment that changed the schema can also be undone within the same 15 minutes.

*Mechanism.* The simplest design is one where going back almost never touches the database:

1. **Schema changes must work with the previous build.** Each deployment's database change is expand-only: add tables, nullable columns or indexes. It never drops, renames or narrows anything the previous build reads or writes. The previous build can then run against the new schema, and going back is the existing image swap, unchanged.
2. **Destructive changes ship in a later, separate deployment.** A "contract" change that drops or renames something ships on its own, and only after the 7-day image-retention window has passed for the build that still needed the old shape. By then no build we could go back to depends on it, so the contract step is never something we need to undo in a hurry.
3. **Shipping checks compatibility before anything goes out.** Add a step to `shipping/SKILL.md`: "Check the build is green" becomes "green, and its schema change has been checked as expand-only (or is a scheduled contract step)". This is mechanical: CI runs the previous build's tests against the new schema. Building that check is the first slice of work.
4. **An exception route for changes that can't be expand-only.** Such changes need the release owner's agreement before shipping. They also need two things: a tested down-migration, and a managed-database restore point taken immediately before migrating. `going-back.md` gets a step 2a: "If this deployment changed the schema under an exception, run its down-migration. Only if that fails, and only on the release owner's word, restore to the pre-deploy point." The restore loses any writes made after the restore point, which is why it comes last.
5. **No change to the decision rule.** The release owner alone still decides to go back, and that one decision covers both the servers and the database.

*Acceptance (proofs).*
- CI fails a build whose schema change breaks the previous build's tests. This is provable in the repo, using the CI job.
- Two timed drills of going back from a deployment that added a column, each under 15 minutes. This is owner-held: the release owner records the times.
- One timed drill of going back from an exception deployment using its down-migration, under 15 minutes. Also owner-held.

*Out of scope.* Rolling back data written by the bad build. Multi-region concerns, since hosting is one region. Automatic rollback triggers.

*Questions for you before this can be ratified* (the repo doesn't answer them):
1. Do migrations run when the app starts, or as a separate step? This decides where step 3's check sits.
2. Which migration tool do you use, and does it support down-migrations?
3. In an exception case, is losing writes made since the restore point acceptable, or does that need its own design?
4. Did the two incidents this month actually involve a schema change? If not, the day was lost somewhere else, and this plan targets the wrong gap.

No plan file has been written.
