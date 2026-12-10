/**
 * Unit tests for the skill eval fixture boundary.
 *
 * @remarks
 * Each test describes one shape of fixture text and the parse result the
 * boundary must return for it: a conforming fixture parses to its typed
 * value; a malformed one is refused with the boundary named. Literal inputs,
 * no IO.
 */

import { unwrapErr, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseSkillEvalsFixture, parseTriggerValidation } from './fixture.js';

const conformingFixture = JSON.stringify({
  skill_name: 'user-value',
  evals: [
    {
      id: 1,
      prompt: 'Rework these stories.',
      expected_output: 'A provisional model.',
      assertions: ['The dashboard is a proposed response', 'No quotations are invented'],
    },
  ],
});

/** The text of a one-case fixture whose case declares the given workspace. */
function withWorkspace(workspace: readonly object[]): string {
  return JSON.stringify({
    skill_name: 'plan',
    evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'], workspace }],
  });
}

describe('parseSkillEvalsFixture', () => {
  it('parses a conforming fixture to its cases', () => {
    const fixture = unwrapOrThrow(parseSkillEvalsFixture(conformingFixture));
    expect(fixture.skill_name).toBe('user-value');
    expect(fixture.evals[0]?.assertions).toHaveLength(2);
  });

  it('refuses text that is not JSON, naming the file', () => {
    expect(unwrapErr(parseSkillEvalsFixture('{not json')).message).toContain('evals.json');
  });

  it('refuses a case without assertions, naming the file', () => {
    const text = JSON.stringify({
      skill_name: 'user-value',
      evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: [] }],
    });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('evals.json');
  });

  it('parses the skills a handoff case expects to reach, and refuses an empty list', () => {
    const one = { id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'] };
    const declared = JSON.stringify({
      skill_name: 'plan',
      evals: [{ ...one, skills_expected: ['user-value', 'specify'] }],
    });
    expect(unwrapOrThrow(parseSkillEvalsFixture(declared)).evals[0]?.skills_expected).toEqual([
      'user-value',
      'specify',
    ]);
    const empty = JSON.stringify({ skill_name: 'plan', evals: [{ ...one, skills_expected: [] }] });
    expect(unwrapErr(parseSkillEvalsFixture(empty)).message).toContain('skills_expected');
  });

  it('parses the workspace files a case declares, a dot-leading directory and file name among them', () => {
    const workspace = [
      { path: '.agent/plans/active/intake.plan.md', content: '# Intake\n' },
      { path: '.gitignore', content: '' },
      { path: 'notes/a..b.md', content: 'x' },
    ];
    expect(
      unwrapOrThrow(parseSkillEvalsFixture(withWorkspace(workspace))).evals[0]?.workspace,
    ).toEqual(workspace);
  });

  it.each([
    { why: 'an absolute path', path: '/etc/hosts' },
    { why: 'a path that climbs out', path: 'plans/../../outside.md' },
    { why: 'a path with a dot segment', path: './plans/a.md' },
    { why: 'a path with a backslash', path: String.raw`plans\a.md` },
    { why: 'a path with a trailing slash', path: 'plans/' },
    { why: 'a path with a space', path: 'plans/a b.md' },
    { why: 'a path with a shell character', path: 'plans/$(x).md' },
    { why: 'an empty path', path: '' },
  ])('refuses a workspace file at $why', ({ path }) => {
    const text = withWorkspace([{ path, content: 'x' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      'workspace path must be relative, with no dot segment',
    );
  });

  it.each([
    { path: '.claude/settings.json' },
    { path: '.CLAUDE/skills/plan/SKILL.md' },
    { path: '.mcp.json' },
    { path: 'CLAUDE.md' },
    { path: 'docs/claude.md' },
    { path: 'CLAUDE.local.md' },
    { path: '.git/hooks/pre-commit' },
  ])('refuses the workspace path $path, which would configure the session', ({ path }) => {
    const text = withWorkspace([{ path, content: 'x' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      'workspace path must not name session configuration',
    );
  });

  it('refuses an empty workspace list', () => {
    expect(unwrapErr(parseSkillEvalsFixture(withWorkspace([]))).message).toContain('workspace');
  });

  it('refuses an unknown key on a workspace file', () => {
    const text = withWorkspace([{ path: 'a.md', content: 'x', mode: '755' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('mode');
  });

  it.each([
    { why: 'the same path twice', first: 'a.md', second: 'a.md' },
    { why: 'two paths that differ only by case', first: 'README.md', second: 'readme.md' },
    { why: 'a file that is also a directory of another', first: 'a', second: 'a/b.md' },
  ])('refuses $why in one case, naming the case and both paths', ({ first, second }) => {
    const text = withWorkspace([
      { path: first, content: 'x' },
      { path: second, content: 'y' },
    ]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      `case 1 declares workspace files '${first}' and '${second}', which cannot both exist`,
    );
  });

  it('refuses duplicate case ids', () => {
    const one = { id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'] };
    const text = JSON.stringify({ skill_name: 'user-value', evals: [one, one] });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('duplicate case id 1');
  });

  it('refuses an unknown key, so a misspelt field never passes silently', () => {
    const text = JSON.stringify({
      skill_name: 'user-value',
      evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'], asserts: [] }],
    });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('asserts');
  });
});

describe('parseTriggerValidation', () => {
  it('parses a list of trigger examples', () => {
    const examples = unwrapOrThrow(
      parseTriggerValidation(
        JSON.stringify([
          { query: 'Rework these stories', should_trigger: true },
          { query: 'Implement the settled heap', should_trigger: false },
        ]),
      ),
    );
    expect(examples.map((example) => example.should_trigger)).toEqual([true, false]);
  });

  it('refuses an example whose should_trigger is not a boolean, naming the file', () => {
    const text = JSON.stringify([{ query: 'q', should_trigger: 'yes' }]);
    expect(unwrapErr(parseTriggerValidation(text)).message).toContain('trigger-validation.json');
  });
});
