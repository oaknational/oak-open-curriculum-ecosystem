/**
 * How one skill's log takes a harvest: the lines of the sessions scanned are
 * replaced, every other line is kept. Each test merges literal lines and
 * proves the resulting text and what the merge says it did.
 */
import { describe, expect, it } from 'vitest';

import type { UseLine } from './log-line.js';
import { mergeLog, pruneLog, savedLinesOf } from './log-merge.js';
import type { ScannedSessions } from './scanned-sessions.js';

const at = (n: number): string => `2026-11-20T10:00:${String(n).padStart(2, '0')}.000Z`;

const ask = (n: number, session: string, textRead = false): UseLine => ({
  at: at(n),
  session,
  by: 'owner',
  how: 'command',
  skill: 'reason',
  when: 'later',
  text_read: textRead,
});

const read = (n: number, session: string): UseLine => ({
  at: at(n),
  session,
  by: 'agent',
  how: 'read',
  skill: 'reason',
  authoring: false,
});

const fileOf = (...lines: readonly string[]): string => lines.map((line) => `${line}\n`).join('');
/** A line's text: each literal above is written with its keys in the log's order. */
const textOf = (line: UseLine): string => JSON.stringify(line);
const logOf = (...lines: readonly UseLine[]): string => fileOf(...lines.map(textOf));

/** Sessions whose main record and sub-agent records were both scanned. */
const scanned = (...sessions: readonly string[]): ScannedSessions =>
  scannedOnClaude(sessions, sessions);

/** Claude Code sessions scanned, by which of their records were; no Codex session. */
const scannedOnClaude = (
  main: readonly string[],
  subagent: readonly string[],
): ScannedSessions => ({
  claude: { main: new Set(main), subagent: new Set(subagent) },
  codex: { main: new Set(), subagent: new Set() },
});

describe('mergeLog', () => {
  it('writes the lines of a first harvest in time order, each one added', () => {
    const merged = mergeLog({
      existing: '',
      scanned: scanned('aaaaaaaa'),
      fresh: [read(3, 'aaaaaaaa'), ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa')],
    });

    expect(merged).toEqual({
      text: logOf(ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa'), read(3, 'aaaaaaaa')),
      changed: true,
      added: 3,
      corrected: 0,
      removed: 0,
      keptUnread: 0,
    });
  });

  it('changes nothing when a session is harvested again and says the same', () => {
    const lines = [ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa')];
    const first = mergeLog({ existing: '', scanned: scanned('aaaaaaaa'), fresh: lines });

    const second = mergeLog({
      existing: first.text,
      scanned: scanned('aaaaaaaa'),
      fresh: [...lines].reverse(),
    });

    expect(second).toEqual({
      text: first.text,
      changed: false,
      added: 0,
      corrected: 0,
      removed: 0,
      keptUnread: 0,
    });
  });

  it('corrects a line whose derived keys changed, and adds the line that changed them', () => {
    const merged = mergeLog({
      existing: logOf(ask(1, 'aaaaaaaa', false)),
      scanned: scanned('aaaaaaaa'),
      fresh: [ask(1, 'aaaaaaaa', true), read(2, 'aaaaaaaa')],
    });

    expect(merged.text).toBe(logOf(ask(1, 'aaaaaaaa', true), read(2, 'aaaaaaaa')));
    expect([merged.changed, merged.added, merged.corrected, merged.removed]).toEqual([
      true,
      1,
      1,
      0,
    ]);
  });

  it('keeps the lines of a session that was not scanned exactly as they stand', () => {
    const handWritten =
      '{"session":"bbbbbbbb","at":"2026-11-20T10:00:02.000Z","skill":"reason","how":"read","by":"agent","extra":1}';

    const merged = mergeLog({
      existing: fileOf(handWritten),
      scanned: scanned('aaaaaaaa'),
      fresh: [ask(1, 'aaaaaaaa'), read(3, 'aaaaaaaa')],
    });

    expect(merged.text).toBe(
      fileOf(textOf(ask(1, 'aaaaaaaa')), handWritten, textOf(read(3, 'aaaaaaaa'))),
    );
    expect([merged.added, merged.removed]).toEqual([2, 0]);
  });

  it('removes a line of a scanned session that the session no longer yields', () => {
    const merged = mergeLog({
      existing: logOf(ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa'), read(3, 'bbbbbbbb')),
      scanned: scanned('aaaaaaaa'),
      fresh: [ask(1, 'aaaaaaaa')],
    });

    expect(merged.text).toBe(logOf(ask(1, 'aaaaaaaa'), read(3, 'bbbbbbbb')));
    expect([merged.changed, merged.added, merged.corrected, merged.removed]).toEqual([
      true,
      0,
      0,
      1,
    ]);
  });

  it('keeps a line it cannot read, moves it to the top once, and leaves it there', () => {
    const note = '{"at":"2026-11-20T10:00:02.000Z","session":"aaaaaaaa","how":"note","text":"x"}';
    const torn = '{"at":"2026-11-20T10:00:03.000Z","sess';
    const existing = fileOf(textOf(ask(1, 'aaaaaaaa')), note, torn);

    const first = mergeLog({
      existing,
      scanned: scanned('aaaaaaaa'),
      fresh: [ask(1, 'aaaaaaaa')],
    });
    const second = mergeLog({
      existing: first.text,
      scanned: scanned('aaaaaaaa'),
      fresh: [ask(1, 'aaaaaaaa')],
    });

    expect(first.text).toBe(fileOf(note, torn, textOf(ask(1, 'aaaaaaaa'))));
    expect([first.changed, first.keptUnread]).toEqual([true, 2]);
    expect([second.text, second.changed, second.keptUnread]).toEqual([first.text, false, 2]);
  });

  it('orders lines of one time by session, then user, then way of use', () => {
    const call: UseLine = { ...read(1, 'aaaaaaaa'), how: 'call', authoring: undefined };
    const subagentRead: UseLine = { ...read(1, 'aaaaaaaa'), by: 'subagent' };

    const merged = mergeLog({
      existing: logOf(read(1, 'bbbbbbbb')),
      scanned: scanned('aaaaaaaa'),
      fresh: [subagentRead, ask(1, 'aaaaaaaa'), read(1, 'aaaaaaaa'), call],
    });

    expect(merged.text).toBe(
      logOf(call, read(1, 'aaaaaaaa'), ask(1, 'aaaaaaaa'), subagentRead, read(1, 'bbbbbbbb')),
    );
  });

  it('replaces the owner and agent lines of a session only when its main record was scanned', () => {
    const subagentRead: UseLine = { ...read(3, 'aaaaaaaa'), by: 'subagent' };
    const existing = logOf(ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa'), subagentRead);

    const merged = mergeLog({
      existing,
      scanned: scannedOnClaude([], ['aaaaaaaa']),
      fresh: [],
    });

    expect(merged.text).toBe(logOf(ask(1, 'aaaaaaaa'), read(2, 'aaaaaaaa')));
    expect(merged.removed).toBe(1);
  });

  it("replaces a session's sub-agent lines only when its sub-agent records were scanned", () => {
    const subagentRead: UseLine = { ...read(3, 'aaaaaaaa'), by: 'subagent' };
    const existing = logOf(ask(1, 'aaaaaaaa'), subagentRead);

    const merged = mergeLog({
      existing,
      scanned: scannedOnClaude(['aaaaaaaa'], []),
      fresh: [ask(1, 'aaaaaaaa', true)],
    });

    expect(merged.text).toBe(logOf(ask(1, 'aaaaaaaa', true), subagentRead));
    expect([merged.corrected, merged.removed]).toEqual([1, 0]);
  });

  it('corrects a line whose records were not all scanned when the session was read whole and yields it again', () => {
    const kept: UseLine = { ...read(3, 'aaaaaaaa'), by: 'subagent', authoring: false };
    const fresh: UseLine = { ...kept, authoring: true };

    const merged = mergeLog({
      existing: logOf(kept),
      scanned: scannedOnClaude(['aaaaaaaa'], []),
      fresh: [fresh],
    });

    expect(merged.text).toBe(logOf(fresh));
    expect([merged.added, merged.corrected, merged.removed]).toEqual([0, 1, 0]);
  });

  it('keeps a saved line of a session not read whole as it stands, whatever the same record says now', () => {
    const saved: UseLine = { ...read(3, 'aaaaaaaa'), authoring: true };
    const now: UseLine = { ...saved, authoring: false };

    const merged = mergeLog({
      existing: logOf(saved),
      scanned: scanned(),
      fresh: [now],
    });

    expect(merged.text).toBe(logOf(saved));
    expect([merged.changed, merged.added, merged.corrected, merged.removed]).toEqual([
      false,
      0,
      0,
      0,
    ]);
  });

  it('adds the lines of a session not read whole that the log did not hold', () => {
    const saved: UseLine = { ...read(3, 'aaaaaaaa'), authoring: true };
    const isNew = read(5, 'aaaaaaaa');

    const merged = mergeLog({
      existing: logOf(saved),
      scanned: scanned(),
      fresh: [{ ...saved, authoring: false }, isNew],
    });

    expect(merged.text).toBe(logOf(saved, isNew));
    expect([merged.added, merged.corrected, merged.removed]).toEqual([1, 0, 0]);
  });

  it('adds no line that a log with no skill now still holds for a session not read whole', () => {
    const saved: UseLine = { ...read(3, 'aaaaaaaa'), authoring: true };

    const merged = mergeLog({
      existing: '',
      scanned: scanned(),
      fresh: [{ ...saved, authoring: false }],
      savedElsewhere: savedLinesOf(logOf(saved), scanned()),
    });

    expect([merged.text, merged.added]).toEqual(['', 0]);
  });

  it('ends a log that lacked its last line break with one', () => {
    const existing = textOf(read(1, 'bbbbbbbb'));

    const merged = mergeLog({ existing, scanned: scanned('aaaaaaaa'), fresh: [] });

    expect([merged.text, merged.changed]).toEqual([`${existing}\n`, true]);
  });

  it('leaves a log that is not there, with nothing to add, not there', () => {
    const merged = mergeLog({ existing: '', scanned: scanned('aaaaaaaa'), fresh: [] });

    expect([merged.text, merged.changed]).toEqual(['', false]);
  });
});

describe('pruneLog', () => {
  const current = new Set(['reason']);

  it('removes the lines of scanned sessions that name a current skill, and keeps every other line', () => {
    const elsewhere: UseLine = { ...read(4, 'aaaaaaaa'), skill: 'retired' };
    const torn = '{"at":"2026-11-20T10:00:03.000Z","sess';
    const existing = fileOf(
      torn,
      textOf(ask(1, 'aaaaaaaa')),
      textOf(read(2, 'bbbbbbbb')),
      textOf(elsewhere),
    );

    const pruned = pruneLog({ existing, scanned: scanned('aaaaaaaa'), currentSkills: current });

    expect(pruned).toEqual({
      text: fileOf(torn, textOf(read(2, 'bbbbbbbb')), textOf(elsewhere)),
      changed: true,
      removed: 1,
    });
  });

  it('leaves a log with no such line exactly as it stands', () => {
    const existing = `${textOf(read(2, 'bbbbbbbb'))}\n\n${textOf(read(1, 'bbbbbbbb'))}`;

    const pruned = pruneLog({ existing, scanned: scanned('aaaaaaaa'), currentSkills: current });

    expect(pruned).toEqual({ text: existing, changed: false, removed: 0 });
  });
});
