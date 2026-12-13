import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

import manifest from './package.json' with { type: 'json' };

export default createFoundationsWorkspaceConfig({
  dir: import.meta.dirname,
  level: manifest.capabilityFoundations.level,
});
