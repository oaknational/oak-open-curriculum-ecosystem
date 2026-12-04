/**
 * Whether a piece of text a record holds is a skill's text, or only the old
 * pointer to it.
 *
 * @remarks
 * An adapter once held two lines: a heading and the sentence "Read and
 * follow" with the canonical file's path. An agent handed that has been told
 * where the skill's text is and has not been shown it. An adapter now
 * carries the text itself. Records of both kinds exist, so the question is
 * settled on what the record holds, never on what the adapter files hold
 * today.
 *
 * The text comes in three wrappings, all read here: what the platform
 * delivers when a skill loads (a line saying where the skill sits, the
 * adapter's body, then any arguments the owner gave), what the read tool
 * returns (the file, each line numbered, frontmatter included), and what a
 * shell command printed (the file as it is). Under the wrapping, a line is
 * the skill's text unless it is blank, a heading, a whole-line comment or
 * the pointer sentence. Text with no such line is the pointer, or nothing.
 *
 * Nothing here keeps or returns any of the text: the answer is yes or no.
 *
 * @packageDocumentation
 */

/** The line the platform puts first when it delivers a loaded skill's text: where the skill sits. */
export const BASE_DIRECTORY_PREFIX = 'Base directory for this skill:';

/** The line that starts the owner's arguments, below the adapter's body in what the platform delivers. */
const ARGUMENTS_PREFIX = 'ARGUMENTS:';

/** The old pointer adapter's one sentence: read and follow the file at this path. */
const POINTER_SENTENCE = /^Read and follow `[^`]+`\.?$/u;

/** The number the read tool puts before each line it returns. */
const LINE_NUMBER = /^\s*\d+[\t→]/u;

/** A frontmatter fence line. */
const FENCE = '---';

/** The lines below a leading frontmatter block; all of them when the text does not open with one. An unclosed block has nothing below it. */
function belowFrontmatter(lines: readonly string[]): readonly string[] {
  const first = lines.findIndex((line) => line !== '');
  if (lines[first] !== FENCE) {
    return lines;
  }
  const close = lines.indexOf(FENCE, first + 1);
  return close === -1 ? [] : lines.slice(close + 1);
}

/** The lines above the owner's arguments; all of them when there are none. */
function aboveArguments(lines: readonly string[]): readonly string[] {
  const start = lines.findIndex((line) => line.startsWith(ARGUMENTS_PREFIX));
  return start === -1 ? lines : lines.slice(0, start);
}

/** Whether a line, already trimmed, is part of a skill's text. */
function isSkillText(line: string): boolean {
  return (
    line !== '' &&
    !line.startsWith('#') &&
    !line.startsWith(BASE_DIRECTORY_PREFIX) &&
    !(line.startsWith('<!--') && line.endsWith('-->')) &&
    !POINTER_SENTENCE.test(line)
  );
}

/**
 * Whether text a record holds carries a skill's text.
 *
 * @param text - What the platform delivered for a skill, or what a read or
 *   a printing shell command returned for an adapter file.
 * @returns `false` for the old pointer adapter (a heading and the pointer
 *   sentence, with or without the owner's arguments below) and for text
 *   with nothing in it; `true` when any line of the skill's text is there.
 */
export function carriesSkillText(text: string): boolean {
  const lines = text.split('\n').map((line) => line.replace(LINE_NUMBER, '').trim());
  return aboveArguments(belowFrontmatter(lines)).some(isSkillText);
}
