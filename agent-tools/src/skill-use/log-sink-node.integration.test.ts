/**
 * The production write seam, over literal operations: what a git answer is
 * read as, the steps a log write takes, and what it refuses. Each test proves
 * the result returned, and the file changes asked for where the result alone
 * does not show them.
 */
import { describe, expect, it } from 'vitest';

import { logSinkOver, type LogSinkOps } from './log-sink-node.js';

const LOG = '/work/primary/.agent/skills/cognition/reason/logs/use.jsonl';
const LOGS_DIR = '/work/primary/.agent/skills/cognition/reason/logs';
const REL = '.agent/skills/cognition/reason/logs/use.jsonl';

const denied = (): Promise<void> =>
  Promise.reject(
    Object.assign(new Error(`EACCES: permission denied, open '${LOG}'`), { code: 'EACCES' }),
  );

describe('logSinkOver: write', () => {
  it('makes the folder private, then writes the log whole into a file private from the start', async () => {
    const changes: string[] = [];
    const ops: LogSinkOps = {
      uid: 501,
      gitStatus: () => 0,
      entryKind: async (path) => (path === LOGS_DIR ? 'directory' : 'absent'),
      makeDirectory: async (path, mode) => {
        changes.push(`mkdir ${path} ${mode.toString(8)}`);
      },
      setMode: async (path, mode) => {
        changes.push(`chmod ${path} ${mode.toString(8)}`);
      },
      writeAtomically: async (path, text, mode) => {
        changes.push(`write ${path} ${JSON.stringify(text)} ${mode.toString(8)}`);
      },
    };

    const written = await logSinkOver(ops).write(LOG, 'text\n');

    expect(written.ok).toBe(true);
    expect(changes).toEqual([
      `mkdir ${LOGS_DIR} 700`,
      `chmod ${LOGS_DIR} 700`,
      String.raw`write ${LOG} "text\n" 600`,
    ]);
  });

  it.each([
    ['the log is a link', LOG],
    ['the log folder is a link', LOGS_DIR],
  ])('refuses, changing nothing, when %s', async (_what, linked) => {
    const changes: string[] = [];
    const change = async (path: string): Promise<void> => {
      changes.push(path);
    };
    const ops: LogSinkOps = {
      uid: 501,
      gitStatus: () => 0,
      entryKind: async (path) => (path === linked ? 'other' : 'directory'),
      makeDirectory: change,
      setMode: change,
      writeAtomically: change,
    };

    const written = await logSinkOver(ops).write(LOG, 'text\n');

    expect(written).toEqual({ ok: false, error: { code: 'NOT_A_REGULAR_FILE' } });
    expect(changes).toEqual([]);
  });

  it('refuses before touching anything where the platform gives the process no owner', async () => {
    const changes: string[] = [];
    const change = async (path: string): Promise<void> => {
      changes.push(path);
    };
    const ops: LogSinkOps = {
      uid: undefined,
      gitStatus: () => 0,
      entryKind: async () => 'absent',
      makeDirectory: change,
      setMode: change,
      writeAtomically: change,
    };

    const written = await logSinkOver(ops).write(LOG, 'text\n');

    expect(written).toEqual({ ok: false, error: { code: 'NO_POSIX_OWNERSHIP' } });
    expect(changes).toEqual([]);
  });

  it("returns a failed step's code, never its message", async () => {
    const ops: LogSinkOps = {
      uid: 501,
      gitStatus: () => 0,
      entryKind: async () => 'absent',
      makeDirectory: async () => undefined,
      setMode: async () => undefined,
      writeAtomically: denied,
    };

    expect(await logSinkOver(ops).write(LOG, 'text\n')).toEqual({
      ok: false,
      error: { code: 'EACCES' },
    });
  });
});

/** Operations over a log of one kind in a plain folder, recording each mode change. */
const opsOver = (
  kind: 'file' | 'directory' | 'other' | 'absent',
  changes: string[],
): LogSinkOps => ({
  uid: 501,
  gitStatus: () => 0,
  entryKind: async (path) => (path === LOG ? kind : 'directory'),
  makeDirectory: async () => undefined,
  setMode: async (path, mode) => {
    changes.push(`chmod ${path} ${mode.toString(8)}`);
  },
  writeAtomically: async () => undefined,
});

describe('logSinkOver: holdPrivate', () => {
  it('makes a log that is there, and its folder, private to the invoking user', async () => {
    const changes: string[] = [];

    const held = await logSinkOver(opsOver('file', changes)).holdPrivate(LOG);

    expect(held.ok).toBe(true);
    expect(changes).toEqual([`chmod ${LOGS_DIR} 700`, `chmod ${LOG} 600`]);
  });

  it('does nothing where there is no log', async () => {
    const changes: string[] = [];

    const held = await logSinkOver(opsOver('absent', changes)).holdPrivate(LOG);

    expect([held.ok, changes]).toEqual([true, []]);
  });

  it('refuses a log that is a link, and changes no mode through it', async () => {
    const changes: string[] = [];

    const held = await logSinkOver(opsOver('other', changes)).holdPrivate(LOG);

    expect(held).toEqual({ ok: false, error: { code: 'NOT_A_REGULAR_FILE' } });
    expect(changes).toEqual([]);
  });
});

describe('logSinkOver: checkIgnored', () => {
  const opsAnswering = (status: number | undefined): LogSinkOps => ({
    uid: 501,
    gitStatus: () => status,
    entryKind: async () => 'absent',
    makeDirectory: async () => undefined,
    setMode: async () => undefined,
    writeAtomically: async () => undefined,
  });

  it('reads exit status 0 as ignored', () => {
    expect(logSinkOver(opsAnswering(0)).checkIgnored('/work/primary', REL)).toEqual({
      ignored: true,
    });
  });

  it.each([
    [1, 'git does not ignore it'],
    [128, 'git could not say whether it ignores it (exit 128)'],
    [undefined, 'git could not say whether it ignores it (git did not run)'],
  ])('reads exit status %j as not ignored, with the reason', (status, reason) => {
    expect(logSinkOver(opsAnswering(status)).checkIgnored('/work/primary', REL)).toEqual({
      ignored: false,
      reason,
    });
  });
});
