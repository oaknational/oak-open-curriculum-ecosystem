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
 * A body is judged by its first line of substance: the first that is not
 * blank, a heading or a whole-line comment. When that line is the pointer
 * sentence, or there is none, the body is the pointer, whatever follows it.
 * So nothing printed after a pointer can make it the skill's text.
 *
 * What the platform delivers is one body, below a line saying where the
 * skill sits and above any arguments the owner gave. What a read or a
 * printing shell command returned may hold several files and other output.
 * It is split where a file starts, at a frontmatter block that names the
 * adapter, and each file is judged on its own body under its own name;
 * output before the first file belongs to none. A result with no file start
 * in it (part of a file, say) cannot be split: it is the skill's text only
 * when it has substance and the pointer sentence is nowhere in it.
 *
 * Nothing here keeps or returns any of the text: only names from
 * frontmatter, and yes or no.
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

/** The frontmatter line that names an adapter. */
const NAME_KEY = /^name:\s*["']?([^\s"']+)["']?$/u;

/** What a read or a printing shell command over adapter files returned, as far as it can be told apart. */
export type AdapterFilesShown =
  /** The result holds whole files: the names of those whose body is the skill's text. */
  | { readonly kind: 'files'; readonly withText: ReadonlySet<string> }
  /** The result holds no file start: whether it is skill text, for whichever file it came from. */
  | { readonly kind: 'unsplit'; readonly isText: boolean };

/** One file in a result: the name its frontmatter gives, and the lines of its body. */
interface ShownFile {
  readonly name: string;
  readonly body: readonly string[];
}

/** A text's lines, each without the read tool's number and trimmed. */
function linesOf(text: string): readonly string[] {
  return text.split('\n').map((line) => line.replace(LINE_NUMBER, '').trim());
}

/** Whether a line, already trimmed, is neither blank, a heading nor a whole-line comment. */
function hasSubstance(line: string): boolean {
  return line !== '' && !line.startsWith('#') && !(line.startsWith('<!--') && line.endsWith('-->'));
}

/** Whether a body is a skill's text: its first line of substance is there and is not the pointer sentence. */
function isSkillText(body: readonly string[]): boolean {
  const first = body.find(hasSubstance);
  return first !== undefined && !POINTER_SENTENCE.test(first);
}

/** The name a frontmatter block opening at a line gives, and the line its body starts at; nothing when the line opens no block that names an adapter. */
function fileStartAt(
  lines: readonly string[],
  at: number,
): { readonly name: string; readonly bodyAt: number } | undefined {
  if (lines[at] !== FENCE) {
    return undefined;
  }
  const close = lines.indexOf(FENCE, at + 1);
  if (close === -1) {
    return undefined;
  }
  for (const line of lines.slice(at + 1, close)) {
    const name = NAME_KEY.exec(line)?.[1];
    if (name !== undefined) {
      return { name, bodyAt: close + 1 };
    }
  }
  return undefined;
}

/** The files a result holds: each runs from its frontmatter to the next file's. */
function filesIn(lines: readonly string[]): readonly ShownFile[] {
  const starts: { readonly name: string; readonly at: number; readonly bodyAt: number }[] = [];
  let at = 0;
  while (at < lines.length) {
    const start = fileStartAt(lines, at);
    if (start !== undefined) {
      starts.push({ ...start, at });
    }
    at = start?.bodyAt ?? at + 1;
  }
  return starts.map((start, index) => ({
    name: start.name,
    body: lines.slice(start.bodyAt, starts[index + 1]?.at),
  }));
}

/**
 * Whether what the platform delivered for a loaded skill carries its text.
 *
 * @param text - The delivery: the line saying where the skill sits, the
 *   adapter's body, and any arguments below.
 * @returns `false` for the old pointer adapter, with or without arguments,
 *   and for a delivery with nothing in it.
 */
export function deliveryCarriesSkillText(text: string): boolean {
  const lines = linesOf(text).filter((line) => !line.startsWith(BASE_DIRECTORY_PREFIX));
  const argumentsAt = lines.findIndex((line) => line.startsWith(ARGUMENTS_PREFIX));
  return isSkillText(argumentsAt === -1 ? lines : lines.slice(0, argumentsAt));
}

/**
 * What a read or a printing shell command over adapter files returned.
 *
 * @param text - The call's result.
 * @returns The names of the whole files in it whose body is the skill's
 *   text; or, when no file starts in it, whether it is skill text at all.
 */
export function adapterFilesShownIn(text: string): AdapterFilesShown {
  const lines = linesOf(text);
  const files = filesIn(lines);
  if (files.length === 0) {
    const isText = lines.some(hasSubstance) && !lines.some((line) => POINTER_SENTENCE.test(line));
    return { kind: 'unsplit', isText };
  }
  const withText = files.filter((file) => isSkillText(file.body)).map((file) => file.name);
  return { kind: 'files', withText: new Set(withText) };
}
