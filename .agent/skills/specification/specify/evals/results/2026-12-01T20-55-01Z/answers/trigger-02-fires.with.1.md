I couldn't find a requirements document. The working directory (`<workspace>`) is empty, and its parent only holds `.gitconfig` and git metadata. The repo has no commits.

Could you send me the document? You can:
- give me its file path, or
- paste its text here.

It would also help to know:
1. **What it specifies:** the service, product, API or component, and roughly how big it is.
2. **What the result is for:** discussion, implementation, integration with another system, or backing a claim you'll make externally. This decides how strict each obligation needs to be.
3. **Who decides:** who can turn a hope into a binding requirement. Without that, I'll label a statement as an "aspiration" or "proposed obligation" rather than an adopted one.

Once I have it, I'll put each statement into one of these categories:
- **Observation:** something seen to be true now.
- **Hypothesis or hope:** something believed or wanted but not committed to.
- **Design choice.**
- **Adopted obligation.**
- **Implemented behaviour.**
- **Verified conformance:** behaviour that has been checked against the requirement.

Each obligation will be rewritten to say who must do what, under which conditions, within what limits, what happens on failure, and how it will be checked. Anything still unknown will be marked as either blocking, needing a time-boxed investigation, or an accepted risk. Every original statement will be mapped to the new version so nothing gets lost.
