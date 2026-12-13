/**
 * Fixture surface for the mcp-conformance tests. The committed artefacts ARE
 * the primary fixtures, loaded and pinned at their canonical paths rather
 * than copied into test files: json-summary reports from the installed
 * mcpjam run against a closed localhost port (no server contact, every
 * vendor field present), the retained 2026-07-26 alpha observations, and
 * baselines in the current format seeded from the closed-port captures
 * under `fixtures/baselines/`.
 * Lives in `test-helpers/` per the no-real-io-in-tests structural allowlist:
 * real IO performed on behalf of tests belongs on a helper surface, not on
 * the `.test.ts` import surface.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { isJsonObject } from '../../../src/core/json.js';
import { baselineSchema, type Baseline } from '../../../src/mcp-conformance/baseline-schema.js';
import {
  mcpjamReportSchema,
  type McpjamReport,
} from '../../../src/mcp-conformance/report-schema.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(HERE, '..', 'fixtures');
const BASELINES = join(FIXTURES, 'baselines');

export function loadFixtureRaw(name: string): string {
  return readFileSync(join(FIXTURES, name), 'utf8');
}

export function loadFixture(name: string): McpjamReport {
  return mcpjamReportSchema.parse(JSON.parse(loadFixtureRaw(name)));
}

export function loadBaseline(name: string): Baseline {
  return baselineSchema.parse(JSON.parse(readFileSync(join(BASELINES, name), 'utf8')));
}

/** Deep, typed clone for in-test mutation of expected-check maps. */
export function cloneBaseline(baseline: Baseline): Baseline {
  return structuredClone(baseline);
}

/** Re-serialise a raw fixture with its reporter schemaVersion overwritten. */
export function rawWithSchemaVersion(raw: string, version: number): string {
  const doc: unknown = JSON.parse(raw);
  if (!isJsonObject(doc)) {
    // Throw-guard, never a silent fallback: a non-object fixture root means
    // the override could not apply, and returning `raw` unchanged would let
    // the consuming test assert against an unmutated document.
    throw new Error('rawWithSchemaVersion: fixture root is not a JSON object');
  }
  return JSON.stringify({ ...doc, schemaVersion: version });
}

/**
 * Re-serialise a raw fixture with top-level fields patched (a field patched
 * to `undefined` is dropped by serialisation): the boundary schema is
 * exercised on the vendor's own bytes plus one named change, never on a
 * hand-built twin of the report.
 */
export function rawWithTopLevel<P>(raw: string, patch: P): string {
  const doc: unknown = JSON.parse(raw);
  if (!isJsonObject(doc)) {
    throw new Error('rawWithTopLevel: fixture root is not a JSON object');
  }
  return JSON.stringify(Object.assign({}, doc, patch));
}

/** Parse a raw (possibly patched) fixture through the strict report schema. */
export function parseReport(raw: string): McpjamReport {
  return mcpjamReportSchema.parse(JSON.parse(raw));
}
