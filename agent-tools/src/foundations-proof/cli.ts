#!/usr/bin/env node
/**
 * Two proofs that a test task cannot hold, for a built element that does the
 * arithmetic of a binary tree kept in a row: its speed beside the same
 * expressions written by hand, and its answers over every index there is. Run
 * on demand from the repository root. It reports, and no gate runs it.
 *
 * The element is given by the path of its built file, so this tool imports no
 * part of the foundations. It copies and runs that file, so it takes none from
 * outside their folder.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { assertPathWithinBase } from '@oaknational/safe-path';
import { typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

import { writeErrorLine, writeLine } from '../core/terminal-output.js';
import { ARMS, judge, orderOfRound } from './judgement.js';
import type { Arm, Judgement } from './judgement.js';
import { SUBJECTS, timingProgram, WHOLE_DOMAIN_PROGRAM } from './programs.js';
import type { Subject } from './programs.js';

const USAGE =
  'Usage: foundations-proof timing|whole-domain --element <built file> [--processes 30]';

/** The one folder an element is taken from, whose files this tool copies and runs. */
const FOUNDATIONS_FOLDER = 'packages/foundations';

/** Each way Node is run: with recompilation held to the main thread, and as it comes. */
const NODE_MODES = [
  { name: 'one thread compiles', flags: ['--no-concurrent-recompilation'] },
  { name: 'node as it comes', flags: [] },
] as const;

const TimingFigure = z.object({ nanosecondsPerCall: z.number().positive() });
const DomainFigure = z.object({ checked: z.number(), wrong: z.number() });

/** Write a program beside its own copy of the element, and answer its path. */
function place(element: string, folder: string, program: string): string {
  mkdirSync(folder, { recursive: true });
  copyFileSync(element, path.join(folder, 'element.js'));
  const file = path.join(folder, 'program.js');
  writeFileSync(path.join(folder, 'package.json'), '{"type":"module"}');
  writeFileSync(file, program);
  return file;
}

/** Run a program in a process of its own, with no environment, and read what it prints. */
function figureOf(file: string, flags: readonly string[]): unknown {
  const child = spawnSync(process.execPath, [...flags, file], { encoding: 'utf8', env: {} });
  if (child.status !== 0) {
    throw new Error(`${file} ended with ${String(child.status)}: ${child.stderr}`);
  }
  return JSON.parse(child.stdout);
}

function runBatch(folder: string, flags: readonly string[], processes: number): Judgement {
  const times: Record<Arm, number[]> = {
    element: [],
    'element-copy': [],
    'by-hand': [],
    'by-hand-copy': [],
    planted: [],
  };
  for (let round = 0; round < processes; round += 1) {
    for (const arm of orderOfRound(round)) {
      const figure = TimingFigure.parse(figureOf(path.join(folder, arm, 'program.js'), flags));
      times[arm].push(figure.nanosecondsPerCall);
    }
  }
  writeLine(JSON.stringify({ times }));
  return judge(times);
}

function placeArms(element: string, folder: string, subject: Subject): void {
  for (const arm of ARMS) {
    place(element, path.join(folder, arm), timingProgram(subject, arm));
  }
}

function runTiming(element: string, root: string, processes: number): void {
  for (const mode of NODE_MODES) {
    for (const subject of typeSafeKeys(SUBJECTS)) {
      const folder = path.join(root, mode.name.replaceAll(' ', '-'), subject);
      placeArms(element, folder, subject);
      const judgement = runBatch(folder, mode.flags, processes);
      writeLine(JSON.stringify({ subject, mode: mode.name, processes, ...judgement }));
    }
  }
}

function runWholeDomain(element: string, root: string): void {
  const figure = DomainFigure.parse(figureOf(place(element, root, WHOLE_DOMAIN_PROGRAM), []));
  writeLine(JSON.stringify(figure));
  if (figure.wrong > 0) {
    process.exitCode = 1;
  }
}

function main(): void {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { element: { type: 'string' }, processes: { type: 'string', default: '30' } },
  });
  const [command] = positionals;
  if (values.element === undefined || (command !== 'timing' && command !== 'whole-domain')) {
    writeErrorLine(USAGE);
    process.exitCode = 2;
    return;
  }
  const repositoryRoot = process.cwd();
  const element = assertPathWithinBase(
    path.resolve(repositoryRoot, values.element),
    path.join(repositoryRoot, FOUNDATIONS_FOLDER),
  );
  const processes = z.coerce.number().int().positive().parse(values.processes);
  const root = mkdtempSync(path.join(tmpdir(), 'foundations-proof-'));
  writeLine(JSON.stringify({ node: process.version, platform: process.platform, root }));
  if (command === 'timing') {
    runTiming(element, root, processes);
  } else {
    runWholeDomain(element, root);
  }
}

main();
