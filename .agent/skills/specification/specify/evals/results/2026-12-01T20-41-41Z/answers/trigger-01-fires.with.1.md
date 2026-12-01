I can't write this yet because there's no component to work from. The working directory (`<workspace>`) has no files, the repo has no commits, and your message doesn't name a component.

I'd be guessing if I wrote obligations, conditions and failure behaviour now, and the result would look authoritative without being true of anything.

To write the specification I need:

1. **The component:** a path to its code, schema or interface definition, or a short description if it doesn't exist yet. The description should cover what it is, what it takes in and puts out, and what it depends on.
2. **What the spec is for:** discussion, implementation, integrating with another component, or supporting a specific claim. This decides how detailed it needs to be and what evidence it needs.
3. **Any existing material** that already says what it should do, such as tests, an API definition, requirement notes or tickets. I'll link to these rather than copy them.
4. **Who decides,** if it isn't you: who can sign off obligations and set any thresholds, such as latency or error budgets.

Once I have the first item, I'll start from one case where the component works and a few where it doesn't: bad input, a partial failure, a dependency that's stale or down. From those I'll write:
- what it must do
- what it must preserve
- what it is free to vary
- what is deliberately left open
- the failure and recovery behaviour for each of the above
- an evidence plan
- a list of open questions, each marked as blocking, needing investigation, or accepted as a known risk
