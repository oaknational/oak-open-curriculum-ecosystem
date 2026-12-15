---
classification: core
description: A seat on a downstream checkout (fork, mirror, an organisation running the tree as its own) never reads the upstream repository's surfaces without the owner's permission (the one standing grant is a read-only upstream fetch) and never writes to them without the owner's word for that upstream; every repository-scoped call names its repository explicitly, the checkout's own by default; the PR base is the repository's default branch, derived at the moment of use, never a literal.
---

# Downstream Checkout Never Writes Upstream Surfaces

Operationalises the principle that organisational identity is held below
the tree: mechanism names no organisation, and the default branch is
derived, never a literal (ADR-231, organisational identity below the tree).
A checkout with no upstream is bound by the fork clauses the moment a second
remote or a fork of its tree exists; the explicit-repository and
derived-default-branch clauses bind every call now.

A checkout that runs this repository downstream of another (a fork, a
mirror, an organisation running the tree as its own) has exactly one set
of surfaces of its own: its repository, its tracker, its chat, its
code-quality and error-reporting projects — the identity held below the
tree. The upstream's surfaces are someone else's. A seat on a downstream
checkout never reads the upstream repository's surfaces without the
owner's permission and never writes to them without the owner's word for
that upstream. Which repository a
checkout is, and so whose surfaces are its own, is read from its git remote,
never from the directory it sits in.

## Trigger

Any repository-scoped `gh` call, any tracker or chat write, any API
call whose target repository, organisation or project is inferred rather
than named; any read of the upstream repository (its pull requests,
issues, branches, files) or of an upstream organisation's private
repositories. Calls with no repository target (a `users/...` endpoint, a
`gh auth` command) are outside this rule.

## Action

- **Reads of the upstream repository need the owner's permission first,
  each time.** The one standing grant is a read-only `git fetch` of the
  upstream remote for comparison.
- **Writes to the upstream's surfaces are forbidden until the owner lifts
  the ban for that upstream by word**: no pull
  request, comment, review, issue, label, tracker ticket or chat message on
  the upstream's repository, tracker or chat.
- **Every repository-scoped call names its repository explicitly** —
  the checkout's own by default; the upstream's only under an
  owner-permitted read, and named explicitly then too. `gh` takes
  `--repo <owner>/<name>` where the command has the flag (`pr`, `issue`,
  `run`, `release`); `gh api` has no flag, so the full
  `repos/<owner>/<name>/...` endpoint or `GH_REPO` in the environment
  names it; `gh repo view` takes the positional. `gh repo set-default`
  is machine-local and protects one machine only; the explicit target
  travels with the practice.
- **The base branch of a pull request is the repository's default
  branch, derived at the moment of use, never a literal.** Two reads
  agree and either serves; both are verified (2026-09-08):
  `git remote set-head origin --auto` refreshes the cached remote HEAD
  from the remote (a plain `git fetch` does not, so a clone made before a
  default-branch change would otherwise keep the old name), then
  `git symbolic-ref --short refs/remotes/origin/HEAD` prints
  `origin/<branch>`, and the bare name is the part after `origin/` (a
  single-branch clone has no remote-tracking ref for the default branch
  to point at, so it first reads the name from the remote with
  `git ls-remote --symref origin HEAD`, whose `ref:` line names the
  branch, then fetches it with the explicit refspec
  `git fetch origin <name>:refs/remotes/origin/<name>` — the clone's
  configured refspec covers only its original branch, so a bare
  `git fetch origin <name>` writes `FETCH_HEAD` alone and the tracking
  ref never appears — then runs `set-head --auto`); or
  `gh repo view <owner>/<name> --json defaultBranchRef --jq
  .defaultBranchRef.name` with the repository named — never the bare
  `gh repo view`, which infers the repository from the directory and on
  a checkout with an `upstream` remote can answer for the wrong one.

## Failure Mode Prevented

A checkout carrying `origin` (its own repository), `upstream` (the line
it forked from) and a read-only mirror gives every inferring surface
three candidates, and the tools infer the wrong one silently. The cure is
the explicit target on every call, as above, and a base branch derived at
the moment of use.

The boundary runs through authority as well as surfaces. An upstream
product decision — a live set, a listing gate, a closure "not to re-enable
X for now" — is a fact about the upstream, never a constraint on the
downstream line unless the owner adopts it. A decision's existence and its
authority are separate facts. When an upstream decision reaches this line,
record it as a fact about the upstream and transmit no upstream product
gate as a gate here; the only gates on a served-surface change downstream
are the line's own product decision and its licence position.

Where the owner has not opened an upstream organisation's systems, its
PRIVATE repositories are internal systems, not
reads: only the public upstream repository is a permitted read source.
Before any read of another repository under the upstream organisation, run
the visibility check on its own (`gh repo view <owner>/<repo> --json
visibility`) and read the answer before issuing the read — never batch the
check with the read.

## Related Surfaces

- ADR-231 (organisational identity below the tree) — the identity this
  rule protects is configuration below the tree; the mechanism above names
  no organisation.
- [`bot-identity-on-third-party-systems`](bot-identity-on-third-party-systems.md)
  — the identity every write carries on the checkout's own surfaces.
- [`never-commit-to-main`](never-commit-to-main.md) — local commits to
  the default branch are separately prohibited.
