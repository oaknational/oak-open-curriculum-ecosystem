/**
 * Inline markdown links, as the tools that move markdown between
 * directories read them.
 *
 * @remarks
 * A file copied or projected to another directory keeps its meaning only
 * if its relative links are re-pointed. The skill eval projector
 * (`skill-evals/sibling-references.ts`) and the skills adapter generator
 * (`skills-adapter-generate/carried-body-links.ts`) both do that, each to
 * its own destination; what they share is how a link is found and which
 * targets are paths at all, and that lives here once.
 *
 * @packageDocumentation
 */

/**
 * An inline markdown link's target: `](target)`, the target free of `)`
 * and whitespace. Reference-style definitions, titled links and links with
 * spaces in their target do not match. The eval projector reads links by
 * this pattern alone; the adapter generator reads those other forms too,
 * by its own patterns.
 *
 * @remarks
 * The pattern carries the global flag, so it holds a cursor: use it only
 * with `String.prototype.replaceAll` or `matchAll`, which never read it.
 */
export const INLINE_LINK = /\]\(([^)\s]+)\)/gu;

/**
 * Whether a link target is a relative path a projector may rewrite: no
 * `scheme://`, not absolute, not a bare fragment, not angle-bracketed.
 *
 * @param target - The link target as written, fragment included.
 * @returns `true` when the target names a path relative to the linking file.
 */
export function isRelativePath(target: string): boolean {
  return (
    !target.startsWith('#') &&
    !target.startsWith('/') &&
    !target.startsWith('<') &&
    !target.includes('://')
  );
}

/**
 * A link target split at its fragment, the `#` kept with the fragment.
 *
 * @param target - The link target as written.
 * @returns The path and the fragment; the fragment is empty when there is none.
 */
export function splitFragment(target: string): {
  readonly path: string;
  readonly fragment: string;
} {
  const hash = target.indexOf('#');
  return hash === -1
    ? { path: target, fragment: '' }
    : { path: target.slice(0, hash), fragment: target.slice(hash) };
}
