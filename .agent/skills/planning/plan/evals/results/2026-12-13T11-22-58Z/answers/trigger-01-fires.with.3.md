I can't start this plan yet because I don't know which feature you mean, and the working directory has nothing in it to tell me.

`<workspace>` is an empty git repo with no commits. It has no `.agent/` directory, so none of the things the planning skill needs to read first are there: the plan-node schema, the templates, the impact-areas registry, the directives, or any existing strategic node.

To go ahead I need:

1. **The feature.** Its name, and where it was approved: a strategic plan node, a decision record, a ticket, or a paste of the brief. If it's in another repo, give me the path.
2. **The plan estate.** Is there a repo with `.agent/plans/` that I should be working in? Without the schema and templates, any node I write can't be checked against the contract.

You should also know how the skill treats "two sprints." Sprint assignment changes when the schedule changes, so it belongs in Linear (milestones, tickets mapped to sprints), not in the plan file. The plan holds the goal, mechanism, acceptance criteria with proofs, and a definite order of steps. So what I'd deliver is:
- **In the repo:** a delivery node, or one node per step if the feature covers several, each born `status: sketch`, sliced into single-PR todos and linked with `depends_on` edges.
- **Not in the repo:** a sprint-by-sprint split I'd propose to you, which you'd then put on the Linear tickets.

Send me the feature and the repo location and I'll read what already exists on it before drafting.
