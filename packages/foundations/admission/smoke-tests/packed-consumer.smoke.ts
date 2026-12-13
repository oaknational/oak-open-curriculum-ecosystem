/**
 * Packed-consumer smoke for `@oaknational/foundations-admission`: the
 * package as it would ship, installed into a new consumer and used under
 * plain `node`, by the harness held once in `@oaknational/workspace-config`.
 * The wrong-kind cases run as plain JavaScript, where no type stands in the
 * way, and each must be refused as stated. Run it with `pnpm test:e2e`.
 */
import { join, resolve } from 'node:path';

import { runPackedSmoke } from '@oaknational/workspace-config/packed-smoke';

const refused = (reason: string): { kind: 'refused'; reason: string } => ({
  kind: 'refused',
  reason,
});

runPackedSmoke({
  workspaceDir: resolve(import.meta.dirname, '..'),
  packageName: '@oaknational/foundations-admission',
  dependencies: {},
  behaviourFile: join(import.meta.dirname, 'consumer', 'behaviour.ts'),
  wrongKindCases: [
    { call: 'admitCount', args: ['7'], expected: refused('count-not-whole') },
    { call: 'admitCount', args: [null], expected: refused('count-not-whole') },
    { call: 'admitCount', args: [], expected: refused('count-not-whole') },
    {
      call: 'admitCount',
      args: [{ kind: 'count', value: 7 }],
      expected: refused('count-not-whole'),
    },
    { call: 'admitCount', args: [-1], expected: refused('count-out-of-range') },
    { call: 'admitPosition', args: [1, 4], expected: refused('count-not-admitted') },
    {
      call: 'admitPosition',
      args: [1, { kind: 'count', value: 4 }],
      expected: refused('count-not-admitted'),
    },
    { call: 'admitPosition', args: ['1', null], expected: refused('count-not-admitted') },
    { call: 'isCount', args: [{ kind: 'count', value: 4 }], expected: false },
    { call: 'isPosition', args: [{ kind: 'position', index: 1 }], expected: false },
  ],
});
