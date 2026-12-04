/**
 * The one shared topology walker for the canonical skills tree — the
 * canonical owner of the ratified three-tier shape (consolidated at its
 * second consumer, 2026-08-10): flat (`<id>/`), concern member
 * (`<concern>/<id>/`), and domain member (`<concern>/<domain>/<id>/`,
 * owner-ruled 2026-08-10). The tree closes at three tiers — a directory
 * with no canonical at the third tier is a dead end whatever it contains,
 * with the one exception below.
 *
 * A directory that holds nothing but the use log's directory (`logs/`) — no
 * canonical, no other child directory and no file of any kind — is a retired
 * skill's log: the skill was renamed or removed and the machine-local record
 * of its use stayed behind. It is reported through `onRetiredLog` and is not
 * a dead end, at any tier, the third included. Any file beside the log makes
 * the directory itself a dead end, and the walk does not go on into the log:
 * every live skill's folder holds a log, so a skill whose canonical is
 * deleted, misnamed or unreadable still holds its other files and must fail
 * as loudly as it did before logs existed. To
 * tell, the walk reads the child directory names of a third-tier directory;
 * it still walks into none of them. The name is therefore reserved under the
 * skills root: a concern whose only member was a skill called `logs` would
 * be read as a retired log. Git ignores `logs/` throughout this repository,
 * so such a skill could not be tracked here in any case. For the same
 * reason a `logs` directory beside other child directories is passed over:
 * it is the log a flat skill kept when it became a concern.
 *
 * One root entry is not a skill and not a concern: the shared references
 * folder (`references/`), which holds documents that several skills read.
 * The name is reserved at the root only. Files there are not a dead end.
 * A canonical placed inside it is never summoned, so the walk reports it
 * through `onMisplacedCanonical` and never through `onCanonical`. That
 * report reaches as far as the tree itself does: the folder and two levels
 * below it. A canonical deeper than that is not inspected, here as
 * anywhere else in the tree.
 *
 * Consumers bring their own probe and handlers: adapter discovery
 * (`discovery.ts` beside this module) parses frontmatter and reports
 * skips; the portability validator consumes the same discovered
 * paths for frontmatter/classification validation and lock
 * cross-referencing. Topology changes happen HERE, once.
 */

/** All paths handed to the probe are skills-root-relative directory paths. */
export interface SkillTreeProbe {
  /** Child directory names of `<skills-root>/<relativeDir>` ('' = the root). */
  listChildDirectories(relativeDir: string): Promise<readonly string[]>;
  /** Whether `<skills-root>/<relativeDir>/SKILL-CANONICAL.md` is present. */
  hasCanonical(relativeDir: string): Promise<boolean>;
  /**
   * Whether `<skills-root>/<relativeDir>` directly holds any entry that is
   * not a directory: a regular file, a link, anything. Asked only of a
   * directory with no canonical whose one child directory is the use log. A
   * probe that cannot tell answers `true`, which keeps the dead end.
   */
  holdsAnyFile(relativeDir: string): Promise<boolean>;
}

export interface SkillTreeHandlers {
  /** A directory carrying a canonical file (which may still fail parsing —
   * that judgment is the consumer's). */
  onCanonical(relativeDir: string): Promise<void> | void;
  /** A directory with no canonical and nowhere left to walk: empty, or at
   * the closed third tier (a deeper level is never walked). */
  onDeadEnd?(relativeDir: string): Promise<void> | void;
  /** A directory that holds nothing but the use log's directory: what a
   * renamed or removed skill leaves behind. A consumer that omits this
   * handler ignores it. */
  onRetiredLog?(relativeDir: string): Promise<void> | void;
  /** A directory inside the shared references folder (the folder itself,
   * or up to two levels below it) that carries a canonical file: a skill
   * no harness will load. A consumer that omits this handler ignores it. */
  onMisplacedCanonical?(relativeDir: string): Promise<void> | void;
}

/** The root entry under the skills root that holds shared documents, not skills. */
export const SHARED_REFERENCES_DIRECTORY = 'references';

/** The directory inside a skill's folder that holds the machine-local log of its use. */
export const SKILL_LOGS_DIRECTORY = 'logs';

const MAX_TIER = 3;

/** Walk the skills tree, visiting every node exactly once. */
export async function walkSkillTree(
  probe: SkillTreeProbe,
  handlers: SkillTreeHandlers,
): Promise<void> {
  for (const rootDir of await probe.listChildDirectories('')) {
    if (rootDir === SHARED_REFERENCES_DIRECTORY) {
      // Walked only to find a canonical that does not belong there: a
      // canonical reports as misplaced and a directory of files is expected.
      await walkNode(
        probe,
        { onCanonical: (relativeDir) => handlers.onMisplacedCanonical?.(relativeDir) },
        rootDir,
        1,
      );
      continue;
    }
    await walkNode(probe, handlers, rootDir, 1);
  }
}

async function walkNode(
  probe: SkillTreeProbe,
  handlers: SkillTreeHandlers,
  relativeDir: string,
  tier: number,
): Promise<void> {
  if (await probe.hasCanonical(relativeDir)) {
    await handlers.onCanonical(relativeDir);
    return;
  }
  const children = await probe.listChildDirectories(relativeDir);
  if (holdsOnlyTheUseLog(children)) {
    await endAtUseLog(probe, handlers, relativeDir);
    return;
  }
  if (tier >= MAX_TIER || children.length === 0) {
    await handlers.onDeadEnd?.(relativeDir);
    return;
  }
  for (const child of children) {
    // A former flat skill that became a concern keeps its use log; the
    // reserved name beside other children is that log, never a member.
    if (child !== SKILL_LOGS_DIRECTORY) {
      await walkNode(probe, handlers, `${relativeDir}/${child}`, tier + 1);
    }
  }
}

/**
 * End the walk at a directory whose one child directory is the use log. With
 * nothing else in it, it is a retired skill's log. With a file beside the
 * log it is a skill with no readable canonical: a dead end, which the walk
 * goes no further into.
 */
async function endAtUseLog(
  probe: SkillTreeProbe,
  handlers: SkillTreeHandlers,
  relativeDir: string,
): Promise<void> {
  const handler = (await probe.holdsAnyFile(relativeDir))
    ? handlers.onDeadEnd
    : handlers.onRetiredLog;
  await handler?.(relativeDir);
}

/** Whether a directory's child directories are exactly the use log. */
function holdsOnlyTheUseLog(children: readonly string[]): boolean {
  return children.length === 1 && children[0] === SKILL_LOGS_DIRECTORY;
}
