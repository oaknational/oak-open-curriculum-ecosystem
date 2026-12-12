# Seeded faults: `@oaknational/event-log-append`

Stryker's mutators change operators and literals. These faults instead change the logic, in the
domain's own terms. They are hand-picked, claim-directed mutants: the mode named in
[development-practice.md §Mutation testing — method and tooling](../../../../docs/governance/development-practice.md#mutation-testing--method-and-tooling).
Each one asks whether a wrong rule passes the tests.

There are nine faults, in six areas:

| Area              | Faults                                                                       |
| ----------------- | ---------------------------------------------------------------------------- |
| Precedence        | 1, stale before duplicate                                                    |
| Idempotency       | 2, no duplicate check                                                        |
| The window        | 3, keeps one id too many                                                     |
| The version check | 4, removed; 6, refuses only a version behind                                 |
| Exhaustion        | 5, the check removed                                                         |
| The domain        | 7, fractions admitted; 8, repeated ids admitted; 9, ids may outnumber events |

Each fault was applied alone. The suite was run with `pnpm exec vitest run src`, and the source
was written back and confirmed with `cmp` before the next fault. Every fault fails at least one
named test. [`seeded-faults.log.txt`](seeded-faults.log.txt) has each fault's failing tests and
counts.

The script and the loop are banked here, not thrown away. The evidence they produce is only as
good as the exact replacements, and a reader checking the log needs those replacements.

The seeding script (`seed.py <package-root> <fault>`) asserts that each target occurs exactly
once:

```python
import sys
# Seeds one named fault into the package source; asserts its target occurs exactly once.
root, name = sys.argv[1], sys.argv[2]
faults = {
 "1-stale-before-duplicate": ("decide.ts",
  "  if (state.recentCommandIds.includes(command.commandId)) {\n    return { kind: 'duplicate', state, effects: [] };\n  }\n  if (command.expectedVersion !== state.version) {\n    return { kind: 'stale', state, effects: [] };\n  }\n",
  "  if (command.expectedVersion !== state.version) {\n    return { kind: 'stale', state, effects: [] };\n  }\n  if (state.recentCommandIds.includes(command.commandId)) {\n    return { kind: 'duplicate', state, effects: [] };\n  }\n"),
 "2-no-idempotency-check": ("decide.ts",
  "  if (state.recentCommandIds.includes(command.commandId)) {\n    return { kind: 'duplicate', state, effects: [] };\n  }\n", ""),
 "3-window-keeps-one-too-many": ("decide.ts", ".slice(-state.window)", ".slice(-state.window - 1)"),
 "4-version-check-removed": ("decide.ts", "  if (command.expectedVersion !== state.version) {\n    return { kind: 'stale', state, effects: [] };\n  }\n", ""),
 "5-exhaustion-check-removed": ("decide.ts", "  if (state.version === Number.MAX_SAFE_INTEGER) {\n    return { kind: 'exhausted', state, effects: [] };\n  }\n", ""),
 "6-version-check-only-behind": ("decide.ts", "command.expectedVersion !== state.version", "command.expectedVersion < state.version"),
 "7-validation-accepts-fractions": ("domain.ts", "return Number.isSafeInteger(value) && Number(value) >= 0;", "return Number.isFinite(value) && Number(value) >= 0 && Number(value) <= Number.MAX_SAFE_INTEGER;"),
 "8-admission-accepts-repeated-ids": ("domain.ts", " && new Set(ids).size === ids.length", ""),
 "9-admission-ignores-version-bound": ("domain.ts", "Math.min(window, version)", "window"),
}
file, before, after = faults[name]
path = f"{root}/src/{file}"
text = open(path).read()
assert text.count(before) == 1, name
open(path, "w").write(text.replace(before, after))
```

The loop (`seed-all.sh <package-root> <seed.py>`):

```sh
#!/bin/zsh
# For each fault: copy the source aside, seed, run the suite, write the source back, confirm with cmp.
set -u
pkg=$1; seed=$2
for f in 1-stale-before-duplicate 2-no-idempotency-check 3-window-keeps-one-too-many 4-version-check-removed 5-exhaustion-check-removed 6-version-check-only-behind 7-validation-accepts-fractions 8-admission-accepts-repeated-ids 9-admission-ignores-version-bound; do
  cp $pkg/src/decide.ts $pkg/src/domain.ts $TMPDIR/
  python3 $seed $pkg $f || { echo "seed $f failed"; exit 1; }
  echo "### seeded fault $f"
  (cd $pkg && pnpm exec vitest run src 2>&1) | grep -E '^ *(FAIL|Tests )' | sed -E 's/^ +//; s/ [0-9]+ms$//' | sort -u
  cp $TMPDIR/decide.ts $TMPDIR/domain.ts $pkg/src/
  cmp $pkg/src/decide.ts $TMPDIR/decide.ts && cmp $pkg/src/domain.ts $TMPDIR/domain.ts || { echo "restore failed"; exit 1; }
done
```
