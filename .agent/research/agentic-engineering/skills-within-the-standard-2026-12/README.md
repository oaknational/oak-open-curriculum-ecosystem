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

All three runs after the move opened the reference that held the tested text. The builder
used 175,000 tokens; the two runs cost 2.19 US dollars.
