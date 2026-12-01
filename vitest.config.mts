import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@workspace/shared-utils': fileURLToPath(new URL('./libs/shared/utils/src/index.ts', import.meta.url)),
    },
  },
  test: { include: ['libs/**/*.spec.ts'] },
});
