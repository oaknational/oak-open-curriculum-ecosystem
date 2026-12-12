/**
 * The filesystem reading of `packages/foundations` that the pure policy in
 * `foundations-composition.ts` checks. The filesystem is injected (ADR-078),
 * with the lstat semantics of `boundary-tier-reader.ts`, so the reading is
 * proven with an in-memory fake.
 *
 * Each workspace's level and units come from its own `package.json`; the
 * imports come from its production source, every form TypeScript reads as
 * naming a module (static, type-only, re-export, `import()` types and calls,
 * `require`, triple-slash references).
 */
import { join } from 'node:path';

import ts from 'typescript';
import { z } from 'zod';

import type { TierDirent, TierFileSystem } from './boundary-tier-reader.js';
import type {
  FoundationsDirectory,
  FoundationsReading,
  FoundationsSourceFile,
  FoundationsWorkspace,
} from './foundations-composition.js';

const FoundationsManifest = z.object({
  name: z.string(),
  workspaceClass: z.literal('capability-foundations'),
  capabilityFoundations: z.object({
    level: z.number(),
    units: z.record(z.string(), z.object({ kind: z.string() }).strict()),
  }),
});

const TRANSIENT_DIRECTORIES: ReadonlySet<string> = new Set(['node_modules', '.turbo']);

/** Files the foundations root admits beside its workspaces. Enumerated, never pattern-matched. */
const ADMITTED_ROOT_FILES: ReadonlySet<string> = new Set(['README.md']);

function isTransient(entry: TierDirent): boolean {
  return entry.name === '.DS_Store'
    ? entry.isFile
    : TRANSIENT_DIRECTORIES.has(entry.name) && entry.isDirectory;
}

/** Every module a TypeScript source names, in source order. */
export function moduleSpecifiers(sourceText: string): string[] {
  const read = ts.preProcessFile(sourceText, true, true);
  return [...read.referencedFiles, ...read.typeReferenceDirectives, ...read.importedFiles].map(
    (reference) => reference.fileName,
  );
}

interface SourceTree {
  readonly directories: FoundationsDirectory[];
  readonly sourceFiles: FoundationsSourceFile[];
  readonly symlinks: string[];
}

function walkSource(fileSystem: TierFileSystem, dir: string, path: string, tree: SourceTree): void {
  const entries = fileSystem.readDir(dir).filter((entry) => !isTransient(entry));
  const fileNames = entries.filter((entry) => entry.isFile).map((entry) => entry.name);
  tree.directories.push({ path, fileNames });
  for (const entry of entries) {
    const entryPath = path === '' ? entry.name : `${path}/${entry.name}`;
    if (entry.isSymbolicLink) {
      tree.symlinks.push(entryPath);
    } else if (entry.isDirectory) {
      walkSource(fileSystem, join(dir, entry.name), entryPath, tree);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      const text = fileSystem.readTextFile(join(dir, entry.name));
      tree.sourceFiles.push({ path: entryPath, specifiers: moduleSpecifiers(text) });
    }
  }
}

type WorkspaceRead =
  | { readonly ok: true; readonly workspace: FoundationsWorkspace }
  | { readonly ok: false; readonly reason: string };

function readWorkspace(fileSystem: TierFileSystem, root: string, folder: string): WorkspaceRead {
  const dir = join(root, folder);
  const manifestPath = join(dir, 'package.json');
  if (fileSystem.classifyPath(manifestPath) !== 'file') {
    return { ok: false, reason: `${folder}: a workspace has a package.json` };
  }
  const parsed = FoundationsManifest.safeParse(JSON.parse(fileSystem.readTextFile(manifestPath)));
  if (!parsed.success) {
    return {
      ok: false,
      reason: `${folder}: package.json states no workspaceClass 'capability-foundations' with a level and units`,
    };
  }
  const srcDir = join(dir, 'src');
  if (fileSystem.classifyPath(srcDir) !== 'directory') {
    return { ok: false, reason: `${folder}: a workspace has a src/ directory` };
  }
  const tree: SourceTree = { directories: [], sourceFiles: [], symlinks: [] };
  walkSource(fileSystem, srcDir, '', tree);
  if (tree.symlinks.length > 0) {
    return {
      ok: false,
      reason: `${folder}: src/ holds symbolic links: ${tree.symlinks.join(', ')}`,
    };
  }
  const { name, capabilityFoundations } = parsed.data;
  return {
    ok: true,
    workspace: {
      folder,
      packageName: name,
      level: capabilityFoundations.level,
      units: Object.fromEntries(
        Object.entries(capabilityFoundations.units).map(([unit, declaration]) => [
          unit,
          declaration.kind,
        ]),
      ),
      unitFolders: fileSystem
        .readDir(srcDir)
        .filter((entry) => entry.isDirectory)
        .map((entry) => entry.name),
      sourceFiles: tree.sourceFiles,
      directories: tree.directories,
    },
  };
}

/**
 * Read every workspace under `root` (`packages/foundations`). A folder that
 * is absent reads as no workspaces; anything at the root that is not a
 * workspace directory is reported as unreadable, never skipped.
 */
export function readFoundations(fileSystem: TierFileSystem, root: string): FoundationsReading {
  if (fileSystem.classifyPath(root) === 'absent') {
    return { workspaces: [], unreadable: [] };
  }
  const workspaces: FoundationsWorkspace[] = [];
  const unreadable: string[] = [];
  for (const entry of fileSystem.readDir(root)) {
    if (isTransient(entry) || (entry.isFile && ADMITTED_ROOT_FILES.has(entry.name))) {
      continue;
    }
    if (!entry.isDirectory) {
      unreadable.push(
        `${entry.name}: every entry of packages/foundations is a workspace directory`,
      );
      continue;
    }
    const read = readWorkspace(fileSystem, root, entry.name);
    if (read.ok) {
      workspaces.push(read.workspace);
    } else {
      unreadable.push(read.reason);
    }
  }
  return { workspaces, unreadable };
}
