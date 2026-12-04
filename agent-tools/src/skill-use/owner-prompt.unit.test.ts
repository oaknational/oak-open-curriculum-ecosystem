/**
 * What an owner prompt's text says about commands: the command it opens with,
 * and the commands it mentions. Each test proves the reading of a literal
 * prompt text.
 */
import { describe, expect, it } from 'vitest';

import { readOwnerPrompt } from './owner-prompt.js';

const command = (name: string, args?: string): string =>
  [
    `<command-message>${name}</command-message>`,
    `<command-name>/${name}</command-name>`,
    ...(args === undefined ? [] : [`<command-args>${args}</command-args>`]),
  ].join('\n');

describe('readOwnerPrompt', () => {
  it('reads a plain prompt as no command, and finds the command it mentions', () => {
    expect(readOwnerPrompt('Think it through with /ex-reason before you plan.')).toEqual({
      command: undefined,
      mentions: ['ex-reason'],
    });
  });

  it('reads a typed command by its name, without the slash', () => {
    expect(readOwnerPrompt(command('ex-reason'))).toEqual({ command: 'ex-reason', mentions: [] });
  });

  it('finds the mentions of a typed command in its arguments alone', () => {
    expect(
      readOwnerPrompt(command('ex-reason', 'the design, then /ex-plan\nand /ex-plan')),
    ).toEqual({ command: 'ex-reason', mentions: ['ex-plan'] });
  });

  it('reads the arguments of a command whose text holds several lines', () => {
    const text = command('ex-plan', 'see /ex-reason\n\n(/ex-user-value) and `/ex-gates`');

    expect(readOwnerPrompt(text).mentions).toEqual(['ex-reason', 'ex-user-value', 'ex-gates']);
  });

  it.each([
    ['at the start', '/ex-reason first'],
    ['after a line break', 'first\n/ex-reason'],
    ['at the end of a sentence', 'Use /ex-reason.'],
    ['in brackets', 'a lens (/ex-reason) here'],
    ['in quotation marks', 'run "/ex-reason" now'],
    ['before a colon', '/ex-reason: the design'],
  ])('finds a mention %s', (_where, text) => {
    expect(readOwnerPrompt(text).mentions).toEqual(['ex-reason']);
  });

  it.each([
    ['inside an adapter path', 'read .claude/skills/ex-reason/SKILL.md'],
    ['after a path segment', 'see a/ex-reason'],
    ['inside a URL', 'see https://example.org/ex-reason for it'],
    ['after a second slash', '//ex-reason'],
    ['after a dot', './ex-reason'],
    ['after a hyphen', 'pre-/ex-reason'],
    ['without its slash', 'apply ex-reason here'],
  ])('finds no mention %s', (_where, text) => {
    expect(readOwnerPrompt(text).mentions).toEqual([]);
  });

  it('reads a longer name whole, never as the shorter name it starts with', () => {
    expect(readOwnerPrompt('/ex-start-right-team then /ex-start-right').mentions).toEqual([
      'ex-start-right-team',
      'ex-start-right',
    ]);
  });

  it("finds no mention in a plugin's command, written with the plugin's name and a colon before the skill's", () => {
    expect(readOwnerPrompt('try /ex-vendor:ex-reason and then /ex-plan').mentions).toEqual([
      'ex-plan',
    ]);
  });
});
