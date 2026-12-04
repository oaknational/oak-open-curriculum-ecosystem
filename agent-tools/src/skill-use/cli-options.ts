/**
 * Pure CLI option parser for the `skill-use` topic.
 *
 * @remarks
 * The topic has two commands, `harvest` and `report`, each with its own
 * options and its own help. The first argument names the command; the scan of
 * what follows is delegated to the shared {@link scanArgs}. Returns a
 * discriminated union (never throws, never exits, no IO).
 *
 * @packageDocumentation
 */

import {
  scanArgs,
  standardFlags,
  type FlagHandler,
  type ValueHandler,
} from '../core/cli-arg-parser.js';

import { HARVEST_HELP_TEXT, REPORT_HELP_TEXT, SKILL_USE_HELP_TEXT } from './cli-help.js';

/** Parsed `skill-use harvest` options. */
export interface HarvestOptions {
  readonly dryRun: boolean;
  readonly json: boolean;
  readonly repoRoot: string | undefined;
  readonly projectsDir: string | undefined;
  readonly codexDir: string | undefined;
}

/** Parsed `skill-use report` options. */
export interface ReportOptions {
  readonly json: boolean;
  readonly repoRoot: string | undefined;
  readonly session: string | undefined;
  readonly since: string | undefined;
  readonly skill: string | undefined;
}

/** What the arguments ask for. */
type SkillUseCommand =
  | { readonly kind: 'help'; readonly text: string }
  | { readonly kind: 'harvest'; readonly options: HarvestOptions }
  | { readonly kind: 'report'; readonly options: ReportOptions };

/** Result of parsing `skill-use` argv. */
export type ParseResult =
  | { readonly ok: true; readonly command: SkillUseCommand }
  | { readonly ok: false; readonly error: string };

interface MutableHarvest {
  dryRun: boolean;
  json: boolean;
  help: boolean;
  repoRoot: string | undefined;
  projectsDir: string | undefined;
  codexDir: string | undefined;
}

interface MutableReport {
  json: boolean;
  help: boolean;
  repoRoot: string | undefined;
  session: string | undefined;
  since: string | undefined;
  skill: string | undefined;
}

const HARVEST_FLAGS: Record<string, FlagHandler<MutableHarvest>> = {
  ...standardFlags<MutableHarvest>(),
  '--dry-run': (state) => {
    state.dryRun = true;
  },
};

const HARVEST_VALUES = {
  '--repo-root': (state, value) => {
    state.repoRoot = value;
  },
  '--projects-dir': (state, value) => {
    state.projectsDir = value;
  },
  '--codex-dir': (state, value) => {
    state.codexDir = value;
  },
} satisfies Record<string, ValueHandler<MutableHarvest>>;

const REPORT_VALUES = {
  '--repo-root': (state, value) => {
    state.repoRoot = value;
  },
  '--session': (state, value) => {
    state.session = value;
  },
  '--since': (state, value) => {
    state.since = value;
  },
  '--skill': (state, value) => {
    state.skill = value;
  },
} satisfies Record<string, ValueHandler<MutableReport>>;

/**
 * Parse `skill-use` argv into a command or an error.
 *
 * @param argv - Topic argv (after the `skill-use` topic token).
 * @returns A discriminated union: the command, or an error with usage text.
 */
export function parseArgs(argv: readonly string[]): ParseResult {
  const [command, ...rest] = argv;
  if (command === undefined) {
    return { ok: false, error: `a command is required\n\n${SKILL_USE_HELP_TEXT}` };
  }
  if (command === '--help' || command === '-h') {
    return { ok: true, command: { kind: 'help', text: SKILL_USE_HELP_TEXT } };
  }
  if (command === 'harvest') {
    return parseHarvest(rest);
  }
  if (command === 'report') {
    return parseReport(rest);
  }
  return { ok: false, error: `unknown command: ${command}\n\n${SKILL_USE_HELP_TEXT}` };
}

function parseHarvest(argv: readonly string[]): ParseResult {
  const state: MutableHarvest = {
    dryRun: false,
    json: false,
    help: false,
    repoRoot: undefined,
    projectsDir: undefined,
    codexDir: undefined,
  };
  const scan = scanArgs(argv, state, {
    flags: HARVEST_FLAGS,
    valueOptions: HARVEST_VALUES,
    helpText: HARVEST_HELP_TEXT,
  });
  if (!scan.ok) {
    return { ok: false, error: scan.error };
  }
  if (state.help) {
    return { ok: true, command: { kind: 'help', text: HARVEST_HELP_TEXT } };
  }
  const { dryRun, json, repoRoot, projectsDir, codexDir } = state;
  return {
    ok: true,
    command: { kind: 'harvest', options: { dryRun, json, repoRoot, projectsDir, codexDir } },
  };
}

function parseReport(argv: readonly string[]): ParseResult {
  const state: MutableReport = {
    json: false,
    help: false,
    repoRoot: undefined,
    session: undefined,
    since: undefined,
    skill: undefined,
  };
  const scan = scanArgs(argv, state, {
    flags: standardFlags<MutableReport>(),
    valueOptions: REPORT_VALUES,
    helpText: REPORT_HELP_TEXT,
  });
  if (!scan.ok) {
    return { ok: false, error: scan.error };
  }
  if (state.help) {
    return { ok: true, command: { kind: 'help', text: REPORT_HELP_TEXT } };
  }
  if (state.since !== undefined && !isDay(state.since)) {
    return {
      ok: false,
      error: `--since expects a day as YYYY-MM-DD (got ${state.since})\n\n${REPORT_HELP_TEXT}`,
    };
  }
  if (state.session?.trim().length === 0) {
    return {
      ok: false,
      error: `--session expects a session id, and was given an empty value\n\n${REPORT_HELP_TEXT}`,
    };
  }
  const { json, repoRoot, session, since, skill } = state;
  return {
    ok: true,
    command: { kind: 'report', options: { json, repoRoot, session, since, skill } },
  };
}

const DAY_SHAPE = /^\d{4}-\d{2}-\d{2}$/u;

/** Whether a text names a day of the calendar: the shape alone would admit a thirteenth month. */
function isDay(text: string): boolean {
  if (!DAY_SHAPE.test(text)) {
    return false;
  }
  const time = Date.parse(`${text}T00:00:00.000Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}
