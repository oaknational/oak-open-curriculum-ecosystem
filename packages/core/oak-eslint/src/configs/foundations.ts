import type { TSESLint } from '@typescript-eslint/utils';

import { createImportResolverSettings, defineConfigArray } from '../shared.js';
import { foundationsRuleBlocks } from './foundations-rules.js';

const PROJECT = './tsconfig.json';

export interface CreateFoundationsWorkspaceConfigOptions {
  /** The workspace's root folder, `import.meta.dirname` of its `eslint.config.ts`. */
  readonly dir: string;
}

/**
 * The whole lint configuration of a workspace of the Capability Foundations.
 *
 * @remarks
 * It is `strict` with smaller limits on size and complexity, rules of clarity,
 * and inline configuration turned off. It binds every TypeScript file of the
 * workspace, tests and tool configuration among them, and takes no option that
 * loosens a rule.
 *
 * @param options - Where the workspace is.
 * @returns The flat configuration to export from `eslint.config.ts`.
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
  return defineConfigArray(foundationsRuleBlocks(), {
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
