import { mergeConfig } from 'vitest/config';
import { baseE2EConfig } from '@oaknational/workspace-config/vitest-e2e';

/**
 * The packed-package E2E test: it packs the built workspace and runs child
 * processes in a consumer outside the monorepo, so it runs one file at a
 * time with room for the pack and install.
 */
export default mergeConfig(baseE2EConfig, {
  test: {
    maxWorkers: 1,
  },
});
