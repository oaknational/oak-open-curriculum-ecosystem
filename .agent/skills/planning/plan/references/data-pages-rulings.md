# Plan: a data deliverable, a permanent page, and a ruling or boundary move on an authored node

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when the deliverable is data; when the plan amends a permanent page or a criterion names one; when an owner ruling or a boundary move lands on a node already authored.

A plan whose deliverable is data names retention and size in the node
— tracked or local-and-ephemeral, and roughly how large — because that
question is answerable at the ask and decides the scaffolding: a
data-drop lane built a worktree, a ticket and a README saying
gzipped-and-committed before the owner's first sighting of the size
changed the answer to local and ephemeral (2026-09-03).

A plan that amends a permanent page (the vision, a strategy page, an
ADR) never has that page cite the plan: permanent docs cite ADRs (or
other permanent doctrine), never a plan node of any type by id — a
strategic node is still a plan that can archive, rename, split or merge —
and a plan carrying a decision worth a permanent page's note authors or
names the ADR that records it (`no-moving-targets-in-permanent-docs`
§Citation directionality). An acceptance criterion that asks a
permanent page to name a delivery node by id is a moving target at
authoring time — a truing node's own AC did exactly that on 2026-09-03
and the owner refused the push that carried it.

A plan node authored ahead of an owner ruling is stale against it the moment the
ruling lands. On 2026-09-03 a truing node was authored before the morning's card
rulings, and a second seat's read found the node contradicting them while
PR #959, the PR carrying those rulings, was still open; the node was trued on that
same PR, so no merged state held a plan contradicting the owner's word. Principles
§Owner Direction Beats Plan says "update the plan at the next safe checkpoint":
when a PR carries the ruling, that PR is the checkpoint, never a follow-up.

## A Boundary Move Reshapes Every Surface It Lived On

When the owner moves a plan boundary (an out-of-scope item into scope, a
scope item out), it is never a single-spot patch: search the artefact
for every assertion the old boundary was holding up — out-of-scope,
acceptance criteria, mechanism, risks — and move them coherently, then
report the blast radius transparently when the ask named only one
section. Editing only the named section leaves live contradictions on
every other surface the old boundary touched.
