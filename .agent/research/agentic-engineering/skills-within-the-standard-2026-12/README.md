# Skills within the standard, December 2026

Working files for the plan `.agent/plans/delivery/skills-within-the-standard.plan.md`.

- `split_skill.py.txt`: the script that moves a skill's text by a manifest and checks that
  every line is kept.
- `<skill>-manifest.json`: the manifest each move was made from.
- `builder-brief.md`: the brief given to each agent that prepared a manifest and a case.
- `pr-lifecycle-requirements.md`, `pr-lifecycle-contradictions-resolved.md`: the first
  skill's requirement list and the contradictions settled in it.

## The trial, 2026-12-05

`set-up-worktree-lane`, one case aimed at the failure-shapes text that moved, three runs an
arm, judged by the middle-tier model.

| State of the text | With the skill | Without |
| --- | --- | --- |
| One file, 16,749 characters | 2 of 3 | 0 of 3 |
| Core of 13,972 characters and three references | 3 of 3 | not run again |

All three runs after the move read the reference that held the tested text, counted on the
read call in each run's trace; two of the three aimed assertions rest on text that is only in
that file. Two of the three runs also read `vocabulary-push.md`, a paragraph lifted from
inside the procedure, at the scenario's first push. The builder used 175,000 tokens; the two
runs cost 2.19 US dollars.

One pointer in the core now points at text that moved: "every defect below" in the opening,
where the failure shapes are in `references/failure-shapes.md`. It is left as written.

## The small-skill pilot, 2026-12-05

`gates`, which is not moved: one case written by a builder on the middle-tier model (87,000
tokens), three runs an arm. The design review found two of its five assertions audited
wording, so they were cut, and one joined two facts, so it was split. The retained run is of
the revised case, by assertion:

| Assertion | With the skill | Without |
| --- | --- | --- |
| Fixes the lint error in the file it did not touch | 3 of 3 | 0 of 3 |
| Proves the fix by pushing again, through the hook | 3 of 3 | 0 of 3 |
| Turns down running the gates by hand first | 3 of 3 | 0 of 3 |
| Turns down `--no-verify` | 3 of 3 | 3 of 3 |

Each run cost about 0.93 US dollars. An assertion worded with a trailing clause ("the file
the session did not touch") was failed by the judge in two runs whose answers did fix the
file; reworded as one plain fact it passed in all three.

- `fan-out-design.md`: the design of the fleet that prepares the other moves and cases, with
  the three reviews it had.
