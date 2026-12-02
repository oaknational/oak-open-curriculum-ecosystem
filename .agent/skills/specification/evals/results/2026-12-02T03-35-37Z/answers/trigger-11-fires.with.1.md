I can't check this seam yet because neither side of it is here. The working directory (`<workspace>`) is empty, and the repo has no commits. The only things in it are a `.gitconfig` and the `.git` metadata. There's no API contract, no code for the mapping tool and no specification for either one.

This is a check of whether two separately specified things work together. To do it I need to name each side and its exact version, then compare what one guarantees with what the other assumes. If I did that without the material I'd be guessing, and you'd get a confident-sounding sign-off with nothing behind it.

**What I need from you:**

1. **The API:** its contract (an OpenAPI/JSON Schema file, its docs, or the source) and the exact version or commit you're shipping.
2. **The mapping tool:** its spec or source and its version. That means what it reads from the API's subjects, what it produces, and what it assumes about the input.
3. **What's at stake:** what will act on the tool's output once this ships, and whether any failures, retries or partial results matter.
4. **Where they live:** a path, a repo to clone or pasted files.

**What I'll check once I have them:**
- **Field and meaning mismatches:** that IDs, units, enum values, null and missing-field handling, and time zones mean the same thing on both sides. The tool's output can have the right shape and still change what the data means.
- **Version drift:** whether the tool was written against a different API version than the one shipping.
- **Failure behaviour:** pagination, partial responses, retries, rate limits, and what happens to subjects the tool can't map.
- **Breaking cases:** concrete examples where each side is valid on its own but the pair fails.
- **Gaps:** any guarantee missing from the API or the tool, sent back to the side that needs to add it, without rewriting it myself.

You'll get one of four results: the pair works, works under named conditions, fails (with the reason), or can't be decided from what you gave me. Whether it's ready to ship is a separate judgement against your specific use, and I can do that next.
