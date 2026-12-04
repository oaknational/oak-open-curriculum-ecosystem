# pr-lifecycle evals

Six behaviour cases in `evals.json`, each run with and without the skill, three runs an arm,
judged one assertion at a time.

## Retained results

The folder names are start times, and the two runs below were started in the opposite order
to the texts they measure.

| Folder | Text measured | With the skill, cases 1 to 6 | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-00-28Z` | The skill as one file of 2,267 lines, before its phases moved to `references/` | 3, 3, 1, 2, 2, 2 of 3 | 0, 0, 1, 0, 0, 0 of 3 |
| `results/2026-12-04T18-28-59Z` | The skill after the move, with no wording changed | 0, 2, 1, 3, 2, 0 of 3 | 0, 0, 0, 0, 0, 0 of 3 |

The first row's run manifest names a temporary directory as its canonical directory. That
directory held the one-file text and was removed after the run.
