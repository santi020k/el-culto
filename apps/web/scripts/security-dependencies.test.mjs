import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { svgoOptimizer } from 'astro/config'

const require = createRequire(import.meta.url)
const doctorRequire = createRequire(require.resolve('@santi020k/astro-doctor'))
const { glob } = doctorRequire('glob')

test('Astro inlines SVG styles only on the matching child with the patched selector parser', async () => {
  const optimizer = svgoOptimizer({ plugins: ['inlineStyles'] })

  const source = `<svg>
    <style>.mark > circle:first-child { fill: #96e9b7 }</style>
    <g class="mark"><circle r="8"/><circle r="4"/></g>
  </svg>`

  const result = await optimizer.optimize(source, 'logo.svg')

  assert.match(result, /<circle r="8" style="fill:#96e9b7"/u)

  assert.doesNotMatch(result, /<circle r="4"[^>]*fill/u)
})

test('the Doctor glob consumer preserves ignores and abort handling', async context => {
  const cwd = await mkdtemp(join(tmpdir(), 'cult-security-glob-'))

  context.after(() => rm(cwd, { recursive: true, force: true }))

  await Promise.all(
    ['src/pages', 'node_modules/fixture'].map(directory => mkdir(join(cwd, directory), { recursive: true }))
  )

  await writeFile(join(cwd, 'src/pages/index.astro'), '<h1>Fixture</h1>')

  await writeFile(join(cwd, 'node_modules/fixture/hidden.astro'), '<h1>Excluded</h1>')

  assert.deepEqual(await glob('**/*.astro', { cwd, ignore: ['node_modules/**'], nodir: true }), [
    'src/pages/index.astro'
  ])

  const controller = new AbortController()

  controller.abort(new Error('Fixture cancelled'))

  await assert.rejects(glob('**/*', { cwd, signal: controller.signal }), /Fixture cancelled/u)
})
