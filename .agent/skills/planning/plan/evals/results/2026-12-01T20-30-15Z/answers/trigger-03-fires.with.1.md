I can't start yet because I don't have the scope. Your message mentions "this ratified scope", but nothing came with it: no paste and no attachment, and the working directory (`<workspace>`) is an empty repo. There are no plan files, templates or the plan-node schema here either.

Could you send:

1. **The ratified scope itself.** Paste it or give me a file path, along with where the owner's ratification is recorded (a PR, ticket or comment link) so I can fill `ratified_where`.
2. **The estate location**, if it isn't this repo. I need the path to `.agent/plans/` (the plan-node schema, templates and impact-areas registry) and the directives (`principles.md`, `testing-strategy.md`, `validation-strategy.md`).
3. **Which kind of plan you mean**, if the scope doesn't make it obvious:
   - **Delivery:** one bounded piece of work, with a `serves:` link to its strategic plan.
   - **Strategic:** the overall outcome being pursued.
   - **Runbook:** a repeatable procedure.

Once I have those, the plan will include:
- a goal
- who it's for and what they get
- why the approach will work
- acceptance criteria, each with a proof marked either as provable in the repo (naming the test or CI check) or as checked by the owner outside the repo (naming who checks it and where that's recorded)
- what's out of scope
- todos split into pull requests sized to the review budget
- an empty review-dispositions section

It will be marked as a draft until the owner approves it.
