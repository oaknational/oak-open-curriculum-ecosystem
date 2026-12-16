/**
 * The rule blocks of the Capability Foundations for one of their folders, over a
 * list of layers the test holds, and what one of our rules reported, for the
 * tests that lint a text in memory.
 */
import type { TSESLint } from '@typescript-eslint/utils';

import { foundationsFolder, type FoundationsFolder } from '../foundations-folder.js';
import { foundationsRuleBlocks } from '../foundations-rules.js';

const LAYERS = ['parts', 'steps', 'structures', 'top'];

const BUILT_INS = ['fs', 'fs/promises'];

function folderNamed(name: string, layers: readonly string[]): FoundationsFolder {
  const answer = foundationsFolder(name, JSON.stringify(layers));
  if (!answer.ok) {
    throw new Error(answer.reason);
  }
  return answer.folder;
}

export function foundationsBlocks(
  name: string,
  layers: readonly string[] = LAYERS,
): TSESLint.FlatConfig.ConfigArray {
  return foundationsRuleBlocks({ folder: folderNamed(name, layers), builtinModules: BUILT_INS });
}

/** One report of a rule of ours: its line, and the section it links to. */
export interface OurReport {
  readonly line: number;
  readonly section: string | undefined;
}

const LINK = /packages\/foundations\/README\.md#(?<section>[a-z-]+)$/u;

/** What one of our rules reported, among everything a lint reported. */
export function reportsOf(
  rule: string,
  messages: readonly Pick<TSESLint.Linter.LintMessage, 'line' | 'message' | 'ruleId'>[],
): readonly OurReport[] {
  return messages
    .filter((message) => message.ruleId === `@oaknational/${rule}`)
    .map(({ line, message }) => ({ line, section: LINK.exec(message)?.groups?.section }));
}
