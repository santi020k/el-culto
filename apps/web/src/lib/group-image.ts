import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

import type { Group } from '../content'

// The brand generator keeps stable filenames. Fingerprint the WebP delivered to the browser.
export const groupImageUrl = async (group: Group, size: 'card' | 'hero') => {
  const path = `brand/web/${group.image}${size === 'hero' ? '-hero' : ''}.webp`
  const bytes = await readFile(`public/${path}`)
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12)

  return `/${path}?v=${version}`
}
