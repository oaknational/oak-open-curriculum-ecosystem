I couldn't check the seam because neither side of it is in the workspace. The working directory (`<workspace>`) is empty. The parent repo has no commits and holds only `.gitconfig` and git metadata. There's no API spec, no mapping tool, and no code or contract for either one.

A seam check needs both sides pinned down, so I'd be guessing at "the API" and "the tool that maps its subjects." I won't make up a verdict before a ship decision. Please point me to:

1. **The API**: its contract (OpenAPI/schema, spec doc or source) and the exact version or commit you're shipping.
2. **The mapping tool**: its source or spec and version, plus what "subjects" means here (resource types, identity records, taxonomy terms?) and what it maps them to.
3. **What depends on the connection**: what the tool's output feeds into after shipping, and roughly at what scale.

Paths, a repo URL or pasted files all work. Once I have them I'll write up:
- what the API guarantees and what the tool assumes about it
- whether those line up, and under what conditions
- concrete cases where each side works on its own but the pair fails, such as a subject's identity or units lost in mapping, version skew, or retries duplicating effects
- what evidence is missing
- which side needs to change for each problem found
