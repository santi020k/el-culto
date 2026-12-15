import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { classifyPaths, executionPlan, gitEnvironment, planScope } from './ci-scope.mjs'

const { scripts } = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'))

test('only proven isolated paths select fewer checks', () => {
  assert.equal(classifyPaths(['docs/maintenance.md']).mode, 'docs')

  for (const paths of [
    [],
    ['pnpm-lock.yaml'],
    ['unknown.ts'],
    ...['apps/web/src/page.astro', 'packages/brand-kit/README.md', 'docs/assets/logo.svg'].map(path => [path])
  ])
    assert.equal(classifyPaths(paths).mode, 'full')
})

test('documentation checks include audit, spelling, Markdown and source privacy', () => {
  const { mode, steps } = executionPlan(classifyPaths(['README.md']), scripts)
  assert.equal(mode, 'docs')
  assert.deepEqual(
    steps.filter(([command]) => command === 'run').map(([, task]) => task),
    ['test:ci', 'audit', 'spellcheck', 'knip', 'lint:config', 'lint']
  )
  assert.deepEqual(steps.at(-1), ['--filter', '@the-cult/web', 'run', 'check:privacy', '--source-only'])
})

test('release, push, manual and missing history always select full validation', () => {
  for (const env of [
    { GITHUB_HEAD_REF: 'release/v0.4.0' },
    { GITHUB_EVENT_NAME: 'push' },
    { GITHUB_EVENT_NAME: 'workflow_dispatch' }
  ]) {
    assert.equal(planScope({ base: 'HEAD', env }).mode, 'full')
  }

  assert.equal(planScope().mode, 'full')

  assert.equal(planScope({ base: '--output=/tmp/untrusted' }).mode, 'full')

  assert.deepEqual(gitEnvironment({ PATH: '/bin', GIT_DIR: '/tmp/foreign', GIT_INDEX_FILE: '/tmp/foreign-index' }), {
    PATH: '/bin'
  })
})

test('real Git comparison includes rename sources, local files and merge-base history', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'cult-ci-test-'))
  const env = { ...gitEnvironment(process.env), GITHUB_EVENT_NAME: 'pull_request', GITHUB_HEAD_REF: 'ci/fixture' }
  const git = (...args) =>
    execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

  try {
    git('init', '-q', '-b', 'main')

    git('config', 'user.name', 'CI fixture')

    git('config', 'user.email', 'ci@example.test')

    mkdirSync(join(cwd, 'docs'), { recursive: true })

    writeFileSync(join(cwd, 'docs/maintenance.md'), 'initial')

    writeFileSync(join(cwd, 'shared.txt'), 'shared')

    git('add', '.')

    git('commit', '-qm', 'fixture')

    const base = git('rev-parse', 'HEAD')

    writeFileSync(join(cwd, 'docs/maintenance.md'), 'updated')

    assert.equal(planScope({ cwd, base, env }).mode, 'docs')

    writeFileSync(join(cwd, 'unknown.txt'), 'untracked')

    assert.equal(planScope({ cwd, base, env }).mode, 'full')

    rmSync(join(cwd, 'unknown.txt'))

    git('mv', 'shared.txt', 'docs/renamed.md')

    assert.equal(planScope({ cwd, base, env: { ...env, GIT_DIR: '/tmp/foreign' } }).mode, 'full')

    git('add', '.')

    git('commit', '-qm', 'rename')

    assert.equal(planScope({ cwd, base, head: git('rev-parse', 'HEAD'), env }).mode, 'full')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('documentation privacy scanning rejects source links without requiring a build', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'cult-privacy-'))
  const env = gitEnvironment(process.env)
  const git = (...args) => execFileSync('git', args, { cwd, env, stdio: 'ignore' })

  try {
    git('init', '-q')

    mkdirSync(join(cwd, 'apps/web/scripts'), { recursive: true })

    mkdirSync(join(cwd, 'apps/web/src/lib'), { recursive: true })

    writeFileSync(
      join(cwd, 'apps/web/scripts/check-public-privacy.mjs'),
      readFileSync(new URL('./check-public-privacy.mjs', import.meta.url))
    )

    writeFileSync(
      join(cwd, 'apps/web/src/lib/private-invites.ts'),
      readFileSync(new URL('../src/lib/private-invites.ts', import.meta.url))
    )

    writeFileSync(join(cwd, 'README.md'), 'Public documentation')

    const run = args =>
      spawnSync(process.execPath, ['apps/web/scripts/check-public-privacy.mjs', ...args], {
        cwd,
        env,
        encoding: 'utf8'
      })

    assert.equal(run(['--source-only']).status, 0)

    assert.notEqual(run([]).status, 0)

    const token = 'synthetic-private-invite'

    writeFileSync(join(cwd, 'README.md'), ['https://chat.', 'whatsapp.com/', token].join(''))

    const blocked = run(['--source-only'])

    assert.notEqual(blocked.status, 0)

    assert.match(blocked.stderr, /README.md/u)

    assert.equal(blocked.stderr.includes(token), false)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('browser setup and verification both run in full for code or changes to the canonical gate', () => {
  const full = { mode: 'full', steps: [['run', 'verify']] }
  assert.deepEqual(executionPlan(classifyPaths(['apps/web/src/content.ts']), scripts), full)
  const updated = { ...scripts, verify: `${scripts.verify} && pnpm extra` }
  assert.deepEqual(executionPlan(classifyPaths(['README.md']), updated), full)
})
