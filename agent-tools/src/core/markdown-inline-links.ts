/**
 * Inline markdown links, as the tools that move markdown between
 * directories read them.
 *
 * @remarks
 * A file copied or projected to another directory keeps its meaning only
 * if its relative links are re-pointed. The skills adapter generator
 * (`skills-adapter-generate/carried-body-links.ts`) finds the links and
 * re-points them, and the skill eval projector
 * (`skill-evals/sibling-references.ts`) re-points through it; which
 * targets are paths at all, and where a target's fragment starts, live
 * here once.
 *
 * @packageDocumentation
 */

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
