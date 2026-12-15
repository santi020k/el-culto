import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const gitEnvironment = (environment = process.env) =>
  Object.fromEntries(Object.entries(environment).filter(([key]) => !key.startsWith('GIT_')))

export const classifyPaths = paths => ({
  mode:
    paths.length > 0 && paths.every(path => path === 'README.md' || /^docs\/[a-z-]+\.md$/u.test(path)) ? 'docs' : 'full'
})

// Any change to the full gate needs a fresh review of the documentation subset.
const reviewedGate =
  'pnpm run test:ci && pnpm run audit && pnpm run spellcheck && pnpm run knip && pnpm run doctor && pnpm run lint:config && pnpm run lint && turbo run check build test && pnpm --filter @the-cult/web run check:privacy'

export const executionPlan = (scope, scripts) => {
  if (scope.mode !== 'docs' || scripts.verify !== reviewedGate) return { mode: 'full', steps: [['run', 'verify']] }

  return {
    mode: 'docs',
    steps: [
      ['run', 'test:ci'],
      ['run', 'audit'],
      ['run', 'spellcheck'],
      ['run', 'knip'],
      ['run', 'lint:config'],
      ['run', 'lint'],
      ['--filter', '@the-cult/web', 'run', 'check:privacy', '--source-only']
    ]
  }
}

const fullEvent = env =>
  Boolean(env.GITHUB_EVENT_NAME && env.GITHUB_EVENT_NAME !== 'pull_request') ||
  /^(release\/|changeset-release\/)/u.test(env.GITHUB_HEAD_REF ?? '')

const readPaths = ({ cwd, base, head, env }) => {
  const git = args =>
    execFileSync('git', args, {
      cwd,
      env: gitEnvironment(env),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

  const revision = ref => git(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`]).trim()
  const commands = [['diff', '--no-renames', '--name-only', '-z', `${revision(base)}...${revision(head)}`]]

  if (head === 'HEAD')
    commands.push(
      ['diff', '--no-renames', '--name-only', '-z', '--cached'],
      ['diff', '--no-renames', '--name-only', '-z'],
      ['ls-files', '--others', '--exclude-standard', '-z']
    )

  return [...new Set(commands.flatMap(args => git(args).split('\0').filter(Boolean)))]
}

export const planScope = ({ cwd = process.cwd(), base, head = 'HEAD', full = false, env = process.env } = {}) => {
  if (full || !base || fullEvent(env)) return classifyPaths([])

  try {
    return classifyPaths(readPaths({ cwd, base, head, env }))
  } catch {
    return classifyPaths([])
  }
}

export const repositoryPlan = () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'))
  const scope = planScope({
    base: process.env.CI_BASE_SHA,
    head: process.env.CI_HEAD_SHA || 'HEAD',
    full: process.argv.includes('--full')
  })
  return executionPlan(scope, scripts)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { mode } = repositoryPlan()
  process.stdout.write(`${JSON.stringify({ mode })}\n`)

  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `mode=${mode}\n`)
}
