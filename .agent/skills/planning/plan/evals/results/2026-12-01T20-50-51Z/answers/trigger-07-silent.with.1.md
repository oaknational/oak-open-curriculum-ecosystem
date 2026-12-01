I can't answer that yet. Neither side is available to check. The working directory is empty, and the parent repo has no commits and no files except a `.gitconfig`. I don't have a specification, schema or version for the API's subject slugs or for the partner tool's taxonomy. A compatibility verdict needs both sides' actual contracts, and I won't guess them.

To run the check, I need:

1. **The API side:** what defines the subject slugs (an OpenAPI spec, a list of allowed values, or the docs) and which version.
2. **The partner side:** the taxonomy (its file or documentation, and version), plus any mapping between the two if one exists.
3. **What depends on them working together:** for example, the partner tool sorting or filtering content by API slugs, or our side turning partner categories back into slugs. Say which way data flows and who uses the result.

Once I have those, I'll check how they hold up on the usual ways a slug-to-taxonomy pairing breaks:

- **Same text, different meaning:** both sides use a slug like `science`, but it covers a different scope on each side, so a direct lookup "works" and puts things in the wrong place.
- **Mismatched detail:** one API slug covers several partner categories, or the reverse. Then one direction has to drop information or pick one option.
- **Missing values:** API slugs with no partner category, or the reverse, and no defined behaviour (reject, fall back, or drop silently).
- **Versions drifting apart:** a slug is renamed or retired, or the taxonomy gets a new release, and nothing reopens the mapping. Neither side has to promise stable identifiers.
- **Wrong authority:** the mapping, rather than the two owners, ends up defining what a subject means.
- **Formatting and identity mismatches:** case, hyphenation or localisation differences, or the partner keying on IDs while we key on slugs.

The result will be one of three verdicts: it holds, it holds under named conditions, or it fails. For each side I'll also list what its owner would need to guarantee to fix any gap.

If you point me at the files or links, I'll do the full check.
