import type { TSESLint } from '@typescript-eslint/utils';

import { foundationsInterfaceNamesRule } from './rules/foundations-interface-names.js';
import { foundationsNoAccessorRule } from './rules/foundations-no-accessor.js';
import { foundationsNoAsyncRule } from './rules/foundations-no-async.js';
import { foundationsStrictSubsetRule } from './rules/foundations-strict-subset.js';
import { noAgentSubstrateAccessRule } from './rules/no-agent-substrate-access.js';
import { noConditionalTestsRule } from './rules/no-conditional-tests.js';
import { noDynamicImportRule } from './rules/no-dynamic-import.js';
import { noEslintDisableRule } from './rules/no-eslint-disable.js';
import { noExportTrivialTypeAliasesRule } from './rules/no-export-trivial-type-aliases.js';
import { noPostHogVendorImportsRule } from './rules/no-posthog-vendor-imports.js';
import { noRealIoInTestsRule } from './rules/no-real-io-in-tests.js';
import { noShellFormProcessLaunchRule } from './rules/no-shell-form-process-launch.js';
import { noVercelFunctionsImportsRule } from './rules/no-vercel-functions-imports.js';
import { noThrowStatementRule } from './rules/no-throw-statement.js';
import { requireObservabilityEmissionRule } from './rules/require-observability-emission.js';

export const oakRuleModules = {
  'foundations-interface-names': foundationsInterfaceNamesRule,
  'foundations-no-accessor': foundationsNoAccessorRule,
  'foundations-no-async': foundationsNoAsyncRule,
  'foundations-strict-subset': foundationsStrictSubsetRule,
  'no-agent-substrate-access': noAgentSubstrateAccessRule,
  'no-conditional-tests': noConditionalTestsRule,
  'no-dynamic-import': noDynamicImportRule,
  'no-eslint-disable': noEslintDisableRule,
  'no-export-trivial-type-aliases': noExportTrivialTypeAliasesRule,
  'no-posthog-vendor-imports': noPostHogVendorImportsRule,
  'no-real-io-in-tests': noRealIoInTestsRule,
  'no-shell-form-process-launch': noShellFormProcessLaunchRule,
  'no-vercel-functions-imports': noVercelFunctionsImportsRule,
  'no-throw-statement': noThrowStatementRule,
  'require-observability-emission': requireObservabilityEmissionRule,
} satisfies NonNullable<TSESLint.FlatConfig.Plugin['rules']>;

export const oakPlugin = {
  rules: oakRuleModules,
} satisfies TSESLint.FlatConfig.Plugin;
