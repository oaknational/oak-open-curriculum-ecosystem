/**
 * Whether a workspace dependency's built `dist` is older than what it is built
 * from, so that the install bootstrap must build it again.
 *
 * Pure: the filesystem is reached through a seam, which
 * `bootstrap-helpers-io.ts` binds to `node:fs`.
 *
 * @packageDocumentation
 */
import path from 'node:path';

/** One directory entry: its name and whether it is itself a directory. */
export interface WorkspaceDepDirEntry {
  readonly name: string;
  readonly isDirectory: boolean;
}

/**
 * Minimal filesystem seam for the staleness decision, injected so both the
 * decision AND its recursive source walk stay pure functions testable with a
 * fake (ADR-078). The primitives are deliberately thin — a single mtime, a
 * directory existence check, and one non-recursive directory listing — so the
 * production binding in `bootstrap-helpers-io.ts` is only `node:fs` wiring with
 * no branching logic worth a real-IO test. Mirrors the `WatcherStalenessIo`
 * split.
 */
export interface WorkspaceDepFsIo {
  /** mtime (ms since the epoch) of a file, or the literal `'missing'` when it is absent. */
  readonly statMtimeMs: (filePath: string) => number | 'missing';
  /** Whether `dir` exists as a directory. */
  readonly dirExists: (dir: string) => boolean;
  /** The immediate entries of `dir` (not recursive); the caller recurses on directories. */
  readonly readDirEntries: (dir: string) => readonly WorkspaceDepDirEntry[];
}

/**
 * Newest file mtime (ms since the epoch) anywhere under `dir`, walked
 * recursively through the seam, or `-Infinity` when `dir` is absent or holds no
 * readable files. A listed entry that has since vanished (`statMtimeMs` reads
 * `'missing'`) is skipped rather than treated as newest, and so is an entry
 * directly in `dir` whose name is in `passedOver`.
 */
function newestFileMtimeMs(
  dir: string,
  io: WorkspaceDepFsIo,
  passedOver: ReadonlySet<string> = new Set(),
): number {
  if (!io.dirExists(dir)) {
    return -Infinity;
  }
  const mtimesMs = io
    .readDirEntries(dir)
    .filter(({ name }) => !passedOver.has(name))
    .map(({ name, isDirectory }) => {
      const entryPath = path.join(dir, name);
      return isDirectory ? newestFileMtimeMs(entryPath, io) : presentMtimeMs(entryPath, io);
    });
  return Math.max(-Infinity, ...mtimesMs);
}

/** A file's mtime, or `-Infinity`, which is newer than nothing, when the file is absent. */
function presentMtimeMs(filePath: string, io: WorkspaceDepFsIo): number {
  const mtimeMs = io.statMtimeMs(filePath);
  return mtimeMs === 'missing' ? -Infinity : mtimeMs;
}

/** Build-config inputs whose change must rebuild a dep exactly as a src change does. */
const BUILD_CONFIG_INPUTS = ['package.json', 'tsup.config.ts', 'tsconfig.build.json'] as const;

/** What installs, builds and test runs write at a package's root: no source, and newer than `dist`. */
const WRITTEN_BY_TOOLS: ReadonlySet<string> = new Set([
  'dist',
  'node_modules',
  '.turbo',
  'coverage',
  'reports',
  '.stryker-tmp',
]);

/**
 * Decide whether a leaf workspace dep's built `dist` is stale relative to its
 * inputs — i.e. whether the install bootstrap must rebuild it.
 *
 * `buildWorkspaceDep` must rebuild whenever the source has changed since the
 * last build, not merely when `dist` is absent. A warm checkout that pulls new
 * leaf-package source (new exports) over an existing `dist` would otherwise keep
 * the stale `dist`; agent-tools' own `tsc` then fails to compile against the
 * out-of-date `.d.ts`, bricking the fail-open PreToolUse Bash guard that imports
 * `agent-tools/dist` (MCP-472; the "freshness != liveness" class). Fresh
 * checkouts escape the original bug because `dist` is absent and so build.
 *
 * Stale when any witness dist artifact is missing, or the newest input —
 * any file under `src/`, or in a package that has no `src/` any file but what
 * tools write there, or a present build-config input (`package.json`, which can
 * hold tsup's options, `tsup.config.ts`, `tsconfig.build.json`) — is strictly
 * newer than the oldest present witness artifact. The
 * witnesses are per-dep: each dep names one bundler output and one declaration
 * output from its own `dist` (a leaf package's `index.js` + `index.d.ts`; a
 * no-barrel config package's named entries), so the decision proves both build
 * steps ran without assuming a barrel the package does not ship. The oldest
 * witness is the reference so that a single out-of-date artifact (e.g. a stale
 * `.d.ts`) still forces a rebuild; the strict comparison means a freshly built
 * `dist` (written after its sources) is never treated as stale, so a warm
 * checkout with unchanged source still skips.
 *
 * @param depDir - Absolute path to the workspace dep directory (holds `dist/` and the source).
 * @param distArtifacts - The dep's witness artifact names, relative to its `dist/`.
 * @param io - The filesystem seam supplying mtimes and the source directory walk.
 * @returns `true` when a rebuild is required, `false` when the built `dist` is current.
 */
export function workspaceDepDistIsStale(
  depDir: string,
  distArtifacts: readonly string[],
  io: WorkspaceDepFsIo,
): boolean {
  const distArtifactMtimesMs: number[] = [];
  for (const artifact of distArtifacts) {
    const mtimeMs = io.statMtimeMs(path.join(depDir, 'dist', artifact));
    if (mtimeMs === 'missing') {
      return true;
    }
    distArtifactMtimesMs.push(mtimeMs);
  }
  const oldestDistMtimeMs = Math.min(...distArtifactMtimesMs);
  // Build configuration shapes the outputs as much as source does: a warm
  // pull changing only tsup.config.ts or tsconfig.build.json must rebuild,
  // or the witness artifacts stay newer than every source and stale dist
  // ships (Copilot round, 2026-08-10 — the warm-pull sibling of MCP-472).
  const buildConfigMtimesMs = BUILD_CONFIG_INPUTS.map((name) =>
    presentMtimeMs(path.join(depDir, name), io),
  );
  const srcDir = path.join(depDir, 'src');
  const newestSourceMtimeMs = io.dirExists(srcDir)
    ? newestFileMtimeMs(srcDir, io)
    : newestFileMtimeMs(depDir, io, WRITTEN_BY_TOOLS);
  return Math.max(newestSourceMtimeMs, ...buildConfigMtimesMs) > oldestDistMtimeMs;
}
