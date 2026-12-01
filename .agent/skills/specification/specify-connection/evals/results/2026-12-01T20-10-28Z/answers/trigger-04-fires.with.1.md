I can't start the seam check yet because I can't find either endpoint. The working directory (`<workspace>`) is empty. The repo above it holds only a `.gitconfig` and has no commits, so there's no API spec and no subject-mapping tool here, and nothing for me to infer them from.

To check whether the two fit together, I need these for each side:

1. **What it is:** a path, repo, or URL for the API and for the subject-mapping tool, plus the exact version or commit of each.
2. **Where its rules are written down:** the OpenAPI/JSON Schema, an ADR, a README, or the code itself if that's all there is.
3. **What the tool will do with the API's output once it ships:** for example, mapping API subjects to internal IDs for access control, joining them for reporting, or exporting them downstream. Also, which subject types and data volumes are in scope.

Once I have those, I'll set out what each side promises and expects. I'll then look for cases where each side is correct on its own but the pair breaks, such as:
- subject IDs that keep their shape but change meaning across versions
- subjects that get dropped or merged
- pagination or retry duplicates
- permissions carried further than the API granted
- an API version the tool was never tested against

You'll get one of four verdicts: it holds, it holds under named conditions, it fails, or it can't be decided from what you've given me. Anything missing will be traced back to the side that owns it.

If both live somewhere other than this directory, point me at them and I'll start.
