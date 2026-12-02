/**
 * Unit tests for the ceiling on the number of active skills.
 *
 * @remarks
 * The ceiling and the cap are passed in, so the tests state the behaviour and
 * never depend on the numbers the estate holds today. A finding is read for
 * the values it carries (the count, the ceiling, the number to write), never
 * for its prose.
 */

import { describe, expect, it } from 'vitest';

import { findSkillCountFinding, SKILL_COUNT_FILE } from './validate-skill-form-count.js';

/** What every count finding is: the count standard, naming the ceiling's file. */
const A_COUNT_FINDING = { standard: 'skill-count', file: SKILL_COUNT_FILE };

describe('findSkillCountFinding', () => {
  describe('while the ceiling is above the cap', () => {
    const limits = { ceiling: 40, cap: 35 };

    it('finds nothing when the count equals the ceiling', () => {
      expect(findSkillCountFinding(40, limits)).toBeUndefined();
    });

    it('refuses a count above the ceiling, naming both numbers', () => {
      const finding = findSkillCountFinding(41, limits);

      expect(finding).toMatchObject(A_COUNT_FINDING);
      expect(finding?.measured).toContain('41');
      expect(finding?.limit).toContain('40');
    });

    it('refuses a count below the ceiling and names the count as the ceiling to write', () => {
      const finding = findSkillCountFinding(38, limits);

      expect(finding).toMatchObject(A_COUNT_FINDING);
      expect(finding?.measured).toContain('38');
      expect(finding?.limit).toContain('38');
    });

    it.each([35, 33])(
      'names the cap, not the count, as the ceiling to write when the count is %i',
      (count) => {
        const finding = findSkillCountFinding(count, limits);

        expect(finding).toMatchObject(A_COUNT_FINDING);
        expect(finding?.limit).toContain('35');
        expect(finding?.limit).not.toContain('33');
      },
    );
  });

  describe('once the ceiling is the cap', () => {
    const limits = { ceiling: 35, cap: 35 };

    it('finds nothing at the cap', () => {
      expect(findSkillCountFinding(35, limits)).toBeUndefined();
    });

    it('finds nothing under the cap, so the ceiling no longer has to move', () => {
      expect(findSkillCountFinding(30, limits)).toBeUndefined();
    });

    it('refuses a count above the cap', () => {
      const finding = findSkillCountFinding(36, limits);

      expect(finding).toMatchObject(A_COUNT_FINDING);
      expect(finding?.measured).toContain('36');
      expect(finding?.limit).toContain('35');
    });
  });

  describe('when the ceiling is written below the cap', () => {
    const limits = { ceiling: 20, cap: 35 };

    it('refuses the ceiling itself and names the cap as the number to write', () => {
      const finding = findSkillCountFinding(30, limits);

      expect(finding).toMatchObject(A_COUNT_FINDING);
      expect(finding?.measured).toContain('20');
      expect(finding?.limit).toContain('35');
      expect(finding?.limit).not.toContain('30');
    });

    it('names the count as the number to write when the count is above the cap', () => {
      const finding = findSkillCountFinding(42, limits);

      expect(finding).toMatchObject(A_COUNT_FINDING);
      expect(finding?.measured).toContain('20');
      expect(finding?.limit).toContain('42');
    });
  });
});
