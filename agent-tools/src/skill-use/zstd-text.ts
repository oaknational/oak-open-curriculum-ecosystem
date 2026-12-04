/**
 * Bytes compressed with zstd, read as lines of text. No file is read here:
 * the caller hands over the bytes as a stream, so the decoding is proven in
 * memory.
 *
 * @packageDocumentation
 */
import { pipeline, type Readable, type Transform } from 'node:stream';
import zlib from 'node:zlib';

import { splitLines } from '../arc-metrics/split-lines.js';

/** Makes a stream that turns zstd-compressed bytes into the bytes they hold. */
export type MakeDecompressor = () => Transform;

/**
 * The runtime's zstd decompressor, or `undefined` on a Node that has none
 * (zstd came to `node:zlib` after the other formats). The module is read as
 * a whole so that a runtime without it still loads this file.
 */
export const nodeZstdDecompressor: MakeDecompressor | undefined =
  'createZstdDecompress' in zlib ? () => zlib.createZstdDecompress() : undefined;

/**
 * The lines of zstd-compressed UTF-8 text.
 *
 * @param compressed - The compressed bytes.
 * @param decompressor - Makes the stream that decompresses them.
 * @returns The lines of the text, split on the newline alone, without
 *   terminators. The streams are joined by `pipeline`, so a failure of either
 *   reaches the reader, and a reader that stops early closes both.
 */
export function zstdLines(
  compressed: Readable,
  decompressor: MakeDecompressor,
): AsyncIterable<string> {
  return splitLines(textOf(compressed, decompressor));
}

async function* textOf(
  compressed: Readable,
  decompressor: MakeDecompressor,
): AsyncIterable<string> {
  const text = pipeline(compressed, decompressor(), () => undefined);
  text.setEncoding('utf8');
  for await (const chunk of text) {
    if (typeof chunk === 'string') {
      yield chunk;
    }
  }
}
