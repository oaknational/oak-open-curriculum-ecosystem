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

After that comparison the routing table in the core was changed so that a row also names a
neighbouring file holding requirements for the same moment. Two runs of one case each measure
that change:

| Folder | Case | With the skill | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-35-46Z` | 1 | 2 of 3 | 0 of 3 |
| `results/2026-12-04T19-41-15Z` | 6 | 1 of 3 | 0 of 3 |

In case 6 the branch deletion assertion passes in all three runs; the remaining failures are
the assertion that the owner is told of the merge.
