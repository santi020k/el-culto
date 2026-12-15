import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { unzipSync } from 'fflate'
import sharp from 'sharp'

import { avatars, logos, mascots } from '../../../packages/brand-kit/artwork.mjs'
import { groups, stickerSets } from '../src/content.ts'

const webRoot = fileURLToPath(new URL('../public/', import.meta.url))
const kit = fileURLToPath(new URL('../../../packages/brand-kit/', import.meta.url))
const logoDirectory = path.join(kit, 'logo')
const avatarNames = Object.keys(avatars).map(key => `the-cult-${key}`)
const heroNames = new Set(['the-cult-community', 'the-cult-eventos', ...groups.map(group => group.image)])

// Only clean generated formats in the directories we own. Keep old files until all writes succeed.
export const prepareBrandOutput = async directory => {
  const previous = new Set()
  const formats = {
    web: ['.svg', '.webp'],
    downloads: ['.png'],
    stickers: ['.webp'],
    'stickers/packs': ['.wastickers']
  }
  const ensureDirectory = async target => {
    await fs.mkdir(target, { recursive: true })
    if (!(await fs.lstat(target)).isDirectory()) throw new Error(`Expected a brand output directory: ${target}`)
  }

  await ensureDirectory(directory)
  await Array.fromAsync(Object.entries(formats), async ([folder, extensions]) => {
    const target = path.join(directory, folder)
    await ensureDirectory(target)

    for (const file of await fs.readdir(target, { withFileTypes: true })) {
      if (!extensions.includes(path.extname(file.name))) continue
      if (!file.isFile()) throw new Error(`Expected a generated file: ${path.join(target, file.name)}`)
      previous.add(path.join(target, file.name))
    }
  })

  return {
    output(folder, file) {
      const target = path.join(directory, folder, file)
      previous.delete(target)
      return target
    },
    removeRetired: () => Promise.all([...previous].map(file => fs.rm(file, { force: true })))
  }
}

if (import.meta.main) {
  const { output, removeRetired } = await prepareBrandOutput(path.join(webRoot, 'brand'))
  const copyFiles = (files, folder) =>
    Promise.all(Object.keys(files).map(file => fs.copyFile(path.join(kit, folder, file), output('web', file))))

  await Promise.all([
    copyFiles(logos, 'logo'),
    copyFiles(mascots, 'mascots'),
    fs.copyFile(path.join(logoDirectory, 'favicon.svg'), path.join(webRoot, 'favicon.svg'))
  ])

  // Serve the original pack members so the single downloads always match the pack.
  await Array.fromAsync(stickerSets, async set => {
    const file = `${set.id}.wastickers`
    const archive = await fs.readFile(path.join(kit, 'stickers', set.id, file))
    const entries = unzipSync(archive)

    await fs.writeFile(output('stickers/packs', file), archive)
    if (set.extra) {
      await fs.copyFile(path.join(kit, 'stickers', set.id, set.extra.file), output('stickers/packs', set.extra.file))
    }

    await Promise.all(
      set.poses.map(({ id }, index) => {
        const member = `${String(index + 1).padStart(3, '0')}.webp`

        return fs.writeFile(output('stickers', `${id}.webp`), entries[member])
      })
    )
  })

  await sharp(path.join(logoDirectory, 'favicon.svg'), { density: 576 })
    .resize(64)
    .png()
    .toFile(path.join(webRoot, 'favicon.png'))

  await sharp(path.join(logoDirectory, 'icon.svg'), { density: 288 })
    .resize(512)
    .removeAlpha()
    .png()
    .toFile(path.join(webRoot, 'apple-touch-icon.png'))

  // Process one original at a time and encode its two sizes together.
  await Array.fromAsync(avatarNames, async basename => {
    const file = `${basename}.png`
    const source = path.join(kit, 'avatars', file)
    const encode = (name, size, quality) =>
      sharp(source)
        .resize(size, size, { fit: 'cover' })
        .webp({ effort: 6, quality })
        .toFile(output('web', `${name}.webp`))

    await Promise.all([
      encode(basename, 256, 82),
      fs.copyFile(source, output('downloads', file)),
      heroNames.has(basename) ? encode(`${basename}-hero`, 640, 84) : undefined
    ])
  })

  await removeRetired()
  console.log(`Generated ${avatarNames.length} optimized avatars and download originals.`)
}
