/**
 * Packed-consumer smoke for `@oaknational/foundations-binary-tree-positions`:
 * the package and admission, the level below, packed and installed into a
 * new consumer as one copy each, and used under plain `node`, by the harness
 * held once in `@oaknational/workspace-config`. The wrong-kind cases run as
 * plain JavaScript, where no type stands in the way, and each must be
 * refused as stated. Run it with `pnpm test:e2e`.
 */
import { join, resolve } from 'node:path';

import { runPackedSmoke } from '@oaknational/workspace-config/packed-smoke';

const notAdmitted = { kind: 'refused', reason: 'position-not-admitted' };
const wrongKinds: readonly unknown[] = [
  3,
  '3',
  { kind: 'position', index: 0 },
  { kind: 'position', index: 3 },
  null,
  [3],
];

runPackedSmoke({
  workspaceDir: resolve(import.meta.dirname, '..'),
  packageName: '@oaknational/foundations-binary-tree-positions',
  dependencies: {
    '@oaknational/foundations-admission': resolve(import.meta.dirname, '../../admission'),
  },
  behaviourFile: join(import.meta.dirname, 'consumer', 'behaviour.ts'),
  wrongKindCases: ['leftChild', 'rightChild', 'parent'].flatMap((call) =>
    wrongKinds.map((value) => ({ call, args: [value], expected: notAdmitted })),
  ),
});
