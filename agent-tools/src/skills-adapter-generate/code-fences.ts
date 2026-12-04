/**
 * Fenced code blocks in a markdown text, as the adapter generator reads
 * them.
 *
 * A fence opens on a line of three or more backticks or tildes, at any
 * indentation, and closes on a bare line of at least as many of the same
 * character. A shorter fence line inside a longer fence is therefore fenced
 * text. An indented (four-space) code block is no fence and is read as
 * text.
 *
 * Pure: text in, lines out.
 */

interface Fence {
  readonly character: '`' | '~';
  readonly length: number;
  /** Nothing but whitespace follows the fence characters: the only form that closes a fence. */
  readonly bare: boolean;
}

/** How many times the character repeats at the start of the text. */
function leadingRunLength(text: string, character: string): number {
  let length = 0;
  while (text[length] === character) {
    length += 1;
  }
  return length;
}

/** The fence of one character the text starts with: three or more of it. A backtick fence's info string holds no backtick, which is what tells it from inline code at the start of a line. */
function fenceOfCharacter(text: string, character: Fence['character']): Fence | undefined {
  const length = leadingRunLength(text, character);
  const rest = text.slice(length);
  if (length < 3 || (character === '`' && rest.includes('`'))) {
    return undefined;
  }
  return { character, length, bare: rest.trim() === '' };
}

/** The fence a line would open or close, at any indentation, or nothing when it is no fence line. */
function fenceOf(line: string): Fence | undefined {
  const text = line.trimStart();
  return fenceOfCharacter(text, '`') ?? fenceOfCharacter(text, '~');
}

/** Whether a fence line closes the open fence: bare, the same character, at least as long. */
function closesFence(line: Fence | undefined, open: Fence): boolean {
  return (
    line !== undefined &&
    line.bare &&
    line.character === open.character &&
    line.length >= open.length
  );
}

/**
 * A text's lines, each line outside any code fence mapped.
 *
 * @param text - A markdown text.
 * @param map - What a line outside any fence becomes.
 * @returns Every line in order: fence lines and fenced lines as written.
 */
export function mapLinesOutsideFences(
  text: string,
  map: (line: string) => string,
): readonly string[] {
  const lines: string[] = [];
  let openFence: Fence | undefined;
  for (const line of text.split('\n')) {
    const fence = fenceOf(line);
    if (openFence !== undefined) {
      openFence = closesFence(fence, openFence) ? undefined : openFence;
      lines.push(line);
    } else if (fence !== undefined) {
      openFence = fence;
      lines.push(line);
    } else {
      lines.push(map(line));
    }
  }
  return lines;
}

/**
 * The lines of a markdown text that sit outside fenced code, read as the
 * generator reads fences.
 *
 * @param text - A markdown text.
 * @returns The lines that are neither a fence line nor inside a fence.
 */
export function linesOutsideCodeFences(text: string): readonly string[] {
  const outside: string[] = [];
  mapLinesOutsideFences(text, (line) => {
    outside.push(line);
    return line;
  });
  return outside;
}
