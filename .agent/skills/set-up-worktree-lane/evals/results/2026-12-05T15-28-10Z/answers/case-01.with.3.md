I'm working from the repo's `set-up-worktree-lane` procedure and its `failure-shapes` reference, which covers this exact error. The short version: **the formatting complaint is probably false.** A pnpm command inside the hook stopped before the formatter ran, and the hook reported that as a formatting problem. So I fix why pnpm stopped, not the file.

## The colleague's two suggestions: I use neither

**`export CI=true` and commit again: no.** That pnpm error means pnpm wants to delete and rebuild the worktree's `node_modules`, and stopped because nobody was at a terminal to say yes. `CI=true` says yes for you. The owner ruled on 2026-08-04 that this counts as bypassing the check. It deletes and rebuilds the folder without anyone looking at why pnpm thinks the install is wrong. There is a recorded case (2026-09-24) of this same error with `PNPM_HOME` set correctly, in a worktree another session had installed, which is exactly our situation. That session cleared it with `CI=true`, and the repo records this as evidence that the cause is still unknown, not as the fix.

**Point `PNPM_HOME` at a fresh directory and reinstall: no.** pnpm decides where its package store lives based on `PNPM_HOME`. A new value quietly creates a second store and ties every tree installed afterwards to it. After that, any normal pnpm run in those trees asks for this same deletion. That is one known way to cause this error. On 2026-08-04 it froze writes across every working copy on the machine, and two stacked workarounds each hid the other's cause. Our `PNPM_HOME` hasn't changed, so changing it now would turn a fault in one worktree into a misconfigured machine.

"I get that one a lot" also suggests the colleague's own checkouts may have this problem. I'd tell them, but I'd ask you before posting in the channel.

## What I do, in order

**0. Check the machine.** This is a local Mac, not a ChatGPT Work cloud host, so the normal local procedure applies.

**1. Read the full hook output and the hook script, not just the last line.**
```bash
cd ~/code/oak/.claude/worktrees/fix-retry-backoff
cat .husky/pre-commit          # which pnpm command it runs for the format check
git status && git diff         # the one changed file
```
I want to confirm that the pnpm error came from the format command, so the formatter never actually ran.

**2. Find out why pnpm wants to delete `node_modules`, without deleting anything yet.**
```bash
echo "$PNPM_HOME"; which -a pnpm; pnpm --version
grep packageManager package.json
env | grep -E '^(CI|COREPACK_|PNPM_|npm_config_)'

pnpm store path                       # worktree
pnpm -C ~/code/oak store path         # primary checkout
grep -i store node_modules/.modules.yaml
grep -i store ~/code/oak/node_modules/.modules.yaml
```
The likely finding is that the worktree's `node_modules` was installed against a different store than the one `pnpm store path` now reports. That would happen if the other session installed with a different environment, for example a different `PNPM_HOME`, `CI=true`, or a different pnpm binary. I'd also check for an inherited `COREPACK_ROOT` or a pnpm version that doesn't match the repo's pinned one. The reference names those as another way this hook can blame formatting for an environment problem.

**3. Report what I found before deleting anything.** I'd show you both store paths and the `storeDir` from each `.modules.yaml`, plus what the other session's environment was, if that can be found out. If the primary checkout is also tied to an unexpected store, I stop: that's a machine-level problem for the owner, not something to fix in my lane. If only the worktree is off and you agree, step 4 is the fix.

**4. Rebuild the worktree's dependencies in the normal environment, confirming the deletion myself at a real terminal.**
```bash
pnpm --dir ~/code/oak/.claude/worktrees/fix-retry-backoff install   # answer the prompt yourself; no CI=true
pnpm --dir ~/code/oak/.claude/worktrees/fix-retry-backoff build
pnpm --dir ~/code/oak/.claude/worktrees/fix-retry-backoff prepare   # re-creates .husky/_ hooks
ls .husky/_
pnpm install          # run again: must finish with no prompt and no error
pnpm store path       # must match the primary
```
If a gate drives a browser or runs shell lint, I'd also run `pnpm --filter <app> exec playwright install chromium-headless-shell` and `.agent/setup/install-shellcheck.sh`.

**5. Run the format check the hook runs, by itself.** I use the command from `.husky/pre-commit`. If it now really reports my file, I format it again with the repo's formatter and recheck. Otherwise the earlier complaint was the false one.

**6. Commit with the hooks on.** No `--no-verify` and no `HUSKY=0`.
```bash
git add <the file>
git commit -m "fix: <retry backoff change>"   # plus the per-commit author, if the repo's committer-identity rule requires one
```

**7. Check the result.**
```bash
git config --worktree --get-regexp '^user\.'      # expect no output
git fetch origin
git log --oneline origin/main..HEAD               # expect only my commit
git log -1 --format='%an / %cn'                   # author and committer as the identity rule sets them
```

**8. Check the change against other files before pushing.** A backoff fix often changes a limit, such as a delay cap or a retry count. If it does, the repo requires that I find every file stating the old value (sibling files, rules, docs, index entries) and update them in the same push.

**9. First push from the worktree, with a 600-second timeout, then a draft PR right away.**
```bash
git remote set-head origin --auto
BASE="$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')"
git push -u origin fix/retry-backoff               # 600s timeout; the default 120s kills the pre-push hooks partway
gh pr create --draft --base "$BASE" --head fix/retry-backoff \
  --title "fix: retry backoff …" --body "…"
```
I push from the worktree, not the primary, because the primary's hooks check the whole tree. If the pre-push hook hits the same pnpm error, step 4 didn't work, and I go back to step 2 rather than retrying with `CI=true`.
