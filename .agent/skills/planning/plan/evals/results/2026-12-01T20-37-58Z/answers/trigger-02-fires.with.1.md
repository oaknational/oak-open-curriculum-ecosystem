I can't write this plan yet. There's nothing here for it to sequence.

The working directory (`<workspace>`) is empty, and the repository has no commits. The only file nearby is `../.gitconfig`. That means none of the plan's inputs exist:

- **The contract:** there is no specification, interface or schema. I can't tell which contract you mean by "settled".
- **The tests:** there is no test suite or testing approach to sequence against.
- **The plan setup:** there are no `.agent/plans/` folders, plan-node schema, templates, impact-areas list, or the guideline files a plan has to follow.

The planning process says not to plan around a contract I'd have to invent. If I made one up, every step in the plan would rest on a guess.

To go ahead, I need one of these:

1. **The contract itself:** a file path in another repo, or paste it here. Also tell me what the implementation is: the language, and whether it's new code or a change to existing code.
2. **The repo it lives in:** if this session was started in the wrong directory, give me the right path and I'll read the contract, tests and plan files there.

Once I have the contract, I'll write a delivery plan as an unapproved draft. It will order the work so that the test scaffolding comes first and each guarantee in the contract then gets one pull-request-sized step: its tests, then the code that passes them. Each acceptance criterion will name the test that proves it.
