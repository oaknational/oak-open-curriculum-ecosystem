/**
 * A count with the noun it counts: `1 skill`, `2 skills`.
 *
 * @param count - How many.
 * @param noun - The noun in the singular; its plural adds an `s`.
 * @returns The count and the noun, in the plural unless the count is one.
 */
export function counted(count: number, noun: string): string {
  const plural = count === 1 ? '' : 's';
  return `${String(count)} ${noun}${plural}`;
}
