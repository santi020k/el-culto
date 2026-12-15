import { execFileSync } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { containsPrivateInvite } from '../src/lib/private-invites.ts'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const output = path.join(root, 'apps/web/dist')

const filesIn = async directory => {
  const entries = await readdir(directory, { withFileTypes: true })

  const files = await Promise.all(
    entries.map(entry => {
      const target = path.join(directory, entry.name)

      return entry.isDirectory() ? filesIn(target) : [target]
    })
  )

  return files.flat()
}

const source = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8'
})
  .split('\0')
  .filter(Boolean)
  .map(file => path.join(root, file))

const files = new Set([...source, ...(process.argv.includes('--source-only') ? [] : await filesIn(output))])
const findings = []

await Array.fromAsync(files, async file => {
  try {
    if (containsPrivateInvite(await readFile(file, 'utf8'))) findings.push(path.relative(root, file))
  } catch (error) {
    // A tracked file deleted in the working tree cannot be included in this build.
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error
  }
})

if (findings.length > 0) {
  // Report locations only: never repeat an invitation or token in CI logs.
  console.error(`Private invitation/contact links found in:\n${findings.join('\n')}`)

  process.exitCode = 1
} else {
  console.log(`Privacy check passed: ${files.size} source and built files checked for WhatsApp links.`)
}
