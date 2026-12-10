import type { Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonTextResult } from '../core/json.js';
import { parseWithSchema } from '../core/schema-parse.js';

/**
 * The declared eval fixtures of a canonical skill, parsed strictly at the
 * read boundary.
 *
 * @remarks
 * A skill declares its evaluation in two files under its `evals/` directory:
 * `evals.json` (the cases: a prompt, the expected outcome, the assertions a
 * judge checks and, for a case that exercises a handoff, the skills it
 * expects to reach) and `trigger-validation.json` (queries that should, or
 * should not, make the skill fire). These schemas are that contract; the
 * types flow from them. A fixture that does not conform is refused with the
 * boundary named, never projected into a suite that would run on a guess
 * (`strict-validation-at-boundary`).
 *
 * @packageDocumentation
 */

const nonEmptyString = z.string().min(1);

/**
 * A workspace file's path: POSIX-separated segments of letters, digits, `.`,
 * `_` and `-`, relative to the workspace root. A segment that is all dots is
 * refused, so no path is absolute, climbs out of the workspace or names a
 * directory.
 */
const WORKSPACE_PATH = /^(?!\.+(?:\/|$))[\w.-]+(?:\/(?!\.+(?:\/|$))[\w.-]+)*$/u;

/**
 * Path segments no workspace file may have, compared without case. Each
 * configures the agent's session (settings, hooks, skills, memory, servers)
 * or its repository state; a workspace file is material for the agent to read.
 */
const RESERVED_SEGMENTS = new Set(['.claude', '.git', '.mcp.json', 'claude.md', 'claude.local.md']);

const workspaceFileSchema = z
  .object({
    path: z
      .string()
      .regex(WORKSPACE_PATH, 'workspace path must be relative, with no dot segment')
      .refine(
        (path) => !path.split('/').some((segment) => RESERVED_SEGMENTS.has(segment.toLowerCase())),
        'workspace path must not name session configuration (.claude, .git, .mcp.json, CLAUDE.md, CLAUDE.local.md)',
      ),
    content: z.string(),
  })
  .strict();

/**
 * The pairs of a case's workspace paths that cannot both be written: the same
 * path, two that differ only by case, or one that is a directory of the other.
 */
function workspaceCollisions(paths: readonly string[]): readonly (readonly [string, string])[] {
  return paths.flatMap((later, index) =>
    paths.slice(0, index).flatMap((earlier): (readonly [string, string])[] => {
      const [a, b] = [earlier.toLowerCase(), later.toLowerCase()];
      return a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`) ? [[earlier, later]] : [];
    }),
  );
}

const evalCaseSchema = z
  .object({
    id: z.number().int().positive(),
    prompt: nonEmptyString,
    expected_output: nonEmptyString,
    assertions: z.array(nonEmptyString).min(1),
    /**
     * The canonical names of the skills this case expects the agent to
     * invoke, when the case exercises a handoff beyond the skill under
     * evaluation; each must be that skill or one carried beside it.
     */
    skills_expected: z.array(nonEmptyString).min(1).optional(),
    /**
     * The files the agent finds in its working directory when the case
     * starts, for a case whose method reads a repository. Without it the
     * workspace is empty.
     */
    workspace: z.array(workspaceFileSchema).min(1).optional(),
  })
  .strict();

/** One declared eval case. */
export type EvalCase = z.infer<typeof evalCaseSchema>;

const fixtureSchema = z
  .object({
    skill_name: nonEmptyString,
    evals: z.array(evalCaseSchema).min(1),
  })
  .strict()
  .superRefine((fixture, context) => {
    const seen = new Set<number>();
    for (const evalCase of fixture.evals) {
      if (seen.has(evalCase.id)) {
        context.addIssue({ code: 'custom', message: `duplicate case id ${evalCase.id}` });
      }
      seen.add(evalCase.id);
      const paths = (evalCase.workspace ?? []).map((workspaceFile) => workspaceFile.path);
      for (const [earlier, later] of workspaceCollisions(paths)) {
        context.addIssue({
          code: 'custom',
          message: `case ${evalCase.id} declares workspace files '${earlier}' and '${later}', which cannot both exist`,
        });
      }
    }
  });

/** A skill's `evals/evals.json`, validated. */
export type SkillEvalsFixture = z.infer<typeof fixtureSchema>;

const triggerExampleSchema = z
  .object({
    query: nonEmptyString,
    should_trigger: z.boolean(),
  })
  .strict();

/** One declared trigger example. */
export type TriggerExample = z.infer<typeof triggerExampleSchema>;

const triggerValidationSchema = z.array(triggerExampleSchema);

/** Parse the text of a skill's `evals/evals.json`. */
export function parseSkillEvalsFixture(text: string): Result<SkillEvalsFixture, Error> {
  const json = parseJsonTextResult(text, 'evals.json');
  if (!json.ok) {
    return json;
  }
  return parseWithSchema({ label: 'evals.json', schema: fixtureSchema, value: json.value });
}

/** Parse the text of a skill's `evals/trigger-validation.json`. */
export function parseTriggerValidation(text: string): Result<readonly TriggerExample[], Error> {
  const json = parseJsonTextResult(text, 'trigger-validation.json');
  if (!json.ok) {
    return json;
  }
  return parseWithSchema({
    label: 'trigger-validation.json',
    schema: triggerValidationSchema,
    value: json.value,
  });
}
