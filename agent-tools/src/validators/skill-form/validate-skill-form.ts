#!/usr/bin/env node

/**
 * Skill-form validator.
 *
 * Every skill the estate authors (every `SKILL-CANONICAL.md` under
 * `.agent/skills/`) meets the form standards: the Agent Skills specification's
 * limits on the frontmatter `name`, `description` and `compatibility`
 * (`validate-skill-form-standards.ts`), and an `evals/evals.json` that parses
 * wherever a skill has an `evals` folder (`validate-skill-form-evals.ts`). A
 * skill that breaks one fails the run, and each finding names the file, the
 * standard, what was measured and the limit.
 *
 * The validator reads the estate and judges it. It keeps no baseline and no
 * list of exemptions, reads no argument and writes nothing. It is a validator
 * and not a test because its subject is the estate's authored content, which a
 * test never reads; the judgement itself is the pure function the unit tests
 * prove.
 *
 * It runs in the root `repo-validators:check`, which `pnpm check` runs at the
 * push hook and CI runs in its static checks.
 *
 * Exit 0: every skill meets every standard. Exit 1: at least one finding.
 * Exit 2: the scan could not be made (a read failed, a canonical file is not
 * a regular file, or no skill was found).
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { resolveRepoRoot } from '../../core/repo-root.js';
import { writeErrorLine, writeLine } from '../../core/terminal-output.js';
import { realCarriageReadFs } from '../../skills-adapter-generate/carriage-fs.js';
import { readRegularFileTextNoFollow } from '../../skills-adapter-generate/read-regular-file.js';

import { inspectSkillEstate, type SkillFormFs } from './validate-skill-form-estate.js';
import { formatFinding } from './validate-skill-form-finding.js';

/** The name this validator prints its lines under. */
const TOOL = 'validate-skill-form';

/**
 * The repository this run reads.
 *
 * @remarks
 * The harness's project directory is deliberately not consulted: it names the
 * primary checkout, so a run inside a worktree would judge the wrong tree.
 * The root is the checkout this file is in.
 */
const repoRoot = resolveRepoRoot(import.meta.url, { projectDir: undefined });

/** The estate on disk, read through the adapter generator's own typed readers. */
const estateOnDisk: SkillFormFs = {
  listSubdirectoryNames: (relativeDirectory) =>
    realCarriageReadFs.listSubdirectoryNames(path.join(repoRoot, relativeDirectory)),
  entryKind: (relativePath) => realCarriageReadFs.entryKind(path.join(repoRoot, relativePath)),
  readRegularFileText: (relativePath) =>
    readRegularFileTextNoFollow(path.join(repoRoot, relativePath)),
};

const inspection = await inspectSkillEstate(estateOnDisk);
if (!inspection.ok) {
  writeErrorLine(`✖ ${TOOL}: the scan could not be made:`);
  for (const reason of inspection.error) {
    writeErrorLine(`  ${reason}`);
  }
  process.exit(2);
}

const { skillCount, evalsFolderCount, findings } = inspection.value;
const scanned = `${String(skillCount)} skills, ${String(evalsFolderCount)} with an evals folder`;

if (findings.length === 0) {
  writeLine(`✓ ${TOOL}: every skill meets the form standards (${scanned})`);
  process.exit(0);
}

writeErrorLine(`✖ ${TOOL}: ${String(findings.length)} finding(s) (${scanned}):`);
for (const finding of findings) {
  writeErrorLine(`  ${formatFinding(finding)}`);
}
writeErrorLine('');
writeErrorLine(
  'Each line names the file, the standard, what was measured and the limit. The limits on ' +
    '`name`, `description` and `compatibility` are those of the Agent Skills specification ' +
    '(https://agentskills.io/specification); `evals/evals.json` is the eval home of ' +
    '.agent/directives/validation-strategy.md. Edit the file until it is inside the limit: ' +
    'this validator has no baseline and no exemption.',
);
process.exit(1);
