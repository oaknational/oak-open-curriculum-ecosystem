/**
 * Baseline loading for `agent-tools mcp-conformance` (MCP-189), behind an
 * injected reader seam so the load semantics are unit-testable without
 * filesystem access.
 *
 * The load outcome distinguishes the three states an operator must never
 * see conflated: ABSENT (no baseline file — the suite is verdict-less),
 * INVALID (a file exists but is unreadable, malformed JSON, rejects the
 * baseline schema, or self-declares a different suite/mode than it was
 * loaded for — the true cause is preserved verbatim), and LOADED.
 */
import { isErr } from '@oaknational/result';

import { parseWithSchema } from '../core/schema-parse.js';
import { baselineSchema, type Baseline } from './baseline-schema.js';
import { type BaselineLoadOutcome } from './io-port.js';
import { OAUTH_REGISTRATION } from './oauth-registration.js';
import { planRuns, runName } from './runner.js';
import {
  type ConformanceMode,
  type ConformanceRun,
  type ConformanceRunName,
  type ConformanceSuite,
} from './types.js';

/** What one baseline-file read yields at the seam. */
export type BaselineRead =
  | { readonly kind: 'ok'; readonly content: string }
  | { readonly kind: 'absent' }
  | { readonly kind: 'error'; readonly message: string };

/** Reader seam: fetch one baseline file's text by file name. */
export type BaselineReader = (fileName: string) => BaselineRead;

/**
 * Baseline file naming: the run name and the mode, and oauth baselines carry
 * the mode's registration strategy after the suite
 * (`protocol-2026-07-28-unattended.json`,
 * `oauth-preregistered-2025-11-25-unattended.json`,
 * `oauth-dcr-2025-11-25-attended.json`, `apps-attended.json`).
 */
export function baselineFileName(run: ConformanceRun, mode: ConformanceMode): string {
  const suitePart = run.suite === 'oauth' ? `oauth-${OAUTH_REGISTRATION[mode]}` : run.suite;
  const revisionPart = run.protocolVersion === null ? '' : `-${run.protocolVersion}`;
  return `${suitePart}${revisionPart}-${mode}.json`;
}

function loadOne(
  reader: BaselineReader,
  run: ConformanceRun,
  mode: ConformanceMode,
): BaselineLoadOutcome | undefined {
  const fileName = baselineFileName(run, mode);
  const read = reader(fileName);
  if (read.kind === 'absent') {
    return undefined;
  }
  if (read.kind === 'error') {
    return { kind: 'invalid', reason: `${fileName} could not be read: ${read.message}` };
  }
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(read.content);
  } catch (error) {
    return {
      kind: 'invalid',
      reason: `${fileName} is not valid JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }
  const parsed = parseWithSchema({
    label: `baseline ${fileName}`,
    schema: baselineSchema,
    value: parsedJson,
  });
  if (isErr(parsed)) {
    return { kind: 'invalid', reason: parsed.error.message };
  }
  const mislabelled = identityMismatch(fileName, parsed.value, run, mode);
  return mislabelled === undefined
    ? { kind: 'loaded', baseline: parsed.value }
    : { kind: 'invalid', reason: mislabelled };
}

/**
 * A structurally-valid file can still be the WRONG baseline — copied or
 * mislabelled into this name. Its self-declared identity must match the
 * (suite, protocol revision, mode) it was loaded for, or its verdicts are
 * for another run.
 */
function identityMismatch(
  fileName: string,
  declared: Baseline,
  run: ConformanceRun,
  mode: ConformanceMode,
): string | undefined {
  const same =
    declared.suite === run.suite &&
    declared.protocol_version === run.protocolVersion &&
    declared.mode === mode;
  return same
    ? undefined
    : `${fileName} declares suite "${declared.suite}" / protocol ${String(declared.protocol_version)} / mode "${declared.mode}" but was loaded for suite "${run.suite}" / protocol ${String(run.protocolVersion)} / mode "${mode}" — a mislabelled or copied baseline file`;
}

/** Load the baseline of every run the requested suites plan, through the reader seam. */
export function loadBaselines(input: {
  readonly reader: BaselineReader;
  readonly suites: readonly ConformanceSuite[];
  readonly mode: ConformanceMode;
}): Partial<Record<ConformanceRunName, BaselineLoadOutcome>> {
  const outcomes: Partial<Record<ConformanceRunName, BaselineLoadOutcome>> = {};
  for (const run of planRuns(input.suites)) {
    const outcome = loadOne(input.reader, run, input.mode);
    if (outcome !== undefined) {
      outcomes[runName(run)] = outcome;
    }
  }
  return outcomes;
}
