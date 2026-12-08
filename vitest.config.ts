import { defineConfig } from 'vitest/config';

// Vitest covers only the pure domain engine. UI code is not tested here.
export default defineConfig({
  test: {
    include: ['src/domain/**/*.test.ts'],
    environment: 'node',
  },
});
