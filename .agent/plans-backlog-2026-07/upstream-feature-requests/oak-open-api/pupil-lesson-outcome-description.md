# `pupilLessonOutcome` carries the misconception-response description

**Upstream**: `oak-openapi` (Oak Open Curriculum API). Canonical intake: the
`oak-openapi` `docs/requests/` folder. **Do not edit `oak-openapi` from this
repo.**
**Status**: open (recorded here; not handed over)
**Priority**: low (documentation only: the field's values are correct, but its
description tells every reader of the spec and the generated SDK something false)
**Affected**: the `pupilLessonOutcome` property of `LessonSummaryResponseSchema`,
returned by `GET /lessons/{lesson}/summary`; every consumer that reads
descriptions from the spec.

## Problem

`pupilLessonOutcome` is the outcome a pupil is expected to reach by the end of
the lesson, but the spec describes it as "Suggested teacher response to a common
misconception". That text is the description of `response` in the item schema of
`misconceptionsAndCommonMistakes`, the property defined just before it, and
does not fit the field it is attached to.

## Evidence

From the schema cache,
`packages/sdks/oak-sdk-codegen/schema-cache/api-schema-original.json` (spec
`0.7.0-3b4b01e6a7677713b21d997f2c20d42b86ff9b46`):

```json
"pupilLessonOutcome": {
  "description": "Suggested teacher response to a common misconception",
  "example": "I can use software to draw and modify vector shapes.",
  "type": "string"
}
```

- The wrong description appears once on `pupilLessonOutcome`, at
  `components.schemas.LessonSummaryResponseSchema.properties`; that schema is
  referenced only by `GET /lessons/{lesson}/summary`. The same text appears once
  more, correctly, on `misconceptionsAndCommonMistakes[].response`.
- The field's own example ("I can …") is an outcome statement, not a response
  to a misconception.
- The bulk download schema (`apps/oak-search-cli/bulk-downloads/schema.json`)
  describes the same field correctly: "Expected lesson outcome for pupils."

The description reaches these generated surfaces in
`packages/sdks/oak-sdk-codegen/src/types/generated/`:

- `api-schema/api-paths-types.ts`: the JSDoc on `pupilLessonOutcome?: string`;
- `api-schema/api-schema-base.ts`, `api-schema/api-schema-sdk.json` and
  `api-schema/api-schema-original.json`: the schema property;
- `api-schema/response-map.ts`: the JSON Schema for
  `getLessons-getLesson:200`, which the `get-lessons-summary` tool descriptor
  carries as `toolOutputJsonSchema`.

The Zod schemas (`zod/curriculumZodSchemas.ts`,
`pupilLessonOutcome: z.string().optional()`) carry no description, and the MCP tool's own
description text does not repeat the error.

## Suggested approach

Upstream: describe the field as the outcome a pupil is expected to reach by the
end of the lesson (for example "The outcome a pupil is expected to reach by the
end of the lesson, as an 'I can' statement").

Locally, if needed: the existing correction layer,
`code-generation/typegen/mcp-tools/parts/param-description-overrides.ts`, is
keyed by `{path}:{paramName}` and applied only to the MCP tools' path and query
parameter metadata, so it cannot reach a response field. A local correction
would be a response-property counterpart beside `decorateOakUrls` in
`createOpenCurriculumSchema` (`code-generation/schema-separation-core.ts`),
whose `sdk` schema every generator consumes while `api-schema-original.json`
stays verbatim upstream, keyed by component schema and property and guarded by the
same kind of removal-condition test against the schema cache, so that it fires
when upstream changes the wording (`packages/sdks/oak-sdk-codegen/README.md`,
"Expect the correction-layer tripwires to fire").

## Impact

Correct descriptions in the spec, the generated SDK types and the JSON Schemas
that agents and developers read for the lesson summary. **Backwards
compatibility**: none affected; only a description string changes.
