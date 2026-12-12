# Packed-form red proofs: `@oaknational/event-log-append`

`pnpm test:e2e` claims two things about the packed package installed outside the monorepo:

- `tsc` type-checks a consumer against the installed declarations;
- the behavioural file runs against the installed entry, not the source.

Each claim was proven to bite on 2026-12-11. The built `dist/` was changed, the source was left
alone, and the smoke failed. `pnpm build` then restored `dist/`, and the smoke passed again
with 6 of 6 tests. Temporary and machine paths are shown as `<tmp-consumer>` and `<repo-root>`.

## The declarations: `isLogState` removed from `dist/index.d.ts`

```text
$ pnpm test:e2e   # dist/index.d.ts with the isLogState export removed
$ node smoke-tests/packed-consumer.smoke.ts
packed-consumer: plain node resolved and imported <tmp-consumer>/node_modules/@oaknational/event-log-append/dist/index.js
    at run (file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:81:10)
    at consumePackedForm (file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:111:3)
    at file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:125:19
    `../../../../../../../../../../../../../..<tmp-consumer>/consumer.ts(2,18): error TS2724: '"@oaknational/event-log-append"' has no exported member named 'isLogState'. Did you mean 'LogState'?\n` +
      "../../../../../../../../../../../../../..<tmp-consumer>/consumer.ts(7,14): error TS2322: Type 'unknown' is not assignable to type 'LogState | undefined'.\n",
  stdout: `../../../../../../../../../../../../../..<tmp-consumer>/consumer.ts(2,18): error TS2724: '"@oaknational/event-log-append"' has no exported member named 'isLogState'. Did you mean 'LogState'?\n` +
    "../../../../../../../../../../../../../..<tmp-consumer>/consumer.ts(7,14): error TS2322: Type 'unknown' is not assignable to type 'LogState | undefined'.\n",
[ELIFECYCLE] Command failed with exit code 1.
```

## The installed entry: `dist/index.js` appends with `state.version + 2`

The packed run fails. The same behavioural file passes against the source, so the packed run
resolves `./index.js` to the installed package.

```text
$ pnpm test:e2e   # dist/index.js with state.version + 2
    at consumePackedForm (file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:116:5)
    at file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:125:19
    at run (file://<repo-root>/packages/core/event-log-append/smoke-tests/packed-consumer.smoke.ts:81:10)
 FAIL  src/behaviour.integration.test.ts > a log built by successive decisions > holds its events in the order they were sent, the version rising by one per append
$ node smoke-tests/packed-consumer.smoke.ts
[ELIFECYCLE] Command failed with exit code 1.
packed-consumer: plain node resolved and imported <tmp-consumer>/node_modules/@oaknational/event-log-append/dist/index.js
packed-consumer: tsc type-checked a consumer against the installed declarations

$ pnpm exec vitest run src/behaviour.integration.test.ts   # the same file against the source
      Tests  6 passed (6)
```
