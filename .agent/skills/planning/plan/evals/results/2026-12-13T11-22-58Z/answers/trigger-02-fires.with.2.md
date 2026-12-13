I can't sequence this yet. The working directory (`<workspace>`) is an empty git repository with no commits. Hidden directories are empty too, so there's nothing for a plan to build on. The plan workflow needs four things, and none of them is here:

- **The settled contract.** There's no specification, schema or interface file, so I can't see what "the contract" refers to or what its tests must prove.
- **The plan estate.** There's no `.agent/plans/` directory, so there's no `plan-node-schema.md`, no templates and no `impact-areas.md` for a new node to conform to.
- **The directives.** There's no `principles.md`, `testing-strategy.md` or `validation-strategy.md`, which set how tests are layered and proven.
- **Existing code.** There's nothing showing which files the implementation would touch.

If I sequenced it now I'd be inventing both the contract and the acceptance criteria, which the plan process forbids.

To go ahead I need one of these:

1. **The repository path** where the contract and the `.agent/` estate live, if this isn't the right working directory.
2. **The contract itself**, pasted or as a file path: what it must do, preserve or permit. Also tell me whether a plan estate exists elsewhere for me to follow. If none does, I'll write a standalone delivery plan without the schema checks.
3. **Confirmation that it isn't settled yet.** If the contract still needs writing, I'd first run the specification skill to define it, then sequence the work and its tests.

Which applies?
