---
fitness_line_target: 150
fitness_line_limit: 200
fitness_char_limit: 12000
fitness_line_length: 100
split_strategy: 'Extract detailed gotcha collections to a companion gotchas file; keep principles and patterns here'
---

# TypeScript Practice

## Compiler-time Types and Runtime Validation

Operationalises
[principles.md § Compiler Time Types and Runtime Validation][principle-types].

[principle-types]: ../../.agent/directives/principles.md#compiler-time-types-and-runtime-validation

- **No type widening or destruction** — never use widening casts
  (`as SomeType`), `any`, `!`, `Record<string, unknown>`,
  `{ [key: string]: unknown }`, `Object.*` methods, `Reflect.*`
  methods, `isObject` type predicates, `z.unknown()` where a
  concrete schema exists, `z.record(z.string(), z.unknown())`,
  or hand-crafted Zod schemas that duplicate generated shapes.
  `as const` and `satisfies SomeType` are permitted because they
  tighten compile-time information instead of disabling it.
  (Operationalises
  [ADR-034](../architecture/architectural-decisions/034-system-boundaries-and-type-assertions.md)
  and
  [ADR-038](../architecture/architectural-decisions/038-compilation-time-revolution.md).)
- **`unknown` is type destruction** — `unknown`, `z.unknown()`, and
  `Record<string, unknown>` erase structural type information.
  They are permitted only at named external boundaries and are
  forbidden as stand-ins for known shapes. See §The `unknown`
  Boundary Exception and the Preservation Test below.
- **Preserve type information — no widening, ever** — the type flow is
  `external input → validation → known types → strictly typed system`. The ONLY
  function that takes `unknown` (or otherwise-untyped) input is the boundary
  validator, which narrows to known types; **past that boundary nothing widens**.
  Never widen literal types into broad annotations such as `string` or `number`
  — including a `Set<string>` or a `readonly string[]` view over an
  `as const`-derived value to make a lookup type-check. Widening is information
  loss and a deferred bug. Let information flow from `as const` data structures
  through to use sites. **Any widening is an immediate stop-and-reassess trigger**:
  trace to the exact domain type — the strict cure is almost always the precise
  union (e.g. `Set<DeclaredPhase>`), or a zero-widening membership check
  (`ids.some((id) => id === value)`), never a `string` view.
- **Single source of truth for types** — define each type once,
  preferably from the OpenAPI schema, generated SDK contract, or
  external library, then import it everywhere. Do not redefine later
  as an approximation.
- **Use library types directly where possible** — do not invent a
  local type when a package exports the type you need.
- **Prefer library-native error and response types** — when parsing
  third-party SDK outputs, use official exported types and error
  classes first; introduce local shapes only when the library does
  not expose what is needed.
- **Validate external signals** — parse and validate API responses,
  file reads, SSE messages, WebSocket payloads, and other external
  signals to the exact expected shape at the boundary. Official SDKs
  count as validation; use Zod where appropriate. Once validated, use
  the validated type throughout the trusted zone. See
  `.agent/rules/strict-validation-at-boundary.md`.
- **Type imports must be labelled with `type`** — use
  `import type { Type } from 'package'` or
  `import { type Type } from 'package'`.
- **Avoid type-alias entropy** — do not introduce aliases that merely
  rename an existing generated, library, or well-named local type.
  Good naming and direct imports keep the concept graph smaller.

## Our Type Definitions: The Constant-Type-Predicate Pattern

The foundational type pattern in this codebase, used 30+ times in the
generated type infrastructure. See
[ADR-153](../architecture/architectural-decisions/153-constant-type-predicate-pattern.md)
for the full specification, decision tree, and common
violations.

1. Define runtime constants with `as const`
2. Derive strict types with `typeof ... [number]`
3. Create type predicate functions backed by honest runtime checks
4. Optionally use `satisfies` to prove interface compliance without
   losing literal types

### Example

```typescript
const ALLOWED_COLORS = ['red', 'green', 'blue'] as const;
type AllowedColor = (typeof ALLOWED_COLORS)[number];

function isAllowedColor(color: string): color is AllowedColor {
  // Zero-widening membership: narrow by equality over the exactly-typed constant.
  return ALLOWED_COLORS.some((allowed) => allowed === color);
}
// Forbidden: a `readonly string[]` view or `new Set<string>(ALLOWED_COLORS).has(color)`
// — both widen the constant's literal type to `string`. Widening anywhere is forbidden,
// even when scoped to a lookup; `.some((x) => x === value)` needs no widening.
```

## Zod v4 Patterns

- `ZodIssue` is deprecated — derive the type via
  `ZodError['issues'][number]` (a stable structural alternative that
  avoids coupling to the `$`-prefixed core naming convention).
- `.passthrough()` is deprecated — use `.loose()` on existing schemas
  or `z.looseObject()` for new definitions.
- Shared Zod schemas are opt-in contracts: define fields as required
  in the schema, consumers use `.partial()` for optionality. This
  preserves contract semantics: "if you use this capability, you must
  satisfy these fields."

## Preserving Type Information

### Spread with Optional Properties

Spread with optional properties widens types:
`{ ...defaults, ...overrides }` where
`overrides.prop?: T` yields `prop: T | undefined`
even when `defaults.prop: T`. Fix with explicit
property resolution using `??` or a typed merge
helper.

### Derive Types from Generated Contracts

Use indexed access on generated contracts rather than modifying generators:

```typescript
type ToolAnnotations = NonNullable<ContractDescriptor['annotations']>;
```

This avoids modifying generators while maintaining type
unification. Use a bottom contract to extract invariant
structural properties.

A hand-restated projection of a generated type is a **shadow schema** —
it drifts silently when the contract evolves. When a consumer needs a
narrowed view of an SDK type, derive it
(`Partial<Pick<SdkType, 'fieldA' | 'fieldB'>>`), never re-declare the
fields by hand; deriving keeps the consumable shape identical and turns
contract drift into a compile error. Verify field shapes against the
GENERATED schema, not a handoff note — a relayed note once mis-stated
`keyLearningPoints` as strings when the schema carries objects
(worked instance 2026-07-01).

### Discriminated Unions

For discriminated unions of
`readonly string[] | { excludes: readonly string[] }`,
use `'excludes' in value` (property check) not
`Array.isArray(value)`. `Array.isArray` narrows to
`string[]` but leaves the else branch still containing
both union members.

### The `unknown` Boundary Exception and the Preservation Test

Operationalises
[ADR-034](../architecture/architectural-decisions/034-system-boundaries-and-type-assertions.md)
and
[ADR-038](../architecture/architectural-decisions/038-compilation-time-revolution.md).
`unknown`, `z.unknown()`, and `Record<string, unknown>` erase
structural type information; they are forbidden except at named
boundaries.

Permitted: a function parameter at an incoming external boundary
from a third-party system, where the data genuinely has no known
shape yet; and `z.unknown()` only when the upstream schema
genuinely declares no structure (e.g. polymorphic aggregation
buckets from Elasticsearch).

Forbidden: replacing a concrete type with `unknown` to avoid a
type error; `z.unknown()` where a concrete Zod schema exists or
can be generated; `z.record(z.string(), z.unknown())` as a
stand-in for a known object shape; hand-crafting a Zod schema
that approximates a generated shape (the shadow-schema paragraph
above).

**The preservation test.** If the type information exists
anywhere in the pipeline — the OpenAPI spec, the generated types,
a library's exported types — it MUST be preserved. The test runs
on the proposed change: can the type be sourced from the schema
or library? If yes, sourcing it is mandatory; using `unknown` in
its place is forbidden.

The narrowing operators `as const` and `satisfies SomeType`
operate at compile time without widening; they tighten types
rather than disable them, and are off-topic here — they are not
type destruction. When using external libraries, prefer official
library types and error classes over local `*Like` shapes.

### The `process.env` Boundary Exception

`Record<string, string | undefined>` is acceptable at
the `process.env` entry boundary — the key space is
genuinely unbounded. Zod validation immediately narrows
it. This is the correct exception to "Record is too
generic."

## Error Handling Types

Functions that can fail return `Result<T, E>` from `@oaknational/result`,
not thrown exceptions. Error types must be specific, not `Error` or
`unknown`. See `.agent/directives/principles.md` §Handle All Cases
Explicitly.

## Interface Segregation for Testability

When test fakes cannot satisfy a complex generated type
without `as`, extract a narrowed interface containing
only the fields consumed by the code under test. This
eliminates assertion pressure at source rather than
working around it. See
[ADR-078](../architecture/architectural-decisions/078-dependency-injection-for-testability.md).

## Compile-Time Validation Patterns

### `as const satisfies T`

`as const satisfies T` is the gold standard for data that must be both
a literal type and structurally valid. `as const` alone preserves
literals but skips structural checks; `satisfies` alone checks
structure but widens literals. Combined, you get both.

```typescript
const c = { name: 'search' } as const satisfies { name: string };
// type: { readonly name: 'search' } — literal preserved + structural check
```

### Type Predicate Stubs

With `noUnusedParameters`, `() => false` will not
compile as a type predicate stub. Use the parameter
in the body:

```typescript
(v: unknown): v is T => typeof v === 'string' && v === '__never__';
```

### Compile-Time Type Assertions

Compile-time type assertions (e.g. `AssertNoX<T>`)
are inert unless the resulting type is consumed in a
binding or type path. Always bind the assertion result.

## Writing TSDoc

Read `tsdoc.json`, the Document Everywhere section of
[`principles.md`](../../.agent/directives/principles.md), and the TSDoc
Compliance section of the [tooling reference](../engineering/tooling.md)
before changing documentation. The
[`documentation-hygiene`](../../.agent/rules/documentation-hygiene.md) rule
holds the presence expectation. Read
[`testing-strategy.md`](../../.agent/directives/testing-strategy.md) as well
when the behaviour documented is test-facing.

This applies when you add or change a public TypeScript API, fix a
`tsdoc/syntax` warning or a TypeDoc issue, refactor code whose intent,
constraints or trade-offs are not obvious, or update a workspace README or
an ADR beside a code change.

### Where each explanation lives

- **TSDoc** explains API shape, intent, invariants, examples and
  cross-references, close to the code.
- **A workspace `README.md`** explains how to use or operate the workspace.
- **An ADR** captures a significant architectural decision or a boundary
  change.

Put each concern in its one home and link across the three. The same
explanation never appears in two of them.

### Checklist

1. Remove non-TSDoc tags such as `@module`.
2. Replace stale names in TSDoc when a symbol or a concept is renamed.
3. Check whether the code change also needs a README or an ADR update.
4. For a non-trivial public API, document `@param` and `@returns`, and add
   an `@example` where it helps a caller.
5. Run the lint and docs gates after editing.

## Common Type Gotchas

See [typescript-gotchas.md](./typescript-gotchas.md) for the
full collection of TypeScript and tooling quirks (runtime
value typing, lint interactions, ESLint patterns, collation,
test doubles).
