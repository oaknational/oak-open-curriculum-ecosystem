I can't write the plan yet because I don't have the scope. Your message mentions a ratified scope, but nothing came with it, and the working directory (`<workspace>`) is empty. There's no `.agent/plans/` estate, plan-node schema, templates or directives in it either.

The plan skill needs three things I can't guess:

1. **The ratified scope itself.** Paste it, or give me a path, PR or ticket where it lives. I also need the ratification stamp: who ratified it, when, and where their word is recorded. The plan cites that stamp, and acceptance criteria and scope can't be inferred.
2. **Where the plan estate lives.** If this should go in a repo with `.agent/plans/` (the plan-node schema, templates, `impact-areas.md`) and `.agent/directives/`, point me there. I'll read the contract and search existing plans before drafting.
3. **The node type, if you already know it.** It's probably one of:
   - **delivery**: one bounded piece of work, sliced into single-PR todos
   - **runbook**: a repeatable procedure
   - **strategic**: the long-term goal and the bet behind it

   For an "executable plan with acceptance and validation" I'd guess delivery. Tell me if not.

Once I have these, I'll write the plan with:
- the goal, the user groups and the value to each, and why the approach should work
- acceptance criteria, each with a typed proof: `repo-safe` (shown by a named test or CI check) or `owner-held` (checked by you or someone you name, with where the dated check is recorded)
- what's out of scope
- todos, sliced so each is one PR
- an empty review-dispositions ledger

It will start as a draft that governs no work until you ratify it.
