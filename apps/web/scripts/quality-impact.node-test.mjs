import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

import { gitEnvironment } from './ci-scope.mjs'

test('Quality v2 plans transitive consumers and conservative fallbacks', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'cult-quality-v2-'))
  const env = gitEnvironment()
  const git = (...args) => execFileSync('git', args, { cwd, env, stdio: 'pipe' }).toString().trim()

  const write = path => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })

    writeFileSync(join(cwd, path), 'fixture\n')
  }

  const selected = base => {
    const result = JSON.parse(
      execFileSync(
        process.env.QUALITY_BINARY || 'quality',
        ['impact', 'plan', '--base', base, '--head', 'HEAD', '--format', 'json'],
        { cwd, env, encoding: 'utf8' }
      )
    )
    assert.ok(Array.isArray(result.selected))
    return result.selected.map(node => String(node.id)).sort()
  }

  try {
    git('init', '-q')

    git('config', 'user.name', 'CI fixture')

    git('config', 'user.email', 'ci@example.test')

    copyFileSync(new URL('../../../quality-impact.json', import.meta.url), join(cwd, 'quality-impact.json'))

    git('add', '.')

    git('commit', '-qm', 'initial policy')

    const all = ['browser', 'documentation', 'security', 'website']

    for (const [path, expected] of [
      ['docs/example.md', ['documentation', 'security']],
      ['apps/web/src/index.astro', ['browser', 'security', 'website']],
      ['packages/brand-kit/logo.svg', all],
      ['pnpm-lock.yaml', all],
      ['pawl.config.mjs', all],
      ['cspell.config.yaml', all],
      ['unknown.txt', all]
    ]) {
      const base = git('rev-parse', 'HEAD')

      write(path)

      git('add', '.')

      git('commit', '-qm', 'change fixture')

      assert.deepEqual(selected(base), expected, path)
    }

    assert.equal(selected('missing-ref').length, 4)

    const base = git('rev-parse', 'HEAD')

    git('rm', 'packages/brand-kit/logo.svg')

    git('commit', '-qm', 'delete shared source')

    assert.equal(selected(base).length, 4)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('required gate rejects every unsuccessful selected job', async () => {
  const { readFileSync } = await import('node:fs')
  const { spawnSync } = await import('node:child_process')
  const workflow = readFileSync(new URL('../../../.github/workflows/ci.yml', import.meta.url), 'utf8')
  const script = workflow.split('  gate:\n')[1].split('        run: |\n')[1]
  const execute = env =>
    spawnSync('bash', ['-c', script], { env: { PATH: process.env.PATH, WEB: 'success', IMPACT: 'success', ...env } })
      .status

  assert.equal(execute({}), 0)

  for (const name of ['WEB', 'IMPACT']) {
    for (const status of ['skipped', 'failure', 'cancelled', '']) assert.equal(execute({ [name]: status }), 1)
  }

  const deploy = readFileSync(new URL('../../../.github/workflows/deploy-web.yml', import.meta.url), 'utf8')

  assert.equal((deploy.match(/if: github.ref == 'refs\/heads\/main'/gu) ?? []).length, 2)

  assert.ok(/artifact-ids: \$\{\{ needs\.build\.outputs\.artifact-id \}\}/u.test(deploy))

  assert.ok(/WEBSITE_BUILD_DIGEST: \$\{\{ needs\.build\.outputs\.digest \}\}/u.test(deploy))

  const [build, publish] = deploy.split('  deploy:\n')
  assert.ok(!build.includes('environment:') && !build.includes('secrets.'))
  assert.ok(publish.includes('name: production'))
  const [beforeUpload, upload] = publish.split('      - name: Deploy to Cloudflare Pages')
  assert.ok(!beforeUpload.includes('secrets.'))
  assert.ok(upload.includes('secrets.CLOUDFLARE_ACCOUNT_ID') && upload.includes('secrets.CLOUDFLARE_API_TOKEN'))

  const guard = 'run: bash apps/web/scripts/website-inputs.sh'
  assert.ok(build.includes(guard) && build.indexOf(guard) < build.indexOf('Verify website before deployment'))
  assert.ok(publish.indexOf(guard) > publish.indexOf('website-artifact.mjs verify'))
  assert.ok(publish.indexOf(guard) < publish.indexOf('wrangler pages deploy'))
  assert.ok(!publish.includes('run: pnpm run build'))
})
