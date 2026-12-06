/**
 * Digest derivation for the under-the-hood MCP content generator: pools the
 * sections of the skill's files, holds them to the total classification, and
 * joins the served ones. Pure; the file reads and the module write live in
 * `generator.ts`.
 */
import { err, isErr, ok, type Result } from '@oaknational/result';

import {
  CANONICAL_SKILL_PATH,
  parseSkillSections,
  type CanonicalSection,
} from './canonical-parser.js';
import { servedSectionDefect } from './served-section-guards.js';

/** One file of the skill's references folder: its repo-relative path and its text. */
export interface ReferenceFile {
  readonly path: string;
  readonly text: string;
}

/** The skill's text: the canonical file and each of its reference files. */
export interface SkillText {
  readonly canonical: string;
  readonly references: readonly ReferenceFile[];
}

/**
 * A classification: the served allowlist, in the digest's order and with each
 * heading at the level the digest gives it, and the excluded map (with reasons).
 */
export interface SectionClassification {
  readonly served: readonly string[];
  readonly excluded: ReadonlyMap<string, string>;
}

/**
 * Classifies every section of the skill and derives the served digest.
 * Classification is total: an unclassified heading, a heading classified in
 * both lists, a classified heading absent from the skill (served or
 * excluded), a heading held twice, a deeper-than-H3 heading inside a served
 * section, or a raw-GitHub fetch-URL form inside a served section all fail
 * loudly, so restructuring the skill forces a deliberate decision in
 * `sections.ts` rather than silently changing the served payload. The
 * classification is an explicit input; production callers pass
 * `CANONICAL_CLASSIFICATION` (see `renderFromRepo`).
 *
 * The digest is the served list read top to bottom: each served heading line
 * as the list writes it, followed by that section's body, whichever file
 * holds the section. So moving a section between the canonical and a
 * reference file changes no byte of the digest. Three rules make that hold:
 *
 * - In the canonical, a section is classified by its exact heading line, the
 *   level included.
 * - In a reference file, a section is classified by its heading's text. The
 *   level is not compared, because a section moved to a reference file is
 *   written there at a level that suits that file.
 * - A reference file's opening section, when its heading is level one, is the
 *   file's title. The title, the line beneath it and any text moved there
 *   with no heading of its own are never served and need no classification.
 *   Text meant for the digest sits under a classified heading.
 */
export function buildDigest(
  skill: SkillText,
  classification: SectionClassification,
): Result<string, string> {
  const listDefect = classificationListDefect(classification);
  if (listDefect !== undefined) {
    return err(listDefect);
  }
  const sections = skillSections(skill, classification);
  if (isErr(sections)) {
    return sections;
  }
  const defect = classificationDefect(sections.value, classification);
  if (defect !== undefined) {
    return err(defect);
  }
  const digest = classification.served
    .flatMap((heading) => sections.value.filter((s) => s.heading === heading))
    .map((s) => [s.heading, ...s.lines].join('\n').trimEnd())
    .join('\n\n')
    .trim();
  return ok(`${digest}\n`);
}

/** A heading line's text: the line without its leading hashes. */
function headingText(heading: string): string {
  return heading.replace(/^#{1,6}/, '').trim();
}

/**
 * The first defect in the lists themselves, before any file is read: a
 * heading in both lists, or two classified headings with the same text at
 * different levels (a reference file's heading is matched by text, so it
 * could be either), or a heading named twice in the served list.
 */
function classificationListDefect({ served, excluded }: SectionClassification): string | undefined {
  const dual = served.filter((h) => excluded.has(h));
  if (dual.length > 0) {
    return (
      `Heading(s) classified as BOTH served and excluded — exactly one classification ` +
      `is required; fix sections.ts:\n${dual.join('\n')}`
    );
  }
  const repeated = [...new Set(served.filter((h, i) => served.indexOf(h) !== i))];
  if (repeated.length > 0) {
    return (
      `Heading(s) named more than once in the served list — each section is served once; ` +
      `fix sections.ts:\n${repeated.join('\n')}`
    );
  }
  const classified = [...served, ...excluded.keys()];
  const texts = classified.map(headingText);
  const sameText = classified.filter((_, i) => texts.indexOf(texts[i] ?? '') !== i);
  if (sameText.length > 0) {
    return (
      `Classified headings that differ only in level — a section in a reference file is ` +
      `matched by its heading's text, so each text is classified once; fix sections.ts:\n` +
      sameText.join('\n')
    );
  }
  return undefined;
}

/**
 * Every classifiable section of the skill, the canonical's first and then
 * each reference file's in the order given. A reference section whose
 * heading text is classified carries the classified heading line from here
 * on; a reference file's title section is left out.
 */
function skillSections(
  skill: SkillText,
  { served, excluded }: SectionClassification,
): Result<readonly CanonicalSection[], string> {
  const canonical = parseSkillSections(skill.canonical, CANONICAL_SKILL_PATH);
  if (isErr(canonical)) {
    return canonical;
  }
  const classifiedByText = new Map(
    [...served, ...excluded.keys()].map((heading) => [headingText(heading), heading]),
  );
  const sections = [...canonical.value];
  for (const reference of skill.references) {
    const parsed = parseSkillSections(reference.text, reference.path);
    if (isErr(parsed)) {
      return parsed;
    }
    for (const section of withoutTitle(parsed.value)) {
      const classified = classifiedByText.get(headingText(section.heading));
      sections.push({ ...section, heading: classified ?? section.heading });
    }
  }
  return ok(sections);
}

/** A reference file's sections without its title: the opening section, when its heading is level one. */
function withoutTitle(sections: readonly CanonicalSection[]): readonly CanonicalSection[] {
  const first = sections[0];
  return first !== undefined && /^#(?:[ \t]|$)/.test(first.heading) ? sections.slice(1) : sections;
}

/** A heading with the file it was read from, for an error message. */
function located(section: CanonicalSection): string {
  return `${section.heading} (${section.sourcePath})`;
}

/** The first total-classification defect, or undefined when the digest is safe to build. */
function classificationDefect(
  sections: readonly CanonicalSection[],
  { served, excluded }: SectionClassification,
): string | undefined {
  const headings = sections.map((s) => s.heading);
  const duplicates = sections.filter(
    (s) => headings.indexOf(s.heading) !== headings.lastIndexOf(s.heading),
  );
  if (duplicates.length > 0) {
    return (
      `Duplicate section heading(s) in the skill's files — headings must be unique or ` +
      `a repeated section ships with no fresh classification decision:\n` +
      duplicates.map(located).join('\n')
    );
  }
  const unclassified = sections.filter(
    (s) => !served.includes(s.heading) && !excluded.has(s.heading),
  );
  if (unclassified.length > 0) {
    return (
      `Unclassified section heading(s) in the skill's files — classify each in ` +
      `sections.ts (served or excluded, with reason):\n${unclassified.map(located).join('\n')}`
    );
  }
  const present = new Set(headings);
  const missingServed = served.filter((h) => !present.has(h));
  if (missingServed.length > 0) {
    return (
      `Served section heading(s) missing from ${CANONICAL_SKILL_PATH} and its reference ` +
      `files — the skill was restructured; re-decide the digest in sections.ts:\n` +
      missingServed.join('\n')
    );
  }
  const missingExcluded = [...excluded.keys()].filter((h) => !present.has(h));
  if (missingExcluded.length > 0) {
    return (
      `Excluded section heading(s) missing from ${CANONICAL_SKILL_PATH} and its reference ` +
      `files — stale exclusion entries; remove or update them in sections.ts:\n` +
      missingExcluded.join('\n')
    );
  }
  return servedSectionDefect(sections, served);
}
