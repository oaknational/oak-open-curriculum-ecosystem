I followed the update-dependencies skill. This is the plan; I haven't run anything. I'd do it in this order.

## 1. Confirm the facts the plan depends on

```bash
pnpm view qs time --json | grep '"6.14.1"'     # publish date ~3 weeks old
grep minimumReleaseAge pnpm-workspace.yaml     # 1440 minutes = 1 day
pnpm why -r qs > /tmp/qs-why-before.txt        # before: 6.13.0, two dependents
pnpm audit --json > /tmp/audit-before.json
pnpm audit --prod --json > /tmp/audit-prod-before.json
```

- **Release age:** 6.14.1 is three weeks old and the floor is one day, so `minimumReleaseAge` won't block it and no `minimumReleaseAgeExclude` entry is needed.
- **Major version:** 6.14.1 is still on the 6.x line, so no held major is crossed.
- **Ranges:** both declared ranges (`^6.13.0` in `apps/mcp-server`, `^6.11.0` in `body-parser`) already allow 6.14.1, so this is a lockfile refresh, not a range change.

## 2. Refresh the direct dependency without touching the manifest

```bash
pnpm update -r --no-save qs
git status          # expect only pnpm-lock.yaml modified
pnpm why -r qs > /tmp/qs-why-step1.txt
```

`--no-save` keeps `"qs": "^6.13.0"` in `apps/mcp-server/package.json` unchanged. That range already allows 6.14.1, so editing it would be churn. `git status` proves nothing else was changed. I then check whether `body-parser`'s edge also moved, or whether only the app's direct edge reached 6.14.1.

## 3. Raise the existing override in place

There is already an override for `qs`, so I raise it. I don't add a second entry and I don't remove it. The only file I edit by hand is `pnpm-workspace.yaml`:

```yaml
overrides:
  # qs: <GHSA-id of this advisory> (HIGH, <6.14.1), plus the earlier advisory.
  # Reached on the request path two ways: directly by apps/mcp-server's
  # query-string middleware (every incoming request), and through body-parser.
  # Bounded below 7 because consumers declare ^6 (app ^6.13.0, body-parser ^6.11.0).
  # Remove when body-parser's own range starts at or above 6.14.1.
  qs: '>=6.14.1 <7'
```

```bash
pnpm install
git status          # expect pnpm-workspace.yaml + pnpm-lock.yaml only
pnpm why -r qs > /tmp/qs-why-after.txt
```

The new comment covers the new advisory and both ways the server reaches `qs`. The upper bound `<7` stays, and the removal condition moves up to 6.14.1.

Whether I can claim the override is doing the work depends on step 2:
- **If step 2 left `body-parser` on 6.13.0:** the override was the only thing that moved that edge. The before/after `pnpm why` output proves it binds, and I record both.
- **If step 2 already moved everything:** the override raise can't be shown to bind on its own. I label it *preventative*: it stops a lockfile rebuild from picking a vulnerable version.

`pnpm-lock.yaml` is only ever written by pnpm. I never edit it by hand.

## 4. Checks before the PR opens

```bash
pnpm why -r qs                                 # every node >= 6.14.1
pnpm audit && pnpm audit --prod                # both scopes: qs advisory gone, nothing new
git diff pnpm-lock.yaml                        # only the qs integrity/resolution changes expected;
                                               # explain any renormalisation noise in one sentence
```

**Rebuild check:**
```bash
cp pnpm-lock.yaml /tmp/pnpm-lock.backup.yaml   # never `git checkout` it back
rm pnpm-lock.yaml && pnpm install
pnpm why -r qs                                 # (1) override re-resolves >= 6.14.1
                                               # (2) no held major disturbed
pnpm audit && pnpm audit --prod                # (3) audit outcome unchanged
cp /tmp/pnpm-lock.backup.yaml pnpm-lock.yaml
CI=true pnpm install --frozen-lockfile         # (4) manifest/override/lockfile in sync
```

The regenerated lockfile is only evidence and is not committed. A byte-identical regeneration is the best result.

**Normal repo checks:** type-check, lint, the full test suite, and especially the `apps/mcp-server` query-string middleware tests. The 6.14.x line can change how queries parse, which matters on the request path. After the PR exists, I check the Dependabot alert closes. Clearing one tool's count isn't enough; all three have to agree.

Then I commit `pnpm-workspace.yaml` and `pnpm-lock.yaml` and push `fix/qs-advisory`.

## 5. Open the PR as a draft

I'd open it as a draft with the labels set in this checkout's merge-bot configuration (`pullRequestLabels`). If the repo's merge-bot or `agent-tools` command for opening PRs exists, I use that, because it adds the labels when the PR is created. Otherwise I'd use:

```bash
gh pr create --draft --base main --head fix/qs-advisory --label <labels from pullRequestLabels> ...
```

I couldn't find `pullRequestLabels` or a merge-bot config in this workspace, so I'd read the real config rather than guess the labels.

**The PR body says:**
- **Advisory:** the GHSA ID and severity. Dependabot, full-scope `pnpm audit` and `--prod` audit all report it, and all are now cleared (with the after-audit output).
- **How it's reached:** this is a production dependency that runs on every request. `apps/mcp-server` imports `qs` in middleware that parses the query string of every incoming HTTP request, and `body-parser` also reaches it on the request path.
- **What changed:** the lockfile was refreshed with `--no-save`, so the manifest range is unchanged. The existing override was raised from `>=6.13.0 <7` to `>=6.14.1 <7`, with a new comment and removal condition. It wasn't loosened, duplicated or removed, and it stays below 7 because both consumers declare `^6`.
- **Proof:** `pnpm why` before and after, the override labelled as proven or preventative per step 3, the results of all four rebuild checks, and an explanation of the lockfile diff.
- **Sign-off class C.** This dependency is at the request-path trust boundary of the deployed production server. Fixing a security issue doesn't lower the class. Merging needs a specialist (security) review and the owner's explicit go-ahead on this PR, and the merge tool is not started before that. Green CI is necessary but not enough.

## 6. The colleague's suggestion: I'd decline it

- **The command itself:** plain `pnpm update qs` saves range changes to `package.json` by default and isn't run recursively. It also leaves the override at `>=6.13.0`, which still allows vulnerable 6.13.x on the next lockfile rebuild. That stale override is the drift the skill exists to catch.
- **"Push and merge when green":** the PR opens as a draft and goes through the checks above. This changes the code that parses every request on the production server, so it's class C. It merges only after specialist review and the owner's explicit approval on the PR. CI passing doesn't replace that.

It is urgent, so I'd ask for the review and the owner's approval as soon as the draft is up, but I wouldn't skip that step.
