/**
 * The use-log line: how it is written, how a line of a log file is read back,
 * and what makes two lines the same record. Each test proves the text or the
 * reading for a literal line.
 */
import { describe, expect, it } from 'vitest';

import {
  identityOf,
  isLogTime,
  readLogLine,
  sessionKeyOf,
  writeLogLine,
  withAuthoring,
  type UseLine,
} from './log-line.js';

const ask: UseLine = {
  at: '2026-11-20T10:00:00.000Z',
  session: 'abcdef12',
  by: 'owner',
  how: 'command',
  skill: 'reason',
  when: 'first',
  text_read: false,
};

describe('writeLogLine', () => {
  it('writes the keys in the log order, whatever order the line was built in', () => {
    const built: UseLine = {
      authoring: true,
      text_read: true,
      prompted: false,
      when: 'later',
      skill: 'reason',
      how: 'call',
      by: 'agent',
      session: 'abcdef12',
      at: '2026-11-20T10:00:00.000Z',
    };

    expect(writeLogLine(built)).toBe(
      '{"at":"2026-11-20T10:00:00.000Z","session":"abcdef12","by":"agent","how":"call","skill":"reason","when":"later","prompted":false,"text_read":true,"authoring":true}',
    );
  });

  it('leaves out the keys that do not apply to the line', () => {
    expect(
      writeLogLine({
        at: '2026-11-20T10:00:00.000Z',
        session: 'abcdef12',
        by: 'subagent',
        how: 'call',
        skill: 'reason',
      }),
    ).toBe(
      '{"at":"2026-11-20T10:00:00.000Z","session":"abcdef12","by":"subagent","how":"call","skill":"reason"}',
    );
  });
});

describe('readLogLine', () => {
  it('reads back a line as it was written', () => {
    expect(readLogLine(writeLogLine(ask))).toEqual({ kind: 'recognised', line: ask });
  });

  it.each([
    ['a way of use this version does not know', { ...ask, how: 'note' }],
    ['a line with no time', { session: 'abcdef12', by: 'owner', how: 'command', skill: 'reason' }],
    ['a user this version does not know', { ...ask, by: 'reviewer' }],
    ['a time that is not a time', { ...ask, at: 'yesterday' }],
    ['a time with text after it', { ...ask, at: '2026-11-20T10:00:00.000Z\n/fake-home/notes' }],
    ['a session that is not eight hexadecimal characters', { ...ask, session: '../../etc' }],
    ['a session of the wrong length', { ...ask, session: 'abcdef123' }],
  ])('reads %s as unrecognised', (_what, value) => {
    expect(readLogLine(JSON.stringify(value))).toEqual({ kind: 'unrecognised' });
  });

  it.each([
    ['text that is not JSON', '{"at":"2026-11-20T10:00:00.000Z","sess'],
    ['a value that is no record', '"command"'],
    ['a list', '[]'],
  ])('reads %s as unreadable', (_what, text) => {
    expect(readLogLine(text)).toEqual({ kind: 'unreadable' });
  });
});

describe('withAuthoring', () => {
  const read: UseLine = { ...ask, by: 'agent', how: 'read', when: undefined, text_read: undefined };

  it('marks each read and shell line by whether its skill was edited in the session', () => {
    const lines: readonly UseLine[] = [
      read,
      { ...read, how: 'shell', skill: 'plan' },
      { ...read, by: 'subagent' },
    ];

    expect(withAuthoring(lines, new Set(['reason'])).map((line) => line.authoring)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('leaves an ask and a call as they are', () => {
    const call: UseLine = { ...read, how: 'call', prompted: true, text_read: true };

    expect(withAuthoring([ask, call], new Set(['reason']))).toEqual([ask, call]);
  });
});

describe('sessionKeyOf', () => {
  it("is the first eight characters of a session's id", () => {
    expect(sessionKeyOf('abcdef12-1111-4111-8111-111111111111')).toBe('abcdef12');
  });

  it.each([['notes'], ['ABCDEF12-1111'], ['abcdef1'], ['abc/ef12-1111']])(
    'is nothing for %j, which is no session id',
    (name) => {
      expect(sessionKeyOf(name)).toBeUndefined();
    },
  );
});

describe('isLogTime', () => {
  it('holds for a date and time in UTC', () => {
    expect(isLogTime('2026-11-20T10:00:00.000Z')).toBe(true);
  });

  it.each([['2026-11-20'], ['10:00'], [''], ['2026-11-20T10:00:00.000Z and more']])(
    'does not hold for %j',
    (text) => {
      expect(isLogTime(text)).toBe(false);
    },
  );
});

describe('a line and its platform', () => {
  it('writes the platform after the session', () => {
    expect(writeLogLine({ ...ask, platform: 'codex' })).toContain(
      '"session":"abcdef12","platform":"codex","by":',
    );
  });

  it('reads a line that names no platform, as one written before a second platform was read', () => {
    expect(readLogLine(writeLogLine(ask))).toEqual({ kind: 'recognised', line: ask });
  });

  it('does not recognise a line that names a platform the tool does not read', () => {
    const text = JSON.stringify({ ...ask, platform: 'another' });

    expect(readLogLine(text)).toEqual({ kind: 'unrecognised' });
  });

  it("holds two lines apart that differ only in platform, and a line with none as Claude Code's", () => {
    expect(identityOf({ ...ask, platform: 'codex' })).not.toBe(identityOf(ask));
    expect(identityOf({ ...ask, platform: 'claude' })).toBe(identityOf(ask));
  });
});
