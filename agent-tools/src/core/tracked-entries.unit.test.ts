/**
 * Proves `parseTrackedEntries` over literal git outputs. The run of git itself
 * goes through the shared runner, which the tests of `repository-paths.ts` cover.
 */
import { describe, expect, it } from 'vitest';

import { parseTrackedEntries } from './tracked-entries.js';

const OBJECT = '789819226000000000000000000000000000000a';

/** What a run of git that listed these records gave back. */
function listing(...records: readonly string[]) {
  return { status: 0, stdout: records.map((record) => `${record}\u0000`).join(''), stderr: '' };
}

describe('parseTrackedEntries', () => {
  it('reads each path with the mode git lists for it', () => {
    expect(
      parseTrackedEntries(
        listing(
          `100644 ${OBJECT} 0\tREADME.md`,
          `100755 ${OBJECT} 0\ta-script.sh`,
          `120000 ${OBJECT} 0\ta-link`,
          `160000 ${OBJECT} 0\ta-submodule`,
        ),
      ),
    ).toStrictEqual({
      ok: true,
      value: [
        { path: 'README.md', mode: '100644' },
        { path: 'a-script.sh', mode: '100755' },
        { path: 'a-link', mode: '120000' },
        { path: 'a-submodule', mode: '160000' },
      ],
    });
  });

  it.each(['docs/a b.md', 'docs/odd\nname.md', 'docs/a\ttab.md'])(
    'keeps the path %j whole',
    (path) => {
      expect(parseTrackedEntries(listing(`100644 ${OBJECT} 0\t${path}`))).toStrictEqual({
        ok: true,
        value: [{ path, mode: '100644' }],
      });
    },
  );

  it('reads a path at several stages of a merge as one entry, of the first mode listed', () => {
    expect(
      parseTrackedEntries(
        listing(
          `100644 ${OBJECT} 1\ta.md`,
          `120000 ${OBJECT} 2\ta.md`,
          `100755 ${OBJECT} 3\ta.md`,
          `100644 ${OBJECT} 0\tb.md`,
        ),
      ),
    ).toStrictEqual({
      ok: true,
      value: [
        { path: 'a.md', mode: '100644' },
        { path: 'b.md', mode: '100644' },
      ],
    });
  });

  it.each([
    'README.md',
    `100644 ${OBJECT} 0 README.md`,
    `100644 ${OBJECT}\tREADME.md`,
    `100644 ${OBJECT} 0\t`,
  ])('refuses the record %j, naming it', (record) => {
    const entries = parseTrackedEntries(listing(`100644 ${OBJECT} 0\ta.md`, record));
    expect(entries).toStrictEqual({
      ok: false,
      error: {
        kind: 'git-failed',
        status: 0,
        stderr: `git listed ${JSON.stringify(record)}, which is not a mode, an object, a stage and a path`,
      },
    });
  });

  it("refuses a listing git failed, carrying git's own standard error", () => {
    const stderr = 'fatal: not a git repository: .git\n';
    expect(parseTrackedEntries({ status: 128, stdout: '', stderr })).toStrictEqual({
      ok: false,
      error: { kind: 'git-failed', status: 128, stderr },
    });
  });

  it('refuses a successful listing that names no file', () => {
    expect(parseTrackedEntries(listing())).toStrictEqual({
      ok: false,
      error: { kind: 'empty-listing' },
    });
  });
});
