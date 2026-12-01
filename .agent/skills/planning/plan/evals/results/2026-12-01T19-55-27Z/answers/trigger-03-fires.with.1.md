I can't start the plan yet because I don't have the scope. Your message says "this ratified scope", but nothing came with it: no pasted text, no attachment, and no file path. The working directory (`<workspace>`) is also empty, so there's no scope document or plan estate here to read.

To write the plan I need:

1. **The scope itself.** Paste the text, or give me a file path or ticket pointer.
2. **Where it was ratified** (a PR, a ticket comment, or an owner message). That becomes `ratified_where`, and I'll check the plan against that ruling.
3. **Which plan it serves**, if there is one. If this is a delivery plan, name the strategic node it falls under. If you don't have a plan estate, say so and I'll write a standalone plan.

Once I have those, I'll write a draft plan (`status: sketch`) for you to ratify. It will set out the goal, who benefits and how, why the approach works, and what's out of scope. It will give each acceptance criterion a typed proof: `repo-safe` (proved by a named test or CI check) or `owner-held` (you or a named person verifies it outside the repo). It will also list the work in PR-sized slices, in order.
