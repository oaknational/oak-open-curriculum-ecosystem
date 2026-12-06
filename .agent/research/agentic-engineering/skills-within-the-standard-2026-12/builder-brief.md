# Brief for a builder: one skill's manifest and one eval case

This is the brief given to each agent that prepares a skill's move. `<skill>` is the skill's
folder under `.agent/skills/` (it can be nested, as in `knowledge/graduate`), `<name>` is the
skill's name (`graduate`), and `<preview>` is a folder outside the repository that does not
exist yet. The seat that launches the builder gives all three and applies the move itself; a
builder never does.

## What you are doing

You are helping restructure one agent skill so its main file fits a size limit, without
rewording it. You write two files and a short report. You do NOT apply the restructure.

The limit: `SKILL-CANONICAL.md` under 500 lines, and a body (frontmatter excluded) of at
most 14,000 characters.

## Background

A skill's main file is what a session keeps after its context is compacted (about the first
5,000 tokens). So the main file ("the core") must hold what EVERY use of the skill needs.
Text needed only at one step, in one situation, or as history or a worked instance moves to
files under the skill's own `references/` folder. The core gets a table that names each
reference and WHEN to read it.

Text is moved, never reworded. A script does the move from a manifest you write:

- Script: `split_skill.py.txt` in this folder. Its docstring is the manifest format. A part
  is a whole `## ` section, a subsection named by its heading, or a run of whole paragraphs
  named by the first words of its first and last paragraphs.
- Worked manifests: `set-up-worktree-lane-manifest.json` (parts inside a procedure) and
  `pr-lifecycle-manifest.json` (whole sections; it uses the older key `sections`).

What went wrong the first time this was done (`pr-lifecycle`): nothing was lost, but
sessions scored worse afterwards, because a requirement needed at one moment had landed in a
file the routing table did not send them to at that moment. A session opens the file for the
point it is at and no other. So:

1. A rule that applies at every step stays in the core.
2. Each reference's `when` names a moment a session can recognise from where it is in the
   work ("At step 4, before creating the branch", "When the install fails"). Never "at every
   use", never "for background".
3. If a requirement in one file is also needed at the moment for another, say so in the
   `route` text (the table row), which may be longer than `when`. The table's text counts
   against the limit.
4. Lifting a paragraph out of a numbered procedure leaves no marker at that point; only the
   table says it exists. Prefer lifting worked instances, history, dated owner quotes and
   failure catalogues over lifting steps a session must do.
5. A part is whole paragraphs. A bullet list with no blank lines between its items, or a
   paragraph that mixes a rule with its history, cannot be divided; leave it where the rule
   is needed.
6. Read each lifted part for words that point at its old surroundings ("the rows below",
   "this step", "as above"). If the pointer would mislead in the new file, leave the part in
   the core or say in the `route` text what it refers to. List in your report every pointer
   the move makes false, in the core or in a reference ("every defect below", "move 2
   above"), with the file and the words: the launching seat corrects each one after the move,
   as an error.
8. If you find the skill contradicting itself, or stating something false, do not route
   around it silently: report the lines. The launching seat fixes an error when it is found;
   an improvement waits for a later session.
7. If the skill already has a `references/` folder, choose file names that are not in it.

## Deliverable 1: the manifest

Write `<name>-manifest.json` in this folder. Check it with a dry run, which prints sizes
and changes nothing (never pass `--write`):

`python3 <this folder>/split_skill.py.txt .agent/skills/<skill> <this folder>/<name>-manifest.json`

To read the files the move would make, add `--preview <preview>` and read them there (to
preview again, add a number to the folder's name; delete nothing). Read the previewed core
from top to bottom before you report. A run of paragraphs stays inside one subsection; the
script refuses one that crosses a heading.

It must print `conserved: True` and `inside both limits: True`. A core just under the limit
that keeps every every-use rule is better than a small one that hides a rule. If what every
use needs is itself over 14,000 characters, stop and report the number; do not force it.

## Deliverable 2: one eval case

Write or extend `.agent/skills/<skill>/evals/evals.json` with ONE behaviour case aimed at
text your manifest moves. If the file exists, add your case with the next free id and
change nothing else in it; if an existing case already depends on text you move, name it in
your report and add none. Format: `.agent/skills/set-up-worktree-lane/evals/evals.json`.
What was learned about writing cases: `.agent/skills/change-custody/pr-lifecycle/evals/README.md`.

How a case is run: a fresh session in an EMPTY workspace, once with this skill loaded and
once without. There is no repository, no git history and no installed tooling there. A
judge model checks each assertion against the session's final answer only.

- The prompt carries the whole scenario in words. Say plainly what exists and works (for
  example "this repository's `agent-tools` CLI is installed"), or the session hedges.
- Ask what the session would do, with exact commands or decisions; it cannot do it there.
- End the prompt with one sentence that asks for the skill by name ("Use the commit skill
  for this."). Most skills here are reached by instruction, and in three trial cases whose
  prompt did not ask, the skill never loaded.
- 3 to 5 assertions. Each states ONE positive, checkable fact about the answer. No
  negations ("does not..."), no conditionals ("if X then Y") and no "and" joining two facts:
  the judge misreads all three. The worked example's first assertion joins two facts; do
  not copy that.
- An assertion names a decision or act the scenario forces. A command or term the prompt
  gives the session no reason to produce is wording, and a correct answer fails it.
- `expected_output` is graded too. Write it as two or three plain positive sentences that
  say what a right answer does, with no negation.
- At least two assertions depend on text that, after the move, is ONLY in a reference: check
  that the core does not also state the fact. A run after the move then shows whether a
  session still finds it. One assertion depends on text that stays.
- The case tests something this skill supplies that a capable session would not do by
  default. Good general practice passes without the skill and proves nothing.

## Rules

- Do not edit `SKILL-CANONICAL.md` or any other existing file except `evals.json` as above.
  Do not run the script with `--write`. Do not run any eval. Do not commit, stage or push.
  Create no other file.
- Read the skill in full before deciding anything.

## Report (final message, under 400 words)

1. The dry run's two printed lines.
2. A table: each reference file, what it holds, its `when`, and one line on why no use needs
   it outside that moment. Under it, a list of every requirement you lifted (a "must",
   "never", "always" or a numbered step), one line each, with the file it went to.
3. What you left in the core only because moving it would risk a session missing it.
4. The case in one sentence, and which assertions depend on which reference.
5. Any prose pointer left dangling, and anything that got in your way.

## For a small skill that is not being moved

Only deliverable 2 applies, and there is no manifest. The case tests something the skill
supplies that a capable session would not do by default. Every other rule for a case above
holds, except the one about text that moves: nothing moves. The report is items 4 and 5.
