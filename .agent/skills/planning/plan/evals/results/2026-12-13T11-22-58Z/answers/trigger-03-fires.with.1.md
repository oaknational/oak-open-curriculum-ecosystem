I can't start the plan yet because I can't find the scope you're referring to. It isn't in your message, and there's nothing in the repository to work from:

- The working directory `<workspace>` has no files.
- The parent repo has no commits and holds only `.gitconfig`.
- There's no `.agent/` directory, so I can't read the directives, plan-node schema, templates, impact-areas registry or the strategic node that would hold the ratified scope.

The planning rules don't let me guess the scope, intent or acceptance criteria, so I'll wait for the source. Any one of these would let me start:

1. **Paste the scope**, with its ratification stamp: who ratified it, the date, and a link to where they did.
2. **Give me a path** to the repo or node that holds it, such as `.agent/plans/strategic/<name>.md`, if it's somewhere other than this working directory.
3. **Give me a Linear ticket or PR** that records the ratification, and say where the plan should live.

Once I have it, I'll:
- read the directives and the estate contract
- search the existing plans and decision records on the same subject
- author a `delivery` node with status `sketch`, containing:
  - the goal
  - the user groups and the value each gets
  - the mechanism
  - acceptance criteria, each with a proof: `repo-safe` (tests or CI) or `owner-held` (someone checks an outside system)
  - a validation sequence
  - what's out of scope
  - todos sliced to fit the review-round budget
- run the readiness checks before handing it to you for ratification
