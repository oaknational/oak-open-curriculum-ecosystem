import { readFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import path from 'node:path';

import type { TSESLint } from '@typescript-eslint/utils';

import { createImportResolverSettings, defineConfigArray } from '../shared.js';
import { foundationsFolder, type FoundationsFolder } from './foundations-folder.js';
import { foundationsRuleBlocks } from './foundations-rules.js';

const PROJECT = './tsconfig.json';

export interface CreateFoundationsWorkspaceConfigOptions {
  /** The workspace's root folder, `import.meta.dirname` of its `eslint.config.ts`. */
  readonly dir: string;
}

/** Reads the list of layers beside the workspace, and says which of its folders this is. */
function folderAt(dir: string): FoundationsFolder {
  const layers = path.join(dir, '..', 'layers.json');
  const answer = foundationsFolder(path.basename(dir), readFileSync(layers, 'utf8'));
  if (!answer.ok) {
    throw new Error(`${dir} is no package of the Capability Foundations. ${answer.reason}`);
  }
  return answer.folder;
}

/**
 * The whole lint configuration of a workspace of the Capability Foundations.
 *
 * @remarks
 * It is `strict` with smaller limits on size and complexity, rules of clarity,
 * and inline configuration turned off. It binds every TypeScript file of the
 * workspace, tests and tool configuration among them, and takes no option that
 * loosens a rule. What an import may name depends on the workspace's layer, so
 * the list of layers is read from the folder above.
 *
 * @param options - Where the workspace is.
 * @returns The flat configuration to export from `eslint.config.ts`.
 * @throws Error when the folder is no layer of the list and neither of the
 * packages beside the layers, or the list cannot be read.
 *
 * @example
 * ```typescript
 * import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';
 *
 * export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
 * ```
 */
export function createFoundationsWorkspaceConfig(
  options: CreateFoundationsWorkspaceConfigOptions,
): TSESLint.FlatConfig.ConfigArray {
  const blocks = foundationsRuleBlocks({ folder: folderAt(options.dir), builtinModules });

  return defineConfigArray(blocks, {
    languageOptions: {
      parserOptions: {
        projectService: false,
        project: PROJECT,
        tsconfigRootDir: options.dir,
      },
    },
    settings: createImportResolverSettings({ project: PROJECT }),
  });
}
