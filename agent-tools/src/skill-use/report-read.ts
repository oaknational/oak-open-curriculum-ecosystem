/**
 * `skill-use report`: read the use logs of one checkout and count them.
 *
 * @remarks
 * Reads every current skill's log, and every log whose folder holds no skill
 * now, through the read seam; the counting is `report.ts`. Nothing is
 * written, and git is asked nothing.
 *
 * @packageDocumentation
 */

import type { SkillUseFileSystem } from './file-system.js';
import { codexSessionKeyOf } from './codex-line.js';
import { SESSION_LENGTH } from './log-line.js';
import type { PrintedScope, ReportView } from './report-format.js';
import { buildUseReport } from './report.js';
import { findStrayLogs, readSkillEstate, logPathOfUse } from './skill-estate.js';

/** What a report is asked for. */
export interface ReportRequest {
  /** Absolute path of the repository's primary checkout. */
  readonly repoRoot: string;
  readonly session: string | undefined;
  readonly since: string | undefined;
  readonly skill: string | undefined;
}

/** A report, or why there is none, with the exit code the reason maps to: 2 for the caller's input, 1 for the estate. */
export type ReportOutcome =
  | { readonly ok: true; readonly view: ReportView }
  | { readonly ok: false; readonly exitCode: 1 | 2; readonly error: string };

/**
 * Read the logs and build the report.
 *
 * @param request - The checkout and the scope asked for.
 * @param fs - The read seam.
 * @returns The report with its scope, or why there is none. A failed read rejects.
 */
export async function readUseReport(
  request: ReportRequest,
  fs: SkillUseFileSystem,
): Promise<ReportOutcome> {
  const estate = await readSkillEstate(request.repoRoot, fs);
  if (!estate.ok) {
    return { ok: false, exitCode: 1, error: estate.error };
  }
  const skills = estate.value.skills.filter(
    (skill) => request.skill === undefined || skill.id === request.skill,
  );
  if (skills.length === 0) {
    const names = estate.value.skills.map((skill) => skill.id).join(', ');
    return {
      ok: false,
      exitCode: 2,
      error: `no skill named ${request.skill ?? ''}; the skills now are: ${names}`,
    };
  }
  const logs: { skill: string; text: string | undefined }[] = [];
  for (const skill of skills) {
    logs.push({ skill: skill.id, text: await readLog(request.repoRoot, skill.relativeDir, fs) });
  }
  const retiredLogs = await findStrayLogs(request.repoRoot, estate.value.skills, fs);
  const scope = scopeOf(request);
  const report = buildUseReport({
    logs,
    currentSkills: estate.value.skills.map((skill) => skill.id),
    retiredLogs,
    scope,
  });
  return {
    ok: true,
    view: {
      scope,
      skills: skills.length,
      // A report kept to one skill lists no log with no skill.
      report: request.skill === undefined ? report : { ...report, logsWithNoSkill: [] },
    },
  };
}

function readLog(
  repoRoot: string,
  relativeDir: string,
  fs: SkillUseFileSystem,
): Promise<string | undefined> {
  return fs.readText(`${repoRoot}/${logPathOfUse(relativeDir)}`);
}

/** The scope as printed and as applied: a session is named by the characters a log keeps of it. */
function scopeOf(request: ReportRequest): PrintedScope {
  const codexKey = codexSessionKeyOf(request.session ?? '');
  return {
    ...(request.session === undefined ? {} : { session: request.session.slice(0, SESSION_LENGTH) }),
    ...(codexKey === undefined ? {} : { codexSession: codexKey }),
    ...(request.since === undefined ? {} : { since: request.since }),
    ...(request.skill === undefined ? {} : { skill: request.skill }),
  };
}
