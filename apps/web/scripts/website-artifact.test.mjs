import assert from 'node:assert/strict'
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { createWebsiteEvidence, verifyWebsiteEvidence } from './website-artifact.mjs'

const revision = 'a'.repeat(40)
const runId = '123'

const fixture = async context => {
  const directory = await mkdtemp(join(tmpdir(), 'cult-artifact-'))

  context.after(() => rm(directory, { recursive: true, force: true }))

  await mkdir(join(directory, 'dist', '_astro'), { recursive: true })

  await writeFile(join(directory, 'dist', 'index.html'), '<html>Cult</html>')

  await writeFile(join(directory, 'dist', '_astro', 'page.js'), 'export const ready = true;')

  return directory
}

test('a copied build verifies without rebuilding and evidence stays outside deployed assets', async context => {
  const directory = await fixture(context)
  const evidence = await createWebsiteEvidence(directory, revision, runId)
  const copy = join(directory, 'download')

  await mkdir(copy)

  await cp(join(directory, 'dist'), join(copy, 'dist'), { recursive: true })

  await cp(join(directory, 'build-evidence.json'), join(copy, 'build-evidence.json'))

  assert.deepEqual(await verifyWebsiteEvidence(copy, revision, runId, evidence.digest), evidence)

  await assert.rejects(readFile(join(copy, 'dist', 'build-evidence.json')), { code: 'ENOENT' })
})

test('a different revision, workflow, or trusted digest cannot reuse an artifact', async context => {
  const directory = await fixture(context)
  const { digest } = await createWebsiteEvidence(directory, revision, runId)

  const invalid = [
    ['b'.repeat(40), runId, digest],
    [revision, '124', digest],
    [revision, runId, 'b'.repeat(64)],
    [revision, runId, '']
  ]
  await Promise.all(invalid.map(args => assert.rejects(verifyWebsiteEvidence(directory, ...args))))
})

for (const mutation of ['change', 'add', 'remove', 'symlink', 'manifest']) {
  test(`rejects ${mutation} after a successful build`, async context => {
    const directory = await fixture(context)
    const { digest } = await createWebsiteEvidence(directory, revision, runId)

    if (mutation === 'change') await writeFile(join(directory, 'dist', 'index.html'), 'changed')

    if (mutation === 'add') await writeFile(join(directory, 'dist', 'unexpected.txt'), 'extra')

    if (mutation === 'remove') await rm(join(directory, 'dist', '_astro', 'page.js'))

    if (mutation === 'symlink') await symlink('index.html', join(directory, 'dist', 'link.html'))

    if (mutation === 'manifest') await writeFile(join(directory, 'build-evidence.json'), 'null')

    await assert.rejects(verifyWebsiteEvidence(directory, revision, runId, digest))
  })
}

test('missing output and invalid provenance cannot produce evidence', async context => {
  const directory = await fixture(context)

  await assert.rejects(createWebsiteEvidence(directory, 'main', runId))

  await assert.rejects(createWebsiteEvidence(directory, revision, '0'))

  await rm(join(directory, 'dist', 'index.html'))

  await assert.rejects(createWebsiteEvidence(directory, revision, runId), /no index.html/u)
})
