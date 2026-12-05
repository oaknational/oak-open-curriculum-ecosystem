# Fan-out design: eleven manifests and twenty cases

The design the fleet rule asks to be reviewed before it is priced for the owner. The plan is
`.agent/plans/delivery/skills-within-the-standard.plan.md`; the trial and the pilot it
rests on are in `README.md` in this folder; each builder's brief is `builder-brief.md`.

## What the fleet does

Builders write files and nothing else: a manifest and one eval case for a skill to be moved,
or one eval case for a small skill. The launching seat reads every manifest, runs every
eval, applies every move and commits.

It runs in two waves. The first is a gate: three builders, one for each kind of leg, taken
through every later step before the second wave is priced from what they measured.

| Wave | Leg | Skills | Builders | Model tier | Tokens |
| --- | --- | --- | --- | --- | --- |
| Gate | Large move | `commit` (62,000 characters) | 1 | session model | 350,000 to 650,000, unmeasured |
| Gate | Mid move | `proportionality` | 1 | middle tier, to compare with the trial's session-model manifest | 100,000 to 175,000 |
| Gate | Small cases | `reason`, `concept-exploration`, `free-play`, `retrospective` | 1, four skills | middle tier | 350,000 at the pilot's rate for each alone |
| Second | Large move | `graduate` (89,000 characters) | 1 | session model | priced from `commit` |
| Second | Mid moves | `under-the-hood`, `plan`, `coordination-fold`, `checkpoint`, `inter-practice-collaboration`, `update-dependencies`, `structured-inquiry`, `semantic-merge` | 8, one skill each | the tier the gate shows is enough | 800,000 to 1,400,000 |
| Second | Small cases | `cricket`, `comms-channels`, `field-notes`, `ticket-management`, `update-bulk-download-schema`, `update-upstream-api-spec`, `complex-merge`, `visual-verification` | 2, four skills each, or 8 alone if a batch cost more | middle tier | 700,000 |

The gate is about 0.8 to 1.2 million tokens. The whole fleet is 3 to 4 million at the rates
measured so far (175,000 for a mid move on the session model; 87,000 for a small case on the
middle tier), in fourteen builders with at most six running at once. No saving from batching
is assumed.

One skill a builder for a move, because the trial measured that shape and a misplaced
requirement is the one failure seen.

## Eval runs, by the launching seat

| Runs | Count | Measured cost | US dollars |
| --- | --- | --- | --- |
| Moved skill: 3 with and 3 without before, 3 with after | 9 mid, 2 large | 2.19 (the trial) | 30 |
| Small skill: 3 with and 3 without | 12 | 0.95 (the pilot) | 12 |
| `user-value`: its first behaviour run | 1 | as a small skill | 1 |

About 45 US dollars, each run under its own cost ceiling. At most three runs at once.

For the four moved skills that have a suite (`structured-inquiry`, `plan`, `checkpoint`,
`under-the-hood`), the case run before and after is the one its builder names: an existing
case that rests on text the manifest moves, or the one the builder adds. The rest of an
existing suite is not run here.

## Order, for each wave

1. The brief, the script and this design are committed before a builder starts, and the
   tree is clean.
2. Builders run. When they finish, `git status --porcelain` is compared with the paths they
   were allowed to write; anything else is a breach and that builder's output is discarded.
3. The seat reads each manifest's preview against three rules: nothing every use needs has
   left the core; no reference is routed "at every use"; each lifted requirement in the
   builder's list is reachable from a routing row that names its moment. The verdict for
   each manifest is a line in `manifest-reviews.md` in this folder.
4. The baseline for a skill runs on its one-file text. An aimed assertion is one the
   without-skill arm passes in none of its three runs; a case with fewer than two gets its
   one revision. Each skill goes on by itself, so one revised case holds no other skill.
5. The move is applied. Links elsewhere in the repository to a heading that moved
   (`SKILL-CANONICAL.md#...`) are found by search and re-pointed in the same commit.
   Adapters are regenerated; the form, link and adapter checks run.
6. The run after the move; small-skill runs.

## Stops

- A move is judged on its aimed assertions and on the trace. It has lost behaviour when an
  aimed assertion that passed in two or three of the three runs before passes in none or one
  after, or when no run after the move reads the reference the assertion rests on. The seat
  reads the answers before acting on either. The routing row is cured once and the case run
  again; still down, the skill leaves the pull request.
- A skill whose every-use text is over the limit is reported with its size and left.
- A case the skill does not win gets one revision, then lands with the finding stated.
- A builder that writes anything but its allowed files has its output discarded.

## Known limits

- Three runs an arm is a coarse measure. A run passes only when every grader passes, so one
  split judge vote fails it: the trial's baseline of 2 of 3 was that, on an answer that did
  what the assertion asked. Results are reported by assertion.
- One case a skill exercises one reference; the trial left two of three unexercised by
  design, and saw one of them opened anyway. It shows the skill changes behaviour and that
  one moved text is still found. It does not show the move lost nothing.

## The design review, 2026-12-05

Three reviewers read the first version of this design (sizing and assumptions, failure
modes, the eval cases). Each said go, with changes; this version carries them.

- The gate wave, the large leg's missing pilot, the middle-tier comparison for a mid move and
  the unbatched price for the small leg came from the first.
- The breach check, the refusal of a paragraph run that crosses a heading, the manifest's
  file name, the list of lifted requirements, the existing suites and the inbound links came
  from the second.
- The stop on aimed assertions and the trace, the definition of an aimed assertion, the
  rules for `expected_output` and for an assertion that audits wording came from the third.
  The `gates` case lost two such assertions and was run again.
