# Commit: the ChatGPT Work cloud fast path

Part of [the `commit` skill](../SKILL.md). Read this when the host classifies as ChatGPT Work cloud, before any package-manager, queue, hook, identity or gate work.

## ChatGPT Work Cloud Fast Path

Before package-manager, queue, hook, identity or gate work, use the tri-state
classification in
[`cloud-environment-routing.md`](../../../../.agent/skills/references/cloud-environment-routing.md).
When it selects ChatGPT Work, use this section instead of Tooling, the
package-manager invocations in Before You Draft (its constraint enumeration
still applies, as text), Commit Queue and Window Protocol, Process execution
and local-gate instructions in the other files. The Safety Rules still bind except for the
exact standing `HUSKY=0` ruling recorded in
[`no-verify-requires-fresh-authorisation`](../../../../.agent/rules/no-verify-requires-fresh-authorisation.md).

1. Check the proposed message by hand against the constraints enumerated in
   Before You Draft in the skill's main file: its step 4 table of the preset's rules (the type
   list, the 100-character header and body-line limits, the subject and footer
   rules and the two `footer-leading-blank` traps) and its step 5
   accidental-major-version indicator for version-bearing changes. Read
   `commitlint.config.*` and `.husky/commit-msg` as text only to confirm which
   preset and which extra hooks are live; `commitlint.config.mjs` shows only an
   `extends` entry and the hook file only names commands that cannot run here,
   so the enumeration is the check, and none of that section's `pnpm`
   invocations runs in this profile. CI does not supply this check.
2. Confirm the current branch is neither the repository default branch nor a
   protected branch. Inspect the exact staged or connector content set, the
   complete outgoing diff and `git diff --cached --check` where a local index
   exists. Inspect that diff for credentials before transfer.
3. Use the configured default identity and credential without minting,
   rewriting or repairing a bot identity. The invariant for every transport:
   when the host carries the `gitleaks` binary (`gitleaks detect` needs no
   package manager), no content leaves the host that the binary has not read,
   and the scan target is exactly what the transport will carry. Local git:
   commit with `HUSKY=0` and do not push yet; between the commit and the push
   scan the outgoing commits — `origin/<branch>..HEAD` when the remote branch
   exists, and on a lane's first push, where it does not, `HEAD --not
   --remotes=origin` (the shape the estate's pre-push scan uses for a new
   remote ref) — then push; a scan of the index before the commit exists reads
   none of the new content. The GitHub connector, used only when shell
   transport lacks a configured credential: the connector writes the content
   straight to GitHub and its commit need not exist at local `HEAD`, so scan
   the worktree content BEFORE the connector write (`gitleaks detect --no-git
   --source <path>`), and where the binary is absent the manual inspection in
   step 2 is the only pre-transfer check and the residual in the directive's
   step 7 stands. Connector-created commits have no local hook process and are
   covered by the same owner ruling. Only when the binary is absent is the CI
   secret scan the first scan, after transfer.
4. Open a draft PR immediately. Keep it draft until GitHub's
   `run-quality-gates` check concludes successfully on the current head. If the
   check is absent, cancelled or cannot run, stop and surface that blocker. A
   failing verdict permits no second push without a named, diff-level cause
   read from the check's own output; without one, stop and surface the blocker
   — a red gate is never probed by pushing again, and the push-cadence rule's
   "genuine conclusion" is a floor on spacing, never a licence to retry.

Never describe the static checks above as local execution or hook-equivalent
proof. `HUSKY=0` is the only authorised hook-skip mechanism in this profile;
`--no-verify` and every other spelling remain prohibited.
