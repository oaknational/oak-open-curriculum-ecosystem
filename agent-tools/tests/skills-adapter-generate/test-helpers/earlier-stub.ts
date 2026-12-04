/**
 * The pointer line of the two-line stub that runs before the adapters
 * carried their skill's body wrote. No product code writes it any more; the
 * class-marker parser still reads it, so a stub left on either surface is
 * still recognised and replaced. Its literal form is pinned in
 * `adapter-stub.unit.test.ts`.
 */
export function earlierStubPointerLine(canonicalRef: string): string {
  return `Read and follow \`.agent/skills/${canonicalRef}\`.`;
}
