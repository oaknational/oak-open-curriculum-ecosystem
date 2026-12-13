/**
 * The rule of composition for `packages/foundations`, as a pure policy.
 *
 * Each subfolder of `packages/foundations` is a workspace that states, in
 * its `package.json`, one level and the kind of each of its units. A unit is
 * one folder of the workspace's `src/`. The rule, computed here from the
 * stated levels and the real imports, with no list kept by hand:
 *
 * - a unit's production code imports from its own folder (`./name.js`) and
 *   from the public entry of a workspace exactly one level below (its bare
 *   package name), and from nowhere else; a type-only import counts;
 * - a unit at level 1 imports from its own folder only;
 * - the workspace's public entry, `src/index.ts`, imports only from the
 *   folders of its declared units;
 * - every declared unit has a folder, and every folder is a declared unit;
 * - a directory under `src/` holds at most five TypeScript files and at
 *   most seven files of any kind.
 *
 * The filesystem reading that produces the input lives in
 * `foundations-reader.ts`; `scripts/validate-boundaries.ts` runs both in
 * the gate.
 */

/** The kinds a unit may state. Provisional words; nothing is enforced from a kind yet. */
const FOUNDATION_UNIT_KINDS: ReadonlySet<string> = new Set([
  'admission',
  'relation',
  'composition',
]);

/** The most TypeScript files, and the most files of any kind, one directory under `src/` holds. */
const FOUNDATION_DIRECTORY_LIMITS = { typeScriptFiles: 5, files: 7 } as const;

/** One production source file: its path under `src/`, `/`-separated, and every module it names. */
export interface FoundationsSourceFile {
  readonly path: string;
  readonly specifiers: readonly string[];
}

/** One directory under `src/`: its path under `src/` (`''` for `src/` itself) and its file names. */
export interface FoundationsDirectory {
  readonly path: string;
  readonly fileNames: readonly string[];
}

/** One workspace as read from disk. */
export interface FoundationsWorkspace {
  readonly folder: string;
  readonly packageName: string;
  readonly level: number;
  readonly units: Readonly<Record<string, string>>;
  readonly unitFolders: readonly string[];
  readonly sourceFiles: readonly FoundationsSourceFile[];
  readonly directories: readonly FoundationsDirectory[];
}

/** What the reader found: the workspaces it could read, and why it could not read the rest. */
export interface FoundationsReading {
  readonly workspaces: readonly FoundationsWorkspace[];
  readonly unreadable: readonly string[];
}

const ENTRY_FILE = 'index.ts';
/** A `./name` path whose name is never `.` or `..`. */
const OWN_FOLDER_SPECIFIER = /^\.\/[^/.][^/]*$/u;
const ENTRY_SPECIFIER = /^\.\/([^/.][^/]*)\/[^/.][^/]*$/u;

function lawfulPackages(
  workspace: FoundationsWorkspace,
  workspaces: readonly FoundationsWorkspace[],
): ReadonlySet<string> {
  return new Set(
    workspaces
      .filter((candidate) => candidate.level >= 1 && candidate.level === workspace.level - 1)
      .map((candidate) => candidate.packageName),
  );
}

function checkEntryFile(workspace: FoundationsWorkspace, file: FoundationsSourceFile): string[] {
  return file.specifiers
    .filter((specifier) => {
      const unit = ENTRY_SPECIFIER.exec(specifier)?.[1];
      return unit === undefined || !(unit in workspace.units);
    })
    .map(
      (specifier) =>
        `${workspace.folder}/src/${file.path}: the public entry imports '${specifier}', ` +
        'which is not a file of one of its declared units',
    );
}

function checkUnitFile(
  workspace: FoundationsWorkspace,
  file: FoundationsSourceFile,
  lawful: ReadonlySet<string>,
): string[] {
  const segments = file.path.split('/');
  const unit = segments[0] ?? '';
  if (segments.length !== 2) {
    return [
      `${workspace.folder}/src/${file.path}: a unit is one folder; this file is not directly in one`,
    ];
  }
  if (!(unit in workspace.units)) {
    return [`${workspace.folder}/src/${file.path}: '${unit}' is not a declared unit`];
  }
  return file.specifiers
    .filter((specifier) => !OWN_FOLDER_SPECIFIER.test(specifier) && !lawful.has(specifier))
    .map(
      (specifier) =>
        `${workspace.folder}/src/${file.path}: imports '${specifier}'; a unit at level ` +
        `${String(workspace.level)} imports only from its own folder` +
        (workspace.level > 1
          ? ` and the public entry of a workspace at level ${String(workspace.level - 1)}`
          : ''),
    );
}

function checkDeclaration(workspace: FoundationsWorkspace): string[] {
  const failures: string[] = [];
  if (!Number.isInteger(workspace.level) || workspace.level < 1) {
    failures.push(`${workspace.folder}: the stated level must be a whole number from 1`);
  }
  for (const [unit, kind] of Object.entries(workspace.units)) {
    if (!FOUNDATION_UNIT_KINDS.has(kind)) {
      failures.push(
        `${workspace.folder}: unit '${unit}' states the kind '${kind}', which is not known`,
      );
    }
    if (!workspace.unitFolders.includes(unit)) {
      failures.push(`${workspace.folder}: unit '${unit}' is declared but has no folder under src/`);
    }
  }
  for (const folder of workspace.unitFolders) {
    if (!(folder in workspace.units)) {
      failures.push(`${workspace.folder}: src/${folder} is not a declared unit`);
    }
  }
  if (Object.keys(workspace.units).length === 0) {
    failures.push(`${workspace.folder}: a workspace declares at least one unit`);
  }
  return failures;
}

function checkDirectory(
  workspace: FoundationsWorkspace,
  directory: FoundationsDirectory,
): string[] {
  const typeScriptFiles = directory.fileNames.filter((name) => name.endsWith('.ts')).length;
  const subfolder = directory.path === '' ? '' : `/${directory.path}`;
  const where = `${workspace.folder}/src${subfolder}`;
  const failures: string[] = [];
  if (typeScriptFiles > FOUNDATION_DIRECTORY_LIMITS.typeScriptFiles) {
    failures.push(`${where}: ${String(typeScriptFiles)} TypeScript files; at most 5`);
  }
  if (directory.fileNames.length > FOUNDATION_DIRECTORY_LIMITS.files) {
    failures.push(`${where}: ${String(directory.fileNames.length)} files; at most 7`);
  }
  return failures;
}

function checkWorkspace(
  workspace: FoundationsWorkspace,
  workspaces: readonly FoundationsWorkspace[],
): string[] {
  const lawful = lawfulPackages(workspace, workspaces);
  return [
    ...checkDeclaration(workspace),
    ...workspace.directories.flatMap((directory) => checkDirectory(workspace, directory)),
    ...workspace.sourceFiles.flatMap((file) =>
      file.path === ENTRY_FILE
        ? checkEntryFile(workspace, file)
        : checkUnitFile(workspace, file, lawful),
    ),
  ];
}

/**
 * Every breach of the rule of composition in a reading of `packages/foundations`,
 * one line each; empty when the folder keeps the rule.
 *
 * @example
 * ```ts
 * const failures = checkFoundationsComposition(reading);
 * // [] when every unit imports only from its own folder and the level below
 * ```
 */
export function checkFoundationsComposition(reading: FoundationsReading): string[] {
  return [
    ...reading.unreadable,
    ...reading.workspaces.flatMap((workspace) => checkWorkspace(workspace, reading.workspaces)),
  ];
}
