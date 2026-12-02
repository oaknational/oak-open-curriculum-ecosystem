I couldn't run the seam check because neither side of it is here. The working directory (`<workspace>`) is empty. Its parent holds only a `.gitconfig` and some git metadata. There's no API contract, no code for the mapping tool, and no commits to tie a version to.

The check compares what the API promises with what the mapping tool expects, so it needs both sides. Guessing either one would make the result look tested when it wasn't. To run it, I need:

1. **The API side:** its spec (OpenAPI or similar, or docs) or its code, at the exact version you're shipping. In particular, how it identifies "subjects" and what it promises about them: stable IDs, required fields, how it pages and orders results, error and rate-limit behaviour, and versioning.
2. **The mapping tool side:** its code or docs at the version you're shipping. In particular, what it assumes about those subjects: the identity fields it keys on, units and vocabularies, whether it expects results complete or ordered, and what it does when a field is missing or unknown.
3. **What "ship" means for you:** what people will rely on the mapping for, how many subjects, and how fresh the data must be.

Once I have those, I'll set the API's promises against the tool's expectations and look for concrete cases where each side works alone but the pair fails. Typical ones: a subject ID that changes between versions, a field that keeps its shape but loses its unit or meaning, missing pages or duplicates after retries, and the two sides running versions that were never tested together. You'll get a verdict of holds, holds under named conditions, fails, or can't tell, plus a list of what each side still needs to promise.

Where do the two codebases or specs live? Paths, repos or pasted documents all work.
