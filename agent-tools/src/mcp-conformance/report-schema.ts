/**
 * The MCPJam `--reporter json-summary` report schema family for
 * `agent-tools mcp-conformance` (MCP-189): the case, group, score, profile
 * and advisory schemas and the report document schema, each type as
 * `z.infer`. Split from `types.ts` (which keeps the wrapper's own run
 * shapes) as `baseline-schema.ts` is, so each boundary concern stays one
 * readable module. Every field the installed mcpjam writes is named and
 * typed; an unnamed field is refused at the parse boundary.
 */
import { z } from 'zod';

/** The check/step statuses MCPJam's json-summary reporter emits. */
const mcpjamCaseStatusSchema = z.enum(['passed', 'failed', 'skipped']);

/**
 * The vendor's three-value run outcome: `failed` when any check failed,
 * else `incomplete` when a check could not run (or nothing ran), else
 * `passed`. Report data and a baseline pin, never the wrapper's verdict.
 */
export const mcpjamOutcomeSchema = z.enum(['passed', 'failed', 'incomplete']);
export type McpjamOutcome = z.infer<typeof mcpjamOutcomeSchema>;

/**
 * Why a skipped check produced no verdict: `not-applicable` left nothing
 * unverified; `could-not-run` means an obligation went untested.
 */
export const mcpjamSkipReasonSchema = z.enum(['not-applicable', 'could-not-run']);
export type McpjamSkipReason = z.infer<typeof mcpjamSkipReasonSchema>;

/**
 * One check (protocol/apps suites) or flow step (oauth suite) in a
 * json-summary report. `details` stays `unknown`: the wrapper never
 * consumes it, and pinning vendor-internal diagnostics would make the
 * boundary brittle for no verdict value. `pending` marks a check that ran
 * but that the active conformance profile does not score yet.
 */
const mcpjamCaseSchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    category: z.string(),
    status: mcpjamCaseStatusSchema,
    skipReason: mcpjamSkipReasonSchema.optional(),
    pending: z.boolean().optional(),
    durationMs: z.number(),
    description: z.string().optional(),
    error: z.string().optional(),
    details: z.unknown().optional(),
    output: z.string().optional(),
  })
  .strict();

/** One suite group in a json-summary report. */
const mcpjamGroupSchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    target: z.string(),
    passed: z.boolean(),
    durationMs: z.number(),
    summary: z.string().optional(),
    cases: z.array(mcpjamCaseSchema),
  })
  .strict();

const countSchema = z.number().int().nonnegative();

/**
 * The vendor's 0–100 score and its counts, derived entirely from the checks
 * the baseline already compares — carried as report data only, so the
 * verdict never counts a check twice.
 */
const mcpjamScoreSchema = z
  .object({
    score: z.number().nullable(),
    outcome: mcpjamOutcomeSchema,
    applicable: countSchema,
    passed: countSchema,
    failed: countSchema,
    couldNotRun: countSchema,
    notApplicable: countSchema,
    pending: countSchema,
    advisories: z.array(
      z.object({ id: z.string().min(1), tier: z.enum(['should', 'may']) }).strict(),
    ),
    advicePointsLost: z.number(),
    protocolVersion: z.string().optional(),
  })
  .strict();

/**
 * Which question set a run asked and which checker build asked it. Two
 * scores from different profile ids or versions are not the same
 * measurement, so a baseline pins the id, version and manifest digest.
 */
const mcpjamProfileSchema = z
  .object({
    profileId: z.enum(['mcp-protocol', 'mcp-tasks']),
    profileVersion: z.string().min(1),
    manifestDigest: z.string().min(1),
    checkerVersion: z.string().min(1),
    protocolVersion: z.string().optional(),
    extensionVersions: z.record(z.string(), z.string()).optional(),
    schemaDigest: z.string().optional(),
    pendingCheckIds: z.array(z.string().min(1)),
  })
  .strict();

/** A SHOULD/MAY the run checked and the server already meets (report data). */
const mcpjamPassedAdvisorySchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    group: z.string(),
    status: z.string(),
  })
  .strict();

/** An ungraded statement the vendor raised during the run (report data). */
const mcpjamReportAdvisorySchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    group: z.string(),
    kind: z.string(),
    status: z.string(),
    message: z.string().optional(),
    details: z.unknown().optional(),
  })
  .strict();

/**
 * The MCPJam `--reporter json-summary` document. `schemaVersion` is pinned
 * as a literal: a reporter schema bump must fail loudly at the parse
 * boundary, never half-match (strict validation at the boundary). Every
 * field the vendor writes is named and typed; an unnamed field is refused.
 */
export const mcpjamReportSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.string().min(1),
    name: z.string(),
    passed: z.boolean(),
    outcome: mcpjamOutcomeSchema.optional(),
    incompleteReason: z.string().optional(),
    score: mcpjamScoreSchema.optional(),
    profile: mcpjamProfileSchema.optional(),
    advisories: z.array(mcpjamReportAdvisorySchema).optional(),
    passedAdvisories: z.array(mcpjamPassedAdvisorySchema).optional(),
    durationMs: z.number(),
    groups: z.array(mcpjamGroupSchema).min(1),
  })
  .strict()
  // EVERY group must carry a case, not merely some group. Comparison flattens
  // groups into an id-keyed case map and never reads `group.passed`, so a
  // group that failed at setup and emitted zero cases would vanish from the
  // verdict entirely — while the SAME group emitting even one case would fire
  // `novel-check` loudly. That asymmetry puts the hole in the drift tripwire
  // exactly where the vendor fails hardest, so an empty group fails here at
  // the parse boundary instead. Subsumes the zero-cases-everywhere case.
  .refine((report) => report.groups.every((group) => group.cases.length > 0), {
    error: 'every json-summary group must contain at least one check case',
  });

export type McpjamCase = z.infer<typeof mcpjamCaseSchema>;
export type McpjamReport = z.infer<typeof mcpjamReportSchema>;
export type McpjamScore = z.infer<typeof mcpjamScoreSchema>;
export type McpjamProfile = z.infer<typeof mcpjamProfileSchema>;
export type McpjamReportAdvisory = z.infer<typeof mcpjamReportAdvisorySchema>;

/**
 * A report's outcome by the vendor's documented rule: the stated `outcome`,
 * or — when the report carries none — `passed` when the report passed and
 * `failed` otherwise. A report carries no `outcome` when it predates the
 * field, or when it is a single OAuth flow that was not applicable (a server
 * that needs no sign-in); `passed` is read only in that case.
 */
export function reportOutcome(report: McpjamReport): McpjamOutcome {
  return report.outcome ?? (report.passed ? 'passed' : 'failed');
}
