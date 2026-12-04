# Rule declarations

A canonical rule under `.agent/rules/` declares how it is loaded and what it is for in its
frontmatter (`classification`, `description`, `trigger`, `globs`). The declaration is the one
source for the rules index and the Claude and `.agents` adapters (`compute-dont-hope`):
`pnpm portability:fix` renders them from it and `pnpm portability:check` recomputes them byte
for byte, so none is ever edited by hand. This module owns the declaration shape, its reader
and the renderers; the validator leg and its drift check live in `validators/portability/`.

- [`rule-declaration.ts`](rule-declaration.ts) — the closed declaration shape;
  [`read-rule-declaration.ts`](read-rule-declaration.ts) reads it from a rule's frontmatter.
- [`render-rule-projections.ts`](render-rule-projections.ts) — the index and the two
  adapters as pure functions of the declarations, each platform's documented shape. The
  portability validator's `rule-projection-validation.ts` wires them into
  `portability:check` and `portability:fix`, over its drift check
  ([`validators/portability/projection-drift.ts`](../validators/portability/projection-drift.ts)).
- [`rule-name.ts`](rule-name.ts) — the name boundary: a rule is addressed by its basename
  alone, checked before any rule path is built, and names compare in code-unit order so the
  rendered index is the same bytes on every machine.
- [`frontmatter-lines.ts`](frontmatter-lines.ts) — the fence line a frontmatter block opens
  and closes with, shared with the sub-agent declaration reader.

The running estate never reads the projections back: a rule's frontmatter is written by hand
and every projection is an output.
