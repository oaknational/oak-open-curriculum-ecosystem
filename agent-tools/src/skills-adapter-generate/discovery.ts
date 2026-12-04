/**
 * Canonical skill discovery, shared by the adapter generator and the drift
 * checker so both walk the corpus identically.
 *
 * Three standard shapes live under `.agent/skills/`: a flat individual
 * (`<id>/SKILL-CANONICAL.md`), a concern-tier member
 * (`<concern>/<id>/SKILL-CANONICAL.md`), and a domain-tier member
 * (`<concern>/<domain>/<id>/SKILL-CANONICAL.md` — the owner-ruled
 * 2026-08-10 domain subdirectories, e.g. `domain-craft/ui-design/`; one
 * domain tier under a concern, never deeper). A root entry that is none of
 * these shapes, a member directory without a canonical, a fourth tree
 * level, and a canonical with unparseable frontmatter are all skipped
 * loudly: they hold content no harness can summon. The root `references/`
 * folder is the one exception: it holds documents several skills share, so
 * its files are neither discovered nor skipped, and a canonical placed
 * inside it (the folder itself or up to two levels below) is skipped loudly.
 * A folder that holds only a retired skill's use log (`logs/`, which git
 * ignores) is neither discovered nor skipped either: it holds nothing a
 * harness could summon and nothing an author needs to fix.
 *
 * The frontmatter CONTRACT — the Agent Skills schema, what it strips, and
 * the spec-portable slice both adapter surfaces carry — lives in
 * `canonical-frontmatter.ts`; this module owns the walk and the seam.
 */
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { parse as parseYaml } from 'yaml';

import {
  validateAgentSkillsFrontmatter,
  type CanonicalFrontmatter,
  type FrontmatterRead,
} from './canonical-frontmatter.js';
import {
  SHARED_REFERENCES_DIRECTORY,
  walkSkillTree,
  type SkillTreeProbe,
} from './skill-tree-walk.js';

export const CANONICAL_FILENAME = 'SKILL-CANONICAL.md';

export interface ParsedCanonical {
  readonly id: string;
  /** Directory of the canonical relative to `.agent/skills/` — the leaf id
   * for a flat individual, `<concern>/<id>` for a concern-tier member,
   * `<concern>/<domain>/<id>` for a domain-tier member. */
  readonly relativeDir: string;
  readonly frontmatter: CanonicalFrontmatter;
  readonly canonicalPath: string;
  readonly canonicalFilename: string;
}

/** Filesystem seam so unit tests can pass a deterministic in-memory map. */
export interface DiscoveryFs {
  readFileOrUndefined(path: string): Promise<string | undefined>;
  listSubdirectoryNames(path: string): Promise<readonly string[]>;
  /** Whether the directory directly holds any entry that is not a directory;
   * `true` when it cannot be listed, so an unreadable directory is never
   * taken for a retired skill's log. */
  holdsAnyFile(path: string): Promise<boolean>;
}

/**
 * A directory holding content no harness can summon, and WHY. Structured
 * rather than pre-joined: a canonical refused for one mistyped field reads
 * nothing like a directory with no canonical at all, the operator must be
 * shown which it is, and the display join belongs at the one print
 * boundary rather than in this seam.
 */
export interface SkippedDirectory {
  readonly relativeDir: string;
  readonly reason: string;
}

export interface DiscoveryOutcome {
  readonly canonicals: readonly ParsedCanonical[];
  /** Directories holding content no harness can summon. Loud by contract. */
  readonly skipped: readonly SkippedDirectory[];
  /** Leaf ids seen more than once. The emitted adapter namespace is flat, so
   * a duplicate would silently last-writer-win; discovery reports it and the
   * generator refuses to emit. */
  readonly duplicates: readonly string[];
}

const realDiscoveryFs: DiscoveryFs = {
  async readFileOrUndefined(path) {
    try {
      return await readFile(path, 'utf8');
    } catch {
      return undefined;
    }
  },
  async listSubdirectoryNames(path) {
    let dirents;
    try {
      dirents = await readdir(path, { withFileTypes: true });
    } catch {
      return [];
    }
    return dirents.filter((dirent) => dirent.isDirectory()).map((dirent) => dirent.name);
  },
  async holdsAnyFile(path) {
    try {
      const dirents = await readdir(path, { withFileTypes: true });
      return dirents.some((dirent) => !dirent.isDirectory());
    } catch {
      return true;
    }
  },
};

/**
 * Discover every canonical skill under `.agent/skills/` via the shared
 * three-tier topology walker.
 */
export async function discoverCanonicals(
  repoRoot: string,
  fs: DiscoveryFs = realDiscoveryFs,
): Promise<DiscoveryOutcome> {
  const canonicals: ParsedCanonical[] = [];
  const skipped: SkippedDirectory[] = [];
  const canonicalsRoot = join(repoRoot, '.agent', 'skills');

  // Topology lives in the shared walker (the canonical owner of the
  // three-tier shape); this consumer parses frontmatter and reports skips.
  // A directory whose canonical file exists but fails parsing reaches
  // onCanonical and is skipped there — the walker only probes presence.
  await walkSkillTree(probeOver(canonicalsRoot, fs), {
    async onCanonical(relativeDir) {
      const parsed = await parseCanonicalAt(canonicalsRoot, relativeDir, fs);
      if (parsed.ok) {
        canonicals.push(parsed.value);
      } else {
        // The reason rides the skipped entry so the CLI names the field
        // that refused, not merely the directory: for a conforming file
        // with one mistyped value, "no readable canonical" is false.
        skipped.push({ relativeDir, reason: parsed.error });
      }
    },
    onDeadEnd(relativeDir) {
      // "no READABLE canonical", not "no canonical": `hasCanonical` reads
      // through `readFileOrUndefined`, which collapses every error —
      // EACCES included — to `undefined`, so a present-but-unreadable
      // file lands here too and asserting absence would be false.
      skipped.push({
        relativeDir,
        reason: `no readable ${CANONICAL_FILENAME} at any ratified tier`,
      });
    },
    // A retired skill's use log: no skill, and nothing to report (git ignores it).
    onRetiredLog: () => undefined,
    onMisplacedCanonical(relativeDir) {
      skipped.push(misplacedInSharedReferences(relativeDir));
    },
  });

  return { canonicals, skipped, duplicates: duplicateLeafIds(canonicals) };
}

/** The walker's probe over the discovery seam, rooted at the skills root. */
function probeOver(canonicalsRoot: string, fs: DiscoveryFs): SkillTreeProbe {
  return {
    listChildDirectories: (relativeDir) =>
      fs.listSubdirectoryNames(join(canonicalsRoot, relativeDir)),
    hasCanonical: async (relativeDir) =>
      (await fs.readFileOrUndefined(join(canonicalsRoot, relativeDir, CANONICAL_FILENAME))) !==
      undefined,
    holdsAnyFile: (relativeDir) => fs.holdsAnyFile(join(canonicalsRoot, relativeDir)),
  };
}

/** The skip for a canonical found inside the shared references folder. */
function misplacedInSharedReferences(relativeDir: string): SkippedDirectory {
  return {
    relativeDir,
    reason: `a ${CANONICAL_FILENAME} inside the shared references folder (${SHARED_REFERENCES_DIRECTORY}/) is never loaded as a skill; move the skill out of it`,
  };
}

type CanonicalRead = Result<ParsedCanonical, string>;

async function parseCanonicalAt(
  canonicalsRoot: string,
  relativeDir: string,
  fs: DiscoveryFs,
): Promise<CanonicalRead> {
  const canonicalPath = join(canonicalsRoot, relativeDir, CANONICAL_FILENAME);
  const text = await fs.readFileOrUndefined(canonicalPath);
  if (text === undefined) {
    return err(`no readable ${CANONICAL_FILENAME}`);
  }
  const read = parseFrontmatter(text);
  if (!read.ok) {
    return read;
  }
  const id = relativeDir.split('/').at(-1) ?? relativeDir;
  return ok({
    id,
    relativeDir,
    frontmatter: read.value,
    canonicalPath,
    canonicalFilename: CANONICAL_FILENAME,
  });
}

function duplicateLeafIds(canonicals: readonly ParsedCanonical[]): readonly string[] {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const canonical of canonicals) {
    if (seen.has(canonical.id) && !duplicates.includes(canonical.id)) {
      duplicates.push(canonical.id);
    }
    seen.add(canonical.id);
  }
  return duplicates;
}

/**
 * Extract the leading YAML frontmatter block from a markdown file body and
 * validate it against the Agent Skills frontmatter schema
 * (`canonical-frontmatter.ts`, which owns the contract and documents what
 * it admits, strips, and refuses).
 *
 * Every refusal carries a REASON — no frontmatter fence, unreadable YAML,
 * or a field the specification does not admit — because the operator-facing
 * end of this path is a CLI line naming what to fix. The generator and the
 * drift checker both fail loudly on a refused canonical rather than
 * emitting a projection that disagrees with its source.
 */
export function parseFrontmatter(text: string): FrontmatterRead {
  const fenceMatch = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (fenceMatch === null) {
    return err('no YAML frontmatter fence');
  }
  const yamlBody = fenceMatch[1] ?? '';
  let parsed: unknown;
  try {
    parsed = parseYaml(yamlBody);
  } catch (error) {
    // A malformed YAML block is a refusal like any other, never a crash
    // through the CLI's top-level catch: the operator needs the skill named
    // alongside the parse error, not a bare YAMLParseError.
    return err(
      `unreadable YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return validateAgentSkillsFrontmatter(parsed);
}
