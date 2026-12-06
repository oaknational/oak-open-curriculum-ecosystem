# Commit: how the commit command is launched

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this when `git commit` output is cut off mid-hook, when `commit-queue -- commit` fails, when the message goes on stdin, or when a chain script opens a push window.

## Stream truncation at the depcruise → turbo handover — workaround

**Scope**: a harness shell tool that streams `git commit` output live, since 2026-07-03. The
`commit-queue -- commit` workflow's spawned git-commit case in Claude Code
(observed 2026-06-17) was FIXED at `b2ae96898` per F-112: the mechanism was
a Node child-stdio socketpair on the spawned git's stderr poisoning the hook
chain (hook shell SIGPIPE at the handover; `set -e` silent exit 1); the
workflow's child runner (now `runFileBackedChild`) gives children
file-backed stdio and replays the conserved output on completion,
reporting exit code and signal distinctly. The workflow is the proper path and works from Claude Code.
A plain `git commit` typed at a direct terminal is unaffected. The same
class hit `merge-bot push` on 2026-08-07 (its git child was still on pipe
stdio) and was cured the same way: the runner now lives at its shared home
`agent-tools/src/core/file-backed-child.ts` and the push executor runs
through it — the F-112 register entry carries the push-path instance.

**Observation (active 2026-04-23, Cursor)**: when `git commit` is invoked from
the Cursor Shell tool with stdout/stderr streaming live, the pre-commit
hook's output is consistently cut off at the `depcruise → turbo`
handover, the tool reports `Exit 1`, and no commit lands. Running the
exact same hook directly via `bash .husky/pre-commit` exits 0 with full
output, and running the same `git commit` invocation with stdout/stderr
redirected to a file completes cleanly with the commit landing.

**Observation (2026-06-17, reproduced and FIXED 2026-07-03, Claude Code
commit-queue)**: the same truncation hit the
`pnpm agent-tools:commit-queue -- commit` workflow — its internally-spawned
`git commit` died at the `depcruise → turbo` handover with
`git commit exited with code 1`, output truncated mid-hook, no commit landing,
including with the parent's output redirected to a file. Instrumented runs
(F-112 plan, 2026-07-03) pinned the mechanism named in the Scope note above;
the fix landed at `b2ae96898` and the workflow now lands commits from Claude
Code with hook output conserved. If this section's symptom ever recurs on the
workflow path, that is a regression of F-112 — stop and surface it; the
no-fallback posture below still applies.

**No fallback (owner directive 2026-07-03; `principles.md` §Strict and
Complete — "No shims, no hacks, no workarounds — do it properly or do not")**:
when `commit-queue -- commit` fails here, that is an ERROR to stop on and
surface to the owner — do NOT land the commit by an equivalent-effect route
(direct `git commit`, manual index surgery). Transition the intent to
`abandoned` with stage-named notes, close the commit-window claim with the
failure reason, and surface the defect. The defect is tracked as
[F-112](../../../../memory/operational/frictions-register.md) — the cure is fixing
the workflow's spawned-process stdio handling, not routing around it. (A prior
revision of this section documented a direct-commit fallback; that guidance is
withdrawn — it was the equivalent-effect workaround the no-fallback principle
forbids.)

**Workaround**: redirect stdout/stderr to a temporary file and inspect
the tail after the command completes:

```bash
START=$(date +%s)
git commit -F - >tmp/commit.log 2>&1 <<'EOF'
type(scope): short subject starting lowercase

Body paragraph.

Co-Authored-By: <name> <email>
EOF
RC=$?
END=$(date +%s)
ELAPSED=$((END-START))
cat tmp/commit.log
SHA=$(git log -1 --format=%h)
```

**Falsifiability**: keep the file-output workaround only while the
streamed `git commit` path is genuinely unreliable in the harness's
shell tool. If streamed commits start landing cleanly again, retire
the file-output variant and return to the plain HEREDOC.

**Anti-workaround**: do NOT pre-prime the turbo cache by running
`bash .husky/pre-commit` separately before `git commit`. It does not
prevent the truncation (the truncation is a stream-handover artefact,
not a hook-timing one), and it wastes ~30s per commit.

Use a HEREDOC to preserve multi-line formatting:

```bash
git commit -F - <<'EOF'
type(scope): short subject starting lowercase

Body paragraph explaining motivation and context.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
```

(`git commit -F -` reads the message from stdin; equivalent to the older
`git commit -m "$(cat <<EOF)"` HEREDOC pattern, with one fewer subshell
layer.)

A chain that opens a push window closes it on every exit path, the refused-commit
path included: a chain that exited on a hook refusal left a hold line standing
(2026-10-02). Copy a chain script to a per-run path before launching it and edit
only the source: Bash reads a running script by offset, so an edit in place kills
the running instance.
