I can't answer that yet. The working directory is empty (I also checked `home/`), so neither side's contract is available to compare.

To say whether two things can be relied on together, I need what each side actually commits to. Guessing would give an answer that looks solid but has nothing behind it.

**What I need to run the check:**
1. **The API's subject slugs:** the contract or docs at a specific version or date. That means the list of slugs, how they're formed, whether they're stable or can be renamed, how deprecation works, and whether each slug maps to exactly one subject.
2. **The partner tool's taxonomy:** its version, its list of categories, and whether it's a flat list or a tree.
3. **What you plan to do with them together:** for example, tagging partner content with the API's subjects, filtering, or reporting. Whether they're "compatible" depends on that use.
4. **Any existing mapping** between the two, if one exists.

**What I'll check once I have them.** Joining these is a translation between two category schemes, so the usual ways it breaks are:
- **Granularity:** one slug covers several partner categories, or the reverse. Lookups succeed but the meaning drifts.
- **Lookalike labels:** the same word for different scope, e.g. "science" vs. "combined science".
- **Gaps:** slugs with no partner equivalent, partner categories with no slug, and what happens to records that fall into a gap (rejected, dropped or defaulted).
- **Drift:** a slug is renamed or retired, or the partner revises its taxonomy, and nobody notices that the mapping has gone stale.
- **Ownership:** which side's categories win when they disagree.

You'll get back a yes, a "yes, under named conditions", or a no, plus concrete cases where each side works on its own but the pair fails, and a list of anything either side needs to add.

**If neither side has written its commitments down yet**, the first step is different: write down what the slugs (or the mapping between the two systems) have to guarantee, then test it.

Can you point me to the files or links, or paste them in?
