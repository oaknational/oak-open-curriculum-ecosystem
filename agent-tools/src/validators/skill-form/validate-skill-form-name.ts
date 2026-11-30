/**
 * The standards on a skill's frontmatter `name`: its characters, its length
 * as a platform loads it, and its agreement with its directory. All three are
 * the Agent Skills specification's (https://agentskills.io/specification).
 *
 * @remarks
 * What a platform loads is the generated adapter, not the canonical file. The
 * adapter's `name` is the estate's skill prefix followed by the name of the
 * skill's directory (`buildAdapterFrontmatter` in
 * `skills-adapter-generate/adapter-render.ts`). The length standard therefore
 * judges the prefix followed by the frontmatter `name`. That is the adapter's
 * name wherever the frontmatter `name` equals the directory name, which is the
 * third standard here; where it does not, that standard reports it.
 *
 * Nothing in this module reads a file.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { SkillFormFinding } from './validate-skill-form-finding.js';
import { countCharacters } from './validate-skill-form-text-fields.js';

/**
 * The longest the adapter's name may be, in characters.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its frontmatter table gives `name` the constraints "Max 64
 * characters. Lowercase letters, numbers, and hyphens only. Must not start or
 * end with a hyphen." and its `name` field section says "Must be 1-64
 * characters".
 */
const MAX_ADAPTER_NAME_CHARACTERS = 64;

/**
 * The form of a skill's `name`: runs of lowercase letters and digits joined by
 * single hyphens, so no hyphen leads, trails or doubles.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its `name` field section says "May only contain unicode
 * lowercase alphanumeric characters (`a-z`, `0-9`) and hyphens (`-`)", "Must
 * not start or end with a hyphen (`-`)" and "Must not contain consecutive
 * hyphens (`--`)".
 *
 * This form is narrower than the specification's reference validator
 * (`skills-ref`, in https://github.com/agentskills/agentskills). That
 * validator strips surrounding white space, normalises to NFKC and then admits
 * any Unicode letter or digit in a name that is its own lowercase form. This
 * form admits only the two ranges the sentence spells out, `a-z` and `0-9`,
 * and judges the name as the reader returned it. So a name that validator
 * accepts is refused here when it holds a letter outside `a-z` (`café`) or
 * ends in a line break (a block scalar).
 */
const NAME_FORM = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/**
 * The findings on a `name` the reader accepted.
 *
 * @remarks
 * The directory rule is the specification's "Must match the parent directory
 * name" (https://agentskills.io/specification, `name` field section, read on
 * 2026-11-30). A name is printed quoted and escaped, so white space and a line
 * break in it are visible in the finding.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param name - The name as the reader returned it.
 * @param skillPrefix - The estate's skill prefix, which the adapter's name
 * begins with.
 * @returns The findings, in the order form, adapter name length, directory.
 */
export function findNameFindings(
  file: string,
  name: string,
  skillPrefix: string,
): SkillFormFinding[] {
  const findings: SkillFormFinding[] = [];
  if (!NAME_FORM.test(name)) {
    findings.push({
      file,
      standard: 'name-format',
      measured: JSON.stringify(name),
      limit:
        'lowercase letters a-z and digits 0-9 joined by single hyphens, with no leading, ' +
        'trailing or doubled hyphen',
    });
  }
  const adapterName = `${skillPrefix}${name}`;
  const adapterNameLength = countCharacters(adapterName);
  if (adapterNameLength > MAX_ADAPTER_NAME_CHARACTERS) {
    findings.push({
      file,
      standard: 'adapter-name-length',
      measured: `${String(adapterNameLength)} characters in the adapter name ${JSON.stringify(adapterName)}`,
      limit:
        `${String(MAX_ADAPTER_NAME_CHARACTERS)} characters for the estate prefix ` +
        `${JSON.stringify(skillPrefix)} and the name together`,
    });
  }
  const directoryName = posix.basename(posix.dirname(file));
  if (name !== directoryName) {
    findings.push({
      file,
      standard: 'name-matches-directory',
      measured: `name ${JSON.stringify(name)}`,
      limit: `the directory name ${JSON.stringify(directoryName)}`,
    });
  }
  return findings;
}
