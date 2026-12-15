import { definePolicy } from '@santi020k/pawl'
import standard from '@santi020k/pawl-policy'

export default definePolicy({
  extends: standard,
  engine: 'biome',
  formatter: 'biome',
  maxWarnings: 0,
  testRunners: {
    node: ['scripts/*.test.mjs', 'apps/web/scripts/**/*.test.mjs', 'apps/web/scripts/**/*.node-test.mjs'],
    vitest: ['apps/web/src/**/*.test.ts'],
    playwright: ['apps/web/tests/**/*.spec.ts']
  },
  biomeOptions: {
    'vitest/consistent-test-it': { function: 'test', withinDescribe: 'test' },
    '@typescript-eslint/consistent-type-imports': { style: 'auto' }
  },
  // We maintain the changelog and skill guides by hand. The OG generator owns its manifest.
  ignore: ['!CHANGELOG.md', '!.agents', 'apps/web/public/og/manifest.json']
})
