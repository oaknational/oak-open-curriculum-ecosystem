/**
 * A generate run carries a skill's references with their links re-pointed.
 *
 * A carried reference sits at another depth than its canonical, so a
 * relative link copied as written names a different file, or none. These
 * tests run the generator and the checker over a small repository on disk
 * and hold that every link in a carried reference resolves from the
 * adapter, that the checker agrees with what the generator wrote, and that
 * a copy carried as written reads as drift.
 */
import { posix } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { relativeLinkTargets } from '../../src/skills-adapter-generate/carried-body-links';
import { checkAdapters } from '../../src/skills-adapter-generate/checker';
import { generateAdapters } from '../../src/skills-adapter-generate/generator';

import {
  cleanupSandboxes,
  listRepoFiles,
  readRepoBytes,
  repoPathExists,
  sandboxRepo,
  writeRepoFile,
} from './test-helpers/skills-repo-sandbox';

const OPTIONS = { prefix: 'oak-' } as const;
const SURFACES = ['.claude', '.agents'] as const;

const skill = (name: string): string =>
  ['---', `name: ${name}`, `description: The ${name} workflow.`, '---', '', `# ${name}`, ''].join(
    '\n',
  );

const MERGE_READY = [
  '# Merge ready',
  '',
  'A phase of [the lifecycle](../SKILL-CANONICAL.md#phases), after [the watch](phase-5-watch.md).',
  'Hold to [the sign-off rule](../../../../rules/sign-off.md) and size the work with',
  '[proportionality](../../../cognition/proportionality/SKILL-CANONICAL.md).',
  'See [the site](https://example.org/a.md) and [below](#merge-ready).',
  '',
].join('\n');

const FLAT_METHOD = [
  '# Method',
  '',
  'Read by [the skill](../SKILL-CANONICAL.md) under [the rule](../../../rules/sign-off.md).',
  '',
].join('\n');

/** Not valid UTF-8, under a markdown name beside a script that mentions a link. */
const BINARY = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff, 0xfe, 0x0d, 0x0a]);
const SCRIPT = '# see [the skill](../SKILL-CANONICAL.md)\nprint("render")\n';

const LIFECYCLE = '.agent/skills/change-custody/pr-lifecycle';

/** A repository with a concern-tier skill and a flat one, each with references that link out. */
function repoWithLinkedReferences(): string {
  const root = sandboxRepo();
  writeRepoFile(root, `${LIFECYCLE}/SKILL-CANONICAL.md`, skill('pr-lifecycle'));
  writeRepoFile(root, `${LIFECYCLE}/references/phase-7-merge-ready.md`, MERGE_READY);
  writeRepoFile(root, `${LIFECYCLE}/references/phase-5-watch.md`, '# Watch\n');
  writeRepoFile(root, `${LIFECYCLE}/scripts/render.py`, SCRIPT);
  writeRepoFile(root, `${LIFECYCLE}/assets/mark.md`, BINARY);
  writeRepoFile(
    root,
    '.agent/skills/cognition/proportionality/SKILL-CANONICAL.md',
    skill('proportionality'),
  );
  writeRepoFile(root, '.agent/skills/plan/SKILL-CANONICAL.md', skill('plan'));
  writeRepoFile(root, '.agent/skills/plan/references/method.md', FLAT_METHOD);
  writeRepoFile(root, '.agent/rules/sign-off.md', '# Sign-off\n');
  return root;
}

const text = (root: string, relPath: string): string =>
  new TextDecoder().decode(readRepoBytes(root, relPath));

/** Every relative link in every generated markdown file that names no existing path. */
function brokenLinks(root: string): readonly string[] {
  return SURFACES.flatMap((surface) =>
    listRepoFiles(root, `${surface}/skills`)
      .filter((file) => file.endsWith('.md') && !file.endsWith('assets/mark.md'))
      .flatMap((file) => {
        const path = `${surface}/skills/${file}`;
        return relativeLinkTargets(text(root, path))
          .map((target) => target.split('#')[0] ?? '')
          .filter(
            (target) =>
              !repoPathExists(root, posix.normalize(posix.join(posix.dirname(path), target))),
          )
          .map((target) => `${path}: ${target}`);
      }),
  );
}

afterEach(() => {
  cleanupSandboxes();
});

describe('a generate run over skills whose references link out', () => {
  it.each(SURFACES)(
    'carries a concern-tier skill’s reference into %s with each link naming the file it named',
    async (surface) => {
      const root = repoWithLinkedReferences();

      const outcome = await generateAdapters({ repoRoot: root, ...OPTIONS });

      expect(outcome.refused).toEqual([]);
      expect(
        text(root, `${surface}/skills/oak-pr-lifecycle/references/phase-7-merge-ready.md`),
      ).toBe(
        [
          '# Merge ready',
          '',
          'A phase of [the lifecycle](../SKILL.md#phases), after [the watch](phase-5-watch.md).',
          'Hold to [the sign-off rule](../../../../.agent/rules/sign-off.md) and size the work with',
          '[proportionality](../../../../.agent/skills/cognition/proportionality/SKILL-CANONICAL.md).',
          'See [the site](https://example.org/a.md) and [below](#merge-ready).',
          '',
        ].join('\n'),
      );
    },
  );

  it.each(SURFACES)('carries a flat skill’s reference into %s the same way', async (surface) => {
    const root = repoWithLinkedReferences();

    await generateAdapters({ repoRoot: root, ...OPTIONS });

    expect(text(root, `${surface}/skills/oak-plan/references/method.md`)).toBe(
      [
        '# Method',
        '',
        'Read by [the skill](../SKILL.md) under [the rule](../../../../.agent/rules/sign-off.md).',
        '',
      ].join('\n'),
    );
  });

  it('leaves no relative link in a generated markdown file without a file to name', async () => {
    const root = repoWithLinkedReferences();

    await generateAdapters({ repoRoot: root, ...OPTIONS });

    expect(brokenLinks(root)).toEqual([]);
  });

  it.each(SURFACES)('carries what is not markdown text into %s byte for byte', async (surface) => {
    const root = repoWithLinkedReferences();

    await generateAdapters({ repoRoot: root, ...OPTIONS });

    const dir = `${surface}/skills/oak-pr-lifecycle`;
    expect(text(root, `${dir}/scripts/render.py`)).toBe(SCRIPT);
    expect(readRepoBytes(root, `${dir}/assets/mark.md`)).toEqual(BINARY);
  });

  it('leaves both surfaces clean under the checker, and a second run changes nothing', async () => {
    const root = repoWithLinkedReferences();
    await generateAdapters({ repoRoot: root, ...OPTIONS });
    const carried = SURFACES.map((surface) =>
      text(root, `${surface}/skills/oak-pr-lifecycle/references/phase-7-merge-ready.md`),
    );

    const outcome = await generateAdapters({ repoRoot: root, ...OPTIONS });
    const check = await checkAdapters({ repoRoot: root, ...OPTIONS });

    expect(outcome.refused).toEqual([]);
    expect(
      SURFACES.map((surface) =>
        text(root, `${surface}/skills/oak-pr-lifecycle/references/phase-7-merge-ready.md`),
      ),
    ).toEqual(carried);
    expect([check.drifted, check.missing, check.orphaned, check.refused]).toEqual([[], [], [], []]);
  });

  it('reports a reference carried as its canonical wrote it as drifted', async () => {
    const root = repoWithLinkedReferences();
    await generateAdapters({ repoRoot: root, ...OPTIONS });
    const asWritten = '.claude/skills/oak-pr-lifecycle/references/phase-7-merge-ready.md';
    writeRepoFile(root, asWritten, MERGE_READY);

    const check = await checkAdapters({ repoRoot: root, ...OPTIONS });

    expect(check.drifted.map((path) => path.slice(root.length + 1).replaceAll('\\', '/'))).toEqual([
      asWritten,
    ]);
  });
});
