# Update Dependencies: a `package.json` project outside this estate

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this when the project to update is outside this estate, before running any package-manager command in it.

## External `package.json` projects

For a project outside this estate (any `package.json`, any manager), the
bundled script detects the package manager (`packageManager` field, then
lockfile, then the CLI on `PATH`), reports outdated dependencies, and applies
manager-appropriate semver-safe upgrades:

```bash
python3 .agent/skills/update-dependencies/scripts/check-package-deps.py <project-path>
```

`--json` gives structured output; `--apply` applies semver-safe upgrades
(`npm update`, `pnpm up`, `yarn upgrade`); `--apply --major` only when
major-version drift is intentionally accepted. Re-run after applying, then run
the target's quality gates. [`manager-commands.md`](manager-commands.md) holds the
manager-specific commands and caveats. Inside this estate `pnpm` is mandatory
and the mechanism-decision tree in the skill body governs; the script never replaces it
here.
