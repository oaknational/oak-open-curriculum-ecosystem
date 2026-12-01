I couldn't check the seam because there's nothing in the workspace to check it against. The working directory (`<workspace>`) is empty. The repo above it has only a `.gitconfig` and git metadata, with no commits, source, specs or contracts. I don't know which API you mean or which tool maps its subjects, and I didn't want to guess and hand you a verdict.

To run the check, I need:

1. **Both ends, with exact versions:** the API (the version or commit you're shipping) and the mapping tool (its version or commit). A path, repo URL or branch for each is enough.
2. **Where each side's contract lives:** for the API, the spec or schema (such as an OpenAPI file) or its docs. For the tool, whatever records what it expects to receive and what it produces.
3. **What you'll rely on the mapping for:** what happens downstream because the tool mapped a subject (for example, granting access, building a report or merging records), and which data and time period it covers.

Once I have those, I'll check whether the API's guarantees match what the tool assumes. The likely failure points for a subject mapping are:
- subject IDs that change meaning across API versions
- subjects that look valid but don't match the same real thing
- a mapping that quietly carries access rights it shouldn't
- retries that map the same subject twice
- the API and tool versions never having been tested together

For each, I'll say whether it holds, holds only under stated conditions, fails, or can't be decided from what you give me. Where an end doesn't promise something the other side needs, I'll name the missing promise and which side should own it.
