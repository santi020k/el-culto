import { execFileSync } from 'node:child_process'

import { repositoryPlan } from './ci-scope.mjs'

const { mode, steps } = repositoryPlan()

console.log(`CI scope: ${mode}; commands: ${steps.map(args => args.join(' ')).join('; ')}`)

for (const args of steps) execFileSync('pnpm', args, { stdio: 'inherit' })
