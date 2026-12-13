I couldn't write the plan because the contract it should sequence isn't in this workspace.

- **The working directory is empty.** The repository at `<scaffold>/home` contains only `.gitconfig` and has no commits.
- **No contract exists here.** There's no specification document, interface definition, schema or test suite to sequence.
- **The planning setup is missing.** There's no `.agent/plans/` directory, plan-node schema, templates, impact-areas registry or directives (`principles.md`, `testing-strategy.md`, `validation-strategy.md`). A plan node is meant to be checked against those.

The planning rules say not to invent a contract or plan around one, so I haven't drafted anything. To go ahead I need one of these:

1. **The contract.** A path to it, a repo or branch to check out, or the text pasted here: its obligations, what it must preserve or permit, and who consumes it.
2. **The plan setup, or permission to work without it.** If this project has no plan-node schema or directives, tell me whether to use a plain delivery-plan layout (goal, user groups and value, mechanism, acceptance criteria with typed proofs, out of scope, sliced todos), or point me at where the real setup lives.
3. **The codebase**, if the code that implements the contract lives in another repo. The step order depends on which files and test harness are already there.

Once I have the contract, I'll write a sketch delivery plan. It will put the contract-level tests first, then the implementation slices (each sized as one PR), each tied to the tests that prove it. The plan stays a sketch until you approve it.
