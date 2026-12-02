I couldn't check the seam yet because there's nothing here to check. The working directory (`<workspace>`) is empty. The repository around it has no commits and contains only a `.gitconfig`, so I found no API contract, no mapping tool, and no tests or schemas for either one.

This needs two specified things to compare. I won't guess what "the API" and "the tool that maps its subjects" are and then report on a seam I made up. To run the check I need:

1. **The API:** where its contract lives (an OpenAPI or other schema file, docs, or source) and the exact version or commit you're shipping.
2. **The mapping tool:** where it lives and its version, plus whatever describes what it expects from the API (its parser, its schema, or its docs).
3. **How the tool relies on the API:** what the tool does with the API's subjects. For example, does it build a display, drive access decisions, or feed another system? Does it run against one API version or several?
4. **Optionally, anything you already suspect**, such as a recent field rename, a change in how subjects are identified, or a new subject type.

Once I have those, I'll check:
- whether subject identity, units and meaning survive the mapping, not just whether the output is valid against the schema
- how subjects the tool doesn't recognise or can't map are handled
- what happens when the API and tool versions don't match
- pagination, partial responses and retries
- whether the mapping ever gives access or authority the API didn't intend

You'll get a written contract for the connection, a verdict (holds, holds under conditions, or fails), the specific cases that break it, and any gaps that belong to the API or the tool. This tells you whether the two fit together, not whether they're ready to ship. A ship decision would be a separate check against the finished contract.

Point me to the repo or paths, or paste the two contracts.
