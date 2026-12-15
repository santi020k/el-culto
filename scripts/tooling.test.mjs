import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { check, exitCode } from '@santi020k/pawl'

const root = fileURLToPath(new URL('../', import.meta.url))
const run = (args, input) => spawnSync('pnpm', args, { cwd: root, encoding: 'utf8', input })
const packages = ['apps/web/package.json', 'packages/brand-kit/package.json']

test('the website and brand kit match the release version before deployment', async () => {
  const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  assert.match(version, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/u)
  await Promise.all(
    packages.map(async file => {
      const manifest = JSON.parse(await readFile(join(root, file), 'utf8'))
      assert.equal(manifest.version, version, file)
    })
  )
})

// Concurrent lint and spelling checks must never see the intentionally broken files.
const pawlWorkspace = async context => {
  const dir = await mkdtemp(join(tmpdir(), 'cult-pawl-'))
  context.after(() => rm(dir, { recursive: true, force: true }))

  const files = [
    '.gitignore',
    '.pawl/biome-overrides.json',
    'biome.json',
    'pawl.config.mjs',
    'pnpm-workspace.yaml',
    'package.json',
    ...packages
  ]
  await Promise.all(
    files.map(async file => {
      const target = join(dir, file)
      await mkdir(dirname(target), { recursive: true })
      await copyFile(join(root, file), target)
    })
  )
  await symlink(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction')
  return dir
}

test('Pawl checks TypeScript imports, Astro frontmatter and accessible template content', async context => {
  const workspace = await pawlWorkspace(context)
  const dir = join(workspace, 'apps/web')
  await writeFile(join(dir, 'page.astro'), '---\ndebugger\n---\n<a href="/"></a>\n')
  await writeFile(join(dir, 'module.ts'), "import './does-not-exist.ts'\n")

  const result = await check({ root: workspace, files: [dir] })
  assert.equal(result.maxWarnings, 0)
  assert.equal(exitCode(result, true), 1)
  const rules = new Set(result.findings.map(finding => finding.engineRule))
  for (const rule of ['correctness/noUnresolvedImports', 'suspicious/noDebugger', 'a11y/useAnchorContent']) {
    assert.ok(rules.has(rule), rule)
  }
})

test('Pawl formats Markdown and both YAML extensions without touching generated lockfiles', async context => {
  const workspace = await pawlWorkspace(context)
  const dir = join(workspace, 'probe')

  const skill = join(dir, '.agents/skills/demo')
  await mkdir(skill, { recursive: true })
  const frontmatter = '---\ndescription: >-\n  A guide.\n---\n\n'
  const lockfile = 'lockfileVersion:       9\n'
  const fixtures = [
    [join(dir, 'CHANGELOG.md'), '#   Release\n', '# Release\n'],
    [join(skill, 'SKILL.md'), `${frontmatter}#   Guide\n`, `${frontmatter}# Guide\n`],
    [join(dir, 'config.yaml'), 'label:    Guide\n', 'label: Guide\n'],
    [join(dir, 'ci.yml'), 'label:    Guide\n', 'label: Guide\n'],
    [join(dir, 'pnpm-lock.yaml'), lockfile, lockfile]
  ]
  await Promise.all(fixtures.map(([path, input]) => writeFile(path, input)))
  const before = await check({ root: workspace, files: fixtures.map(([path]) => path) })
  assert.equal(exitCode(before, true), 1)
  assert.equal(before.findings.filter(item => item.engineRule === 'format').length, 4)

  const fixed = run(['--dir', workspace, 'exec', 'pawl', 'fix', '--max-warnings', '0', dir])
  assert.equal(fixed.status, 0, fixed.stdout + fixed.stderr)
  await Promise.all(
    fixtures.map(async ([path, , expected]) => assert.equal(await readFile(path, 'utf8'), expected, path))
  )
})

test('Commitprompt validates formatted input and rejects an unstructured subject', () => {
  const fields = {
    type: 'test',
    scope: 'tooling',
    subject: 'validate the commit message hook',
    body: '',
    breaking: '',
    issues: ''
  }
  const formatted = run(['exec', 'commitprompt', 'format', '--json'], JSON.stringify(fields))
  assert.equal(formatted.status, 0, formatted.stderr)
  const valid = run(['run', 'commit:check'], JSON.parse(formatted.stdout).message)
  assert.equal(valid.status, 0, valid.stderr)
  assert.equal(JSON.parse(valid.stdout).valid, true)
  const invalid = run(['run', 'commit:check'], fields.subject)
  assert.equal(invalid.status, 1)
  assert.equal(JSON.parse(invalid.stdout).valid, false)
})

test('CSpell accepts the community voice and flags typos in the WhatsApp guide', () => {
  const args = ['exec', 'cspell', '--no-progress', 'stdin://packages/brand-kit/groups.md']
  const text = '¿Querés un café? Más parches. Más parceros. More plans. More friends.'
  const clean = run(args, text)
  assert.equal(clean.status, 0, clean.stdout)
  const typo = 'parceros'.padEnd(12, 's')
  const misspelled = run(args, text.replace('parceros', typo))
  assert.equal(misspelled.status, 1)
  assert.ok(misspelled.stdout.includes(typo))
})
