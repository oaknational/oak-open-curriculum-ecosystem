I can't answer that yet. The working directory (`<workspace>`) is empty, and the repo holds nothing except a `.gitconfig`. I have no record of the API's subject slugs or the partner tool's taxonomy, and no versions or contracts for either. Without those, the only honest answer is **can't be decided from what I have**. I'd rather say that than make up guarantees for either side.

## What I need from you

1. **The API side:** which API, which version, and where its subject slugs are defined (OpenAPI spec, enum list, docs page or a file in another repo). I also need to know whether the slugs are promised to stay stable, and what happens when one is renamed or removed.
2. **The partner side:** which tool, which version of its taxonomy, and where that's published. I need to know whether it's a flat list or a hierarchy, and how it gets updated.
3. **How the two connect:** is there an existing mapping or crosswalk, who owns it, and does it run one way or both ways?
4. **What you plan to do with it:** for example tagging content, filtering, reporting, or syncing records. Also which subjects, regions or year groups are in scope.

## How the two could fail together even if each is correct

These are the checks I'll run once I have the material. Each is a case where both sides are valid on their own but break when combined:

- **Matching slugs aren't the same subject.** A slug like `science` might cover combined science in the API but only general science in the partner taxonomy.
- **Granularity doesn't match.** One API slug may map to several partner terms, or the reverse. Then nothing guarantees a round trip gets you back where you started.
- **Hierarchy gets lost.** If the partner taxonomy nests terms and the API slugs are flat, a valid mapping can still lose the parent context.
- **The versions were never tested together.** The API renames a slug, or the partner deprecates a term, and the mapping silently goes stale.
- **No defined behaviour for unmapped values.** If neither side says whether an unknown slug is rejected, dropped or passed through, failures will be silent.
- **Nobody clearly owns the mapping.** If it lives with neither side, changes on either end won't reach it.

When you send the sources (file paths, URLs or pasted excerpts), I'll write up the full assessment: each side's obligations, whether they're compatible and under what conditions, which of the failure cases above actually apply, what evidence is missing, and what each side needs to fix.
