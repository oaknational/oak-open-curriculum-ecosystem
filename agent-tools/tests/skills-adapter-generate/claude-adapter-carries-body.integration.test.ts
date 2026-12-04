import { afterEach, describe, expect, it } from 'vitest';

import { adapterStubPointerLine } from '../../src/skills-adapter-generate/adapter-stub';
import { checkAdapters } from '../../src/skills-adapter-generate/checker';
import { generateAdapters } from '../../src/skills-adapter-generate/generator';

import {
  cleanupSandboxes,
  readRepoBytes,
  sandboxRepo,
  writeRepoFile,
} from './test-helpers/skills-repo-sandbox';

const CANONICAL = [
  '---',
  'name: commit',
  'description: Commit workflow.',
  '---',
  '',
  '# Commit',
  '',
  'Read [the method](references/method.md) and [the rule](../../../rules/a-rule.md).',
  '',
].join('\n');

/** The two-line stub every earlier run wrote, on either surface. */
const stub = (surfaceLabel: string): string =>
  `---\nname: oak-commit\ndescription: Commit workflow.\n---\n\n# Commit (${surfaceLabel})\n\n${adapterStubPointerLine('change-custody/commit/SKILL-CANONICAL.md')}\n`;

const CLAUDE_ADAPTER = '.claude/skills/oak-commit/SKILL.md';
const AGENTS_ADAPTER = '.agents/skills/oak-commit/SKILL.md';

const text = (root: string, relPath: string): string =>
  new TextDecoder().decode(readRepoBytes(root, relPath));

/** A repository as an earlier run left it: one canonical, a two-line stub on each surface. */
function repoWithEarlierStubs(): string {
  const root = sandboxRepo();
  writeRepoFile(root, '.agent/skills/change-custody/commit/SKILL-CANONICAL.md', CANONICAL);
  writeRepoFile(root, '.agent/skills/change-custody/commit/references/method.md', '# Method\n');
  writeRepoFile(root, CLAUDE_ADAPTER, stub('Claude Code'));
  writeRepoFile(root, AGENTS_ADAPTER, stub('Cross-tool'));
  return root;
}

afterEach(() => {
  cleanupSandboxes();
});

describe('a generate run over the two-line stubs an earlier run wrote', () => {
  it('replaces the Claude stub with the canonical body under the marker, refusing nothing', async () => {
    const root = repoWithEarlierStubs();

    const outcome = await generateAdapters({ repoRoot: root, prefix: 'oak-' });

    expect(outcome.refused).toEqual([]);
    expect(text(root, CLAUDE_ADAPTER)).toBe(
      [
        '---',
        'name: oak-commit',
        'description: Commit workflow.',
        '---',
        '',
        '<!-- Generated from `.agent/skills/change-custody/commit/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->',
        '',
        '# Commit',
        '',
        'Read [the method](../../../.agent/skills/change-custody/commit/references/method.md) and [the rule](../../../.agent/rules/a-rule.md).',
        '',
      ].join('\n'),
    );
  });

  it('leaves the cross-tool stub byte-identical', async () => {
    const root = repoWithEarlierStubs();

    await generateAdapters({ repoRoot: root, prefix: 'oak-' });

    expect(text(root, AGENTS_ADAPTER)).toBe(stub('Cross-tool'));
  });

  it('leaves both surfaces clean under the checker, and a second run changes nothing', async () => {
    const root = repoWithEarlierStubs();
    await generateAdapters({ repoRoot: root, prefix: 'oak-' });
    const afterFirstRun = text(root, CLAUDE_ADAPTER);

    const outcome = await generateAdapters({ repoRoot: root, prefix: 'oak-' });
    const check = await checkAdapters({ repoRoot: root, prefix: 'oak-' });

    expect(outcome.refused).toEqual([]);
    expect(text(root, CLAUDE_ADAPTER)).toBe(afterFirstRun);
    expect([check.drifted, check.missing, check.refused, check.stale]).toEqual([[], [], [], []]);
  });
});
