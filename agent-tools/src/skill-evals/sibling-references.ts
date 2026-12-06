import { posix } from 'node:path';

import { repointRelativeLinks } from '../skills-adapter-generate/carried-body-links.js';
import type { PluginSkill, ProjectedFile } from './project.js';

/**
 * Links from a projected skill file into a sibling skill's references.
 *
 * @remarks
 * A canonical body or reference may link a sibling skill's reference
 * (`../<sibling>/references/<file>` from the body, `../../<sibling>/...`
 * from a reference: read and never copied in the repository). In the
 * plugin the skill sits under `skills/<host>/`, where such a path names
 * nothing, so every link is resolved against the file's canonical
 * location; one that lands in a sibling's `references/` is pointed at
 * `references/<sibling>/<file>` under the skill, and the file it names is
 * reported for projection there; one that lands in the skill's own
 * `references/` is pointed at that copy from wherever the linking file now
 * sits, so a sibling's file that links back keeps resolving.
 *
 * Links are found as the skills adapter generator finds them
 * (`skills-adapter-generate/carried-body-links.ts`): inline, titled,
 * angle-bracketed and reference definitions, and nothing inside a fenced
 * code block or an inline code span, where a link is an example and names
 * no file to carry. Links with a scheme, absolute links, bare fragments and
 * links that would resolve above the repository are left as written.
 *
 * A link the reader does not read is not carried and is not refused. That
 * reader's named bounds apply here: a fence left open hides the rest of the
 * file, a code span over a line break or an indented code block is read as
 * text, and on a line that is a reference definition only the definition's
 * destination is read.
 *
 * @packageDocumentation
 */

/** A sibling's reference file a projected file links: read from its canonical source, placed under the skill. */
export interface SiblingReference {
  readonly sourcePath: string;
  readonly projectedPath: string;
  /** The canonical path of the file that links it, and the link as written, for the refusal. */
  readonly linkedFrom: string;
  readonly target: string;
}

/** A file to project, with the canonical path its links are written from. */
export interface SourcedFile {
  readonly file: ProjectedFile;
  readonly sourcePath: string;
}

/** A path inside a skill's references: the skill's canonical directory and the path below its first `references/`. */
const REFERENCE_PATH = /^(?<skillDir>.+?)\/references\/(?<rest>.+)$/u;

/** The canonical directory and the path below its `references/` a resolved path names; nothing when it is no reference. */
function referenceOf(
  resolved: string,
): { readonly skillDir: string; readonly rest: string } | undefined {
  const groups = REFERENCE_PATH.exec(resolved)?.groups;
  const skillDir = groups?.['skillDir'];
  const rest = groups?.['rest'];
  return skillDir === undefined || rest === undefined ? undefined : { skillDir, rest };
}

/** Where a reference sits in the plugin: the skill's own under `references/`, a sibling's under `references/<sibling>/`. */
function projectedReferencePath(
  reference: { readonly skillDir: string; readonly rest: string },
  skill: PluginSkill,
): string {
  const own = reference.skillDir === skill.canonicalRelativeDir;
  return posix.join(
    'skills',
    skill.hostSkill,
    'references',
    own ? '' : posix.basename(reference.skillDir),
    reference.rest,
  );
}

/** The file with every link into a skill's references pointed at where the plugin holds it (a sibling's copy, or the skill's own from wherever the linking file now sits), and the sibling copies it needs, in link order. */
export function rewriteSiblingLinks(
  sourced: SourcedFile,
  skill: PluginSkill,
): { readonly file: ProjectedFile; readonly needed: readonly SiblingReference[] } {
  const needed: SiblingReference[] = [];
  const content = repointRelativeLinks({
    text: sourced.file.content,
    fromDir: posix.dirname(sourced.sourcePath),
    toDir: posix.dirname(sourced.file.path),
    placeOf: (resolved, target) => {
      const reference = referenceOf(resolved);
      if (reference === undefined) {
        return undefined;
      }
      const projected = projectedReferencePath(reference, skill);
      if (reference.skillDir !== skill.canonicalRelativeDir) {
        needed.push({
          sourcePath: resolved,
          projectedPath: projected,
          linkedFrom: sourced.sourcePath,
          target,
        });
      }
      return projected;
    },
  });
  return { file: { ...sourced.file, content }, needed };
}
