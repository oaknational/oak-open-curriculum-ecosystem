I can't write this plan yet because I can't find the feature. The working directory (`cwd`) is empty, and the repo above it has only a `.gitconfig` and no commits. There's no strategic node, no `.agent/plans/` folder, no plan-node schema or templates, and nothing that describes the approved feature.

The planning skill says not to guess scope, intent or acceptance criteria, so I need a few things from you:

1. **The feature:** paste its approved description or spec, or point me to it (a file path, another repo, or the ticket text).
2. **Where the plan lives:** the path to the repo that holds the plan estate (`.agent/plans/`, `plan-node-schema.md`, the impact-areas list). If there isn't one yet, say so and I'll write a standalone plan instead.
3. **What it serves:** the strategic node, or the goal above it, that this delivery plan supports.
4. **Who approved it and where:** the plan will start as an unapproved draft. Pointing to where the approval was given means it can be recorded on the plan.

On "two sprints": in this setup, sprint dates and which ticket falls in which sprint belong in your tracker (Linear), not in the plan file. The plan will record the goal, who benefits, acceptance criteria with how each is proven, what's out of scope, and the work split into an ordered list of small, single-PR slices. I'll then propose how those slices divide across Sprint 1 and Sprint 2 as ticket groups for you to set up in the tracker. Tell me if you'd rather have a plain sprint-by-sprint plan outside that structure.
