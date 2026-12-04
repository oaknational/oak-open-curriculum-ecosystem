/**
 * Per-file comparison for skill carriage: bytes first, executable bit
 * second, with seam read failures surfacing as refusals rather than
 * verdicts (a comparison that could not fully observe both sides must
 * say so — review round 3, 2026-08-11).
 *
 * The bytes a projection must hold are the canonical's, passed through the
 * caller's {@link CarriedContent} when one is given: a carried markdown
 * file's relative links are re-pointed for the adapter's directory
 * (`carried-file-links.ts`), and every other file is the canonical's bytes
 * unchanged.
 */
import { join } from 'node:path';

import type { CarriageReadFs, FsRead } from './carriage-fs.js';

/**
 * The bytes a carried file must hold in the projection.
 *
 * @param relativePath - The file's path below the skill's directory, POSIX form.
 * @param canonical - The canonical file's bytes.
 * @returns The bytes to carry: the very array given when nothing changes.
 */
export type CarriedContent = (relativePath: string, canonical: Uint8Array) => Uint8Array;

export type CarriedFileVerdict =
  | { readonly kind: 'clean' }
  | { readonly kind: 'missing'; readonly path: string }
  | { readonly kind: 'drifted'; readonly path: string }
  | { readonly kind: 'refused'; readonly message: string };

export async function compareCarriedFile(
  canonicalDir: string,
  adapterDir: string,
  relativePath: string,
  fs: CarriageReadFs,
  content?: CarriedContent,
): Promise<CarriedFileVerdict> {
  const targetPath = join(adapterDir, relativePath);
  const expected = await expectedBytes(canonicalDir, relativePath, fs, content);
  const actual = await fs.readFileBytesOrUndefined(targetPath);
  if (expected.kind === 'failure') {
    return { kind: 'refused', message: expected.message };
  }
  if (actual.kind === 'failure') {
    return { kind: 'refused', message: actual.message };
  }
  if (actual.value === undefined) {
    return { kind: 'missing', path: targetPath };
  }
  if (expected.value === undefined || !bytesEqual(expected.value, actual.value)) {
    return { kind: 'drifted', path: targetPath };
  }
  return compareExecutableBit(join(canonicalDir, relativePath), targetPath, fs);
}

/** The bytes a carried file must hold in the projection: the canonical's, through `content` when one is given; `undefined` iff the canonical is absent. */
async function expectedBytes(
  canonicalDir: string,
  relativePath: string,
  fs: CarriageReadFs,
  content: CarriedContent | undefined,
): Promise<FsRead<Uint8Array | undefined>> {
  const canonical = await fs.readFileBytesOrUndefined(join(canonicalDir, relativePath));
  if (canonical.kind === 'failure' || canonical.value === undefined || content === undefined) {
    return canonical;
  }
  return { kind: 'ok', value: content(relativePath, canonical.value) };
}

/**
 * The carried files whose projection bytes differ from their canonical's,
 * by path below the skill; with no `content`, none, and nothing is read.
 * A carried file that cannot be read, or that is gone since it was listed,
 * is a refusal: the sync asks this before it prunes or writes anything.
 */
export async function rewrittenFiles(
  canonicalDir: string,
  relativePaths: readonly string[],
  fs: CarriageReadFs,
  content: CarriedContent | undefined,
): Promise<{ readonly files: ReadonlyMap<string, Uint8Array>; readonly refused: string[] }> {
  const files = new Map<string, Uint8Array>();
  const refused: string[] = [];
  if (content === undefined) {
    return { files, refused };
  }
  for (const relativePath of relativePaths) {
    const sourcePath = join(canonicalDir, relativePath);
    const read = await fs.readFileBytesOrUndefined(sourcePath);
    if (read.kind === 'failure') {
      refused.push(read.message);
    } else if (read.value === undefined) {
      refused.push(`carried file is gone since it was listed: ${sourcePath}`);
    } else {
      const bytes = content(relativePath, read.value);
      if (bytes !== read.value) {
        files.set(relativePath, bytes);
      }
    }
  }
  return { files, refused };
}

async function compareExecutableBit(
  canonicalPath: string,
  targetPath: string,
  fs: CarriageReadFs,
): Promise<CarriedFileVerdict> {
  const expected = await fs.isExecutableOrUndefined(canonicalPath);
  const actual = await fs.isExecutableOrUndefined(targetPath);
  if (expected.kind === 'failure') {
    return { kind: 'refused', message: expected.message };
  }
  if (actual.kind === 'failure') {
    return { kind: 'refused', message: actual.message };
  }
  const differs =
    expected.value !== undefined && actual.value !== undefined && expected.value !== actual.value;
  return differs ? { kind: 'drifted', path: targetPath } : { kind: 'clean' };
}

function bytesEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) {
    return false;
  }
  return left.every((byte, index) => byte === right[index]);
}
