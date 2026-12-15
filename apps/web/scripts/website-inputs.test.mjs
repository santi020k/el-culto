import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'

const guard = fileURLToPath(new URL('./website-inputs.sh', import.meta.url))
const workflow = readFileSync(new URL('../../../.github/workflows/deploy-web.yml', import.meta.url), 'utf8')
const inputs = [
  'apps/web/**',
  'packages/**',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'turbo.json',
  '.node-version',
  '.github/workflows/deploy-web.yml',
  'quality.yml',
  '.quality-version'
]

test('the deployment trigger covers the same inputs as the stale build check', () => {
  const paths = workflow.split('    paths:\n')[1].split('  workflow_dispatch:')[0]
  assert.deepEqual(
    paths
      .trim()
      .split(/\n/u)
      .map(line => line.trim().slice(2))
      .sort(),
    [...inputs].sort()
  )
})

test('a shallow checkout can retry after prose changes but cannot replace newer website inputs', context => {
  const directory = mkdtempSync(join(tmpdir(), 'cult-deployment-'))
  context.after(() => rmSync(directory, { recursive: true, force: true }))
  const upstream = join(directory, 'upstream')
  const checkout = join(directory, 'checkout')
  const env = gitEnvironment()
  const git = (...args) => execFileSync('git', args, { cwd: upstream, env, encoding: 'utf8', stdio: 'pipe' }).trim()
  const commit = (...paths) => {
    for (const path of paths) {
      const target = join(upstream, path)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, 'updated\n')
    }
    git('add', '--', ...paths)
    git('commit', '-qm', 'change deployment fixture')
    return git('rev-parse', 'HEAD')
  }
  const check = revision =>
    spawnSync('bash', [guard], {
      cwd: checkout,
      env: { ...env, GITHUB_SHA: revision },
      encoding: 'utf8'
    })

  mkdirSync(upstream)
  git('init', '-q', '-b', 'main')
  git('config', 'user.name', 'CI fixture')
  git('config', 'user.email', 'ci@example.test')
  const original = commit('README.md')
  git('clone', '--no-local', '--depth=1', upstream, checkout)

  assert.equal(check(original).status, 0)
  const previous = commit('docs/maintenance.md')
  assert.equal(check(original).status, 0)
  assert.notEqual(check('missing-revision').status, 0)

  const files = inputs.map(input => input.replace('**', 'src/example.ts'))
  const latest = commit(...files)
  const stale = check(previous)
  assert.equal(stale.status, 1)
  assert.deepEqual(stale.stdout.trim().split('\n').sort(), files.sort())
  assert.equal(check(latest).status, 0)

  git('branch', '-m', 'other')
  assert.notEqual(check(latest).status, 0)
})
