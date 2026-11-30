import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Store + pure logic tests run in plain Node — no Nuxt runtime needed,
// because the store and option helpers import everything explicitly.
export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
