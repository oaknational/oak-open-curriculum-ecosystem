/**
 * zstd-compressed bytes read as lines, in memory: each test compresses
 * invented text with the runtime's own zstd and proves the lines read back
 * through the runtime's own decompressor and the line splitter together.
 */
import { Readable } from 'node:stream';
import { zstdCompressSync } from 'node:zlib';

import { describe, expect, it } from 'vitest';

import { nodeZstdDecompressor, zstdLines, type MakeDecompressor } from './zstd-text.js';

/** The runtime's decompressor: the supported Node has one. */
function decompressor(): MakeDecompressor {
  if (nodeZstdDecompressor === undefined) {
    throw new Error('this Node has no zstd');
  }
  return nodeZstdDecompressor;
}

/** Invented text, compressed, as a stream of chunks of a given size. */
function compressed(text: string, chunkSize: number): Readable {
  return chunked(zstdCompressSync(Buffer.from(text, 'utf8')), chunkSize);
}

function chunked(bytes: Buffer, chunkSize: number): Readable {
  const chunks: Buffer[] = [];
  for (let start = 0; start < bytes.length; start += chunkSize) {
    chunks.push(bytes.subarray(start, start + chunkSize));
  }
  return Readable.from(chunks);
}

async function collect(lines: AsyncIterable<string>): Promise<readonly string[]> {
  const collected: string[] = [];
  for await (const line of lines) {
    collected.push(line);
  }
  return collected;
}

const padded = (n: number): string => JSON.stringify({ n, pad: 'x'.repeat(200) });
const MANY = Array.from({ length: 5000 }, (_, n) => padded(n));
/** Lines that do not compress to almost nothing, so half the compressed bytes hold many of them. */
const VARIED = Array.from({ length: 5000 }, (_, n) =>
  JSON.stringify({ n, pad: String(n * 7919).repeat(20) }),
);

describe('zstdLines', () => {
  it('reads the records of compressed JSONL, keeping the characters only readline splits on', async () => {
    const text = '{"n":1,"text":"caf\u00e9 \u2028 one"}\n{"n":2}\n';

    const lines = await collect(zstdLines(compressed(text, 7), decompressor()));

    expect(lines.map((line): unknown => JSON.parse(line))).toEqual([
      { n: 1, text: 'caf\u00e9 \u2028 one' },
      { n: 2 },
    ]);
  });

  it('reads every line of a text far longer than one chunk', async () => {
    const lines = await collect(
      zstdLines(compressed(`${MANY.join('\n')}\n`, 4096), decompressor()),
    );

    expect(lines).toEqual(MANY);
  });

  it('lets a reader stop after the first line', async () => {
    const lines = zstdLines(compressed(`${MANY.join('\n')}\n`, 4096), decompressor());

    let first: string | undefined;
    for await (const line of lines) {
      first = line;
      break;
    }

    expect(first).toBe(padded(0));
  });

  it('rejects when the bytes are not zstd', async () => {
    const reading = collect(
      zstdLines(Readable.from([Buffer.from('plain text\n')]), decompressor()),
    );

    await expect(reading).rejects.toThrow();
  });

  it('rejects when the file holds no byte at all', async () => {
    const reading = collect(zstdLines(Readable.from([]), decompressor()));

    await expect(reading).rejects.toThrow();
  });

  it('gives the lines before the place a file was cut off, and then rejects', async () => {
    const whole = zstdCompressSync(Buffer.from(`${VARIED.join('\n')}\n`, 'utf8'));
    const cutOff = whole.subarray(0, Math.floor(whole.length / 2));
    const read: string[] = [];

    const reading = (async (): Promise<void> => {
      for await (const line of zstdLines(chunked(cutOff, 4096), decompressor())) {
        read.push(line);
      }
    })();

    await expect(reading).rejects.toThrow();
    expect(read.length).toBeGreaterThan(0);
    expect(read.length).toBeLessThan(VARIED.length);
    expect(read[0]).toBe(VARIED[0]);
  });
});
