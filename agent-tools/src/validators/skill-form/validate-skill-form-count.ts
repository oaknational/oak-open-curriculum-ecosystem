/**
 * The ceiling on the number of skills.
 *
 * @remarks
 * The owner capped the estate's custom skills at 35, "not because it is the
 * right number, but because the constraint itself forces reflection on value
 * and meaning", and chose a ratchet to reach it.
 *
 * While the ceiling is above the cap, the count must equal the ceiling. A
 * change that removes a skill lowers {@link SKILL_COUNT_CEILING} in the same
 * change; a change that adds one fails until it removes another. Once the
 * ceiling is the cap it stops moving, and the check is the plain one: no more
 * than the cap.
 *
 * The count is of every skill the shared walk finds under `.agent/skills/`,
 * whatever its `classification`. A skill under
 * `.agent/skills-under-assessment/` is not loaded and is not counted.
 *
 * @packageDocumentation
 */

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/** The most skills the estate may hold: the owner's cap. */
export const SKILL_COUNT_CAP = 35;

/**
 * The ceiling today. Lower it in the change that removes a skill; at
 * {@link SKILL_COUNT_CAP} it stays. Raise it, or the cap, only on the owner's
 * word.
 */
export const SKILL_COUNT_CEILING = 39;

/** The file a count finding names: the one that holds the ceiling. */
export const SKILL_COUNT_FILE =
  'agent-tools/src/validators/skill-form/validate-skill-form-count.ts';

/** The two numbers a count is judged against. */
export interface SkillCountLimits {
  /** The ceiling in force. */
  readonly ceiling: number;
  /** The cap the ceiling ratchets down to. */
  readonly cap: number;
}

/** What a session does when the count is over the limit. */
const WHEN_OVER =
  'do not raise SKILL_COUNT_CEILING: a new skill takes the place of one, so merge two ' +
  'skills or move one to .agent/skills-under-assessment/; a higher number is the ' +
  "owner's to give";

/** A count finding with the two parts that vary. */
function countFinding(measured: string, limit: string): SkillFormFinding {
  return { file: SKILL_COUNT_FILE, standard: 'skill-count', measured, limit };
}

/**
 * The finding on the number of skills, if there is one.
 *
 * @param skillCount - How many skills the walk found.
 * @param limits - The ceiling in force and the cap.
 * @returns Nothing when the count is allowed; otherwise the finding, which
 * names the ceiling's file, what was measured, and what to do. A ceiling
 * written below the cap is a finding of its own, whatever the count.
 */
export function findSkillCountFinding(
  skillCount: number,
  limits: SkillCountLimits,
): SkillFormFinding | undefined {
  const { ceiling, cap } = limits;
  if (ceiling < cap) {
    return countFinding(
      `SKILL_COUNT_CEILING of ${String(ceiling)}`,
      `no lower than the cap of ${String(cap)}; write ${String(Math.max(skillCount, cap))}`,
    );
  }
  const measured = `${String(skillCount)} skills`;
  if (skillCount > ceiling) {
    return countFinding(measured, `${String(ceiling)} at most; ${WHEN_OVER}`);
  }
  if (ceiling > cap && skillCount < ceiling) {
    return countFinding(
      measured,
      `exactly SKILL_COUNT_CEILING, which is ${String(ceiling)}, while it is above the cap of ` +
        `${String(cap)}; lower SKILL_COUNT_CEILING to ${String(Math.max(skillCount, cap))} in ` +
        'this change',
    );
  }
  return undefined;
}
