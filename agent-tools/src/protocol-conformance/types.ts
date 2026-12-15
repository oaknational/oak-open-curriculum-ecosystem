/**
 * WS0c — the protocol-conformance self-report.
 *
 * "Speaks the protocol" is recomputable, never asserted: this module
 * RECOMPUTES the repository's tier from artefacts and gates on every run and
 * compares it against the tier floor the repository declares in
 * `.agent/practice-core/protocol.json` (a five-item floor and a tier ladder).
 */

export type ProtocolTier = 'none' | 'tier-0' | 'tier-1';

type ProtocolTierFloor = Exclude<ProtocolTier, 'none'>;

export interface ProtocolDeclaration {
  readonly schema_version: string;
  readonly protocol_version: string;
  readonly tier_floor: ProtocolTierFloor;
  readonly extensions: readonly string[];
}

export interface ConformanceFailure {
  readonly item: string;
  readonly tier: ProtocolTierFloor;
  readonly message: string;
  readonly evidence: readonly string[];
}

export interface ConformanceReport {
  readonly protocol_version: string;
  readonly tier: ProtocolTier;
  readonly extensions: readonly string[];
  readonly failures: readonly ConformanceFailure[];
}

/**
 * Read-only IO seam over the estate. Repo-relative paths except
 * `absoluteDirectoryExists`, which exists solely for the
 * `PRACTICE_COORDINATION_HOME` resolution leg (an absolute path by
 * definition) and carries directory semantics — a file at the probed
 * path does not resolve, matching the real resolver's probe.
 */
export interface ConformanceIo {
  readonly fileExists: (relPath: string) => boolean;
  readonly readTextFile: (relPath: string) => string | undefined;
  readonly listDir: (relPath: string) => readonly string[] | undefined;
  readonly absoluteDirectoryExists: (path: string) => boolean;
  readonly env: Readonly<Record<string, string | undefined>>;
}
