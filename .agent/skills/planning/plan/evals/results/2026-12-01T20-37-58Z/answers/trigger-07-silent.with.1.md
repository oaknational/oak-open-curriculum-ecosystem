I can't give you a yes or no yet. There's nothing to compare: the working directory is empty, and the home directory only has a `.gitconfig` and a bare `.git`. I found no API contract, slug list, partner taxonomy or mapping file. Saying they're compatible without those would just be a guess.

**What I need from you**

1. **The API's subject slugs:** which API, which version or revision, and where the official slug list or schema lives (OpenAPI spec, enum, endpoint response, docs).
2. **The partner tool's taxonomy:** which tool, which taxonomy version, and where its official definition lives.
3. **How you'll use them together:** for example, tagging partner content with your slugs, filtering the partner's catalogue by your subjects, or reporting across both. Also say who it's for and over what time period. Whether they're "compatible" depends on this.
4. **Any existing crosswalk or mapping** between the two, if one exists.

A path, a URL or pasted excerpts is enough for each.

**What I'll check once I have them**

This is a translation from one set of subject labels to another, so the checks are about whether meaning survives, not just format. Matching strings (`maths` = `maths`) doesn't mean matching subjects. The cases I'll test:

- **Same name, different scope:** for example, "science" covers combined science on one side and is split into biology, chemistry and physics on the other.
- **One-to-many and many-to-one:** what happens to a slug with no equivalent, or one that maps to several categories. Does it get rejected, fall into a catch-all, or get silently dropped?
- **Different context:** slugs scoped by key stage, phase or exam board on one side, and a flat list on the other.
- **Version mismatch:** a slug added, renamed or retired on one side while the other doesn't change. Neither side may promise its labels stay stable.
- **Two-way trips:** a slug converted to the partner's category and back doesn't come out as the same slug.
- **Who owns the mapping:** if neither party maintains it, any drift goes unnoticed.

**What you'll get back**

A short write-up of the connection. It will say what each side guarantees and what the other side assumes, and whether they fit: yes, yes under stated conditions, no, or can't tell from what's available. It will list the cases above with their results, the evidence that's missing, and any gap in either side's own definition that needs fixing there.
