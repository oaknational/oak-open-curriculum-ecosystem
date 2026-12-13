I can't start the plan yet because I can't find the ratified scope. The working directory is empty, and the repository around it contains no markdown files. That means none of the plan estate is here either: no `.agent/plans/` directory, plan-node schema, templates, impact-area registry or directives.

The planning rules forbid guessing scope, intent or acceptance criteria, so I've stopped here instead of inventing a plan. To continue I need two things:

1. **The ratified scope**: the strategic node, issue or text the owner approved, plus a link to where they approved it (the plan's frontmatter must point there).
2. **The plan estate**: either the path to the repository that holds `.agent/plans/` and `.agent/directives/`, or confirmation that I should start in this empty repository. If it's the empty one, I'll write the delivery plan as a standalone document using the required sections:
   - goal
   - user groups and value
   - mechanism
   - acceptance criteria, each with a proof marked `repo-safe` (tests or CI can show it) or `owner-held` (someone has to check an outside system)
   - out of scope
   - todos sliced to fit one pull request each
   - how it will be validated

   It would start as `status: sketch` and wouldn't govern any work until the owner ratifies it.

Once you paste the scope or give me the path, I'll write the plan.
