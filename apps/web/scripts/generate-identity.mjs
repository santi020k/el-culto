import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { strToU8, zipSync } from 'fflate'
import sharp from 'sharp'

import {
  avatars,
  cream,
  group,
  ink,
  logos,
  mascots,
  name,
  paired,
  poses,
  rect,
  red,
  svg
} from '../../../packages/brand-kit/artwork.mjs'
import { stickerSets } from '../src/content.ts'

import { line, lineWidth, sparkle } from './generate-campaign.mjs'

const kit = new URL('../../../packages/brand-kit/', import.meta.url)
const docs = new URL('../../../docs/assets/', import.meta.url)

await Promise.all([
  ...['avatars/', 'logo/', 'mascots/', 'stickers/'].map(dir => mkdir(new URL(dir, kit), { recursive: true })),
  ...['brand/', 'readme/'].map(dir => mkdir(new URL(dir, docs), { recursive: true }))
])

await Promise.all(
  Object.entries({ logo: logos, mascots }).flatMap(([dir, files]) =>
    Object.entries(files).map(([file, source]) => writeFile(new URL(`${dir}/${file}`, kit), source))
  )
)

// Limit full-size raster work to one image at a time, in contact sheet order.
const thumbnails = await Array.fromAsync(Object.entries(avatars), async ([key, source], index) => {
  const target = fileURLToPath(new URL(`avatars/the-cult-${key}.png`, kit))

  await sharp(Buffer.from(source)).removeAlpha().png().toFile(target)

  return {
    input: await sharp(target).resize(300).png().toBuffer(),
    left: (index % 5) * 300,
    top: Math.floor(index / 5) * 300
  }
})

await sharp({ create: { width: 1500, height: Math.ceil(thumbnails.length / 5) * 300, channels: 3, background: cream } })
  .composite(thumbnails)
  .png()
  .toFile(fileURLToPath(new URL('the-cult-avatar-preview.png', kit)))

// Give each cutout a cream border, including in the face, for use on dark chats.
await Array.fromAsync(Object.entries(poses), async ([key, draw]) => {
  const art = Buffer.from(svg(512, 512, group(256, 256, 0.55, draw())))
  const alpha = await sharp(art).extractChannel('alpha').png().toBuffer()
  const spread = await sharp(alpha).blur(10).png().toBuffer()
  const mask = await sharp(spread).threshold(31).greyscale().raw().toBuffer()

  const border = await sharp({ create: { width: 512, height: 512, channels: 3, background: cream } })
    .joinChannel(mask, { raw: { width: 512, height: 512, channels: 1 } })
    .png()
    .toBuffer()

  await sharp(border)
    .composite([{ input: art }])
    .webp({ lossless: true })
    .toFile(fileURLToPath(new URL(`stickers/${key}.webp`, kit)))
})

// Keep existing pack numbers stable and reuse the same webp bytes in smaller add-on packs.
await Array.fromAsync(stickerSets, async set => {
  const directory = new URL(`stickers/${set.id}/`, kit)
  const stickers = await Array.fromAsync(set.poses, ({ id }, index) => {
    if (set.id === 'el-duo') return readFile(new URL(`stickers/${id}.webp`, kit))

    const number = String(index + 1).padStart(2, '0')
    const source = new URL(`svg/${number}-${id}.svg`, directory)

    return sharp(fileURLToPath(source), { density: 216 }).resize(512).webp({ lossless: true, effort: 5 }).toBuffer()
  })

  const writePack = async (file, title, cover, images) => {
    const entries = {
      'title.txt': strToU8(title),
      'author.txt': strToU8('El Culto'),
      'cover.png': await readFile(new URL(cover, directory))
    }

    for (const [index, image] of images.entries()) entries[`${String(index + 1).padStart(3, '0')}.webp`] = image

    // Image files are already compressed. A fixed ZIP timestamp keeps unchanged packs byte-stable.
    const archive = zipSync(entries, { level: 0, mtime: new Date(2000, 0, 1) })
    await writeFile(new URL(file, directory), archive)
  }

  await writePack(`${set.id}.wastickers`, set.title, 'cover.png', stickers)
  if (set.extra) await writePack(set.extra.file, set.extra.title, 'cover-extra.png', stickers.slice(set.extra.start))
})

const banner = (paper, color) => {
  const scene = group(363, 180, 0.61, name(color)) + group(922, 180, 0.344, paired(color))

  return svg(1200, 360, rect(0, 0, 1200, 360, paper) + scene, 'El Culto · Fede winks at Lito')
}

await writeFile(new URL('readme/hero-dark.svg', docs), banner(ink, cream))

await writeFile(new URL('readme/hero-light.svg', docs), banner(cream, ink))

const workspace = (paper, color) => {
  const call = group(183, 150, 0.3, poses.pregon(color))
  const title = group(600, 150, 0.53, name(color))
  const dance = group(1017, 150, 0.3, poses.fiesta(color))

  return svg(
    1200,
    300,
    rect(0, 0, 1200, 300, paper) + call + title + dance,
    'El Culto · Fede calls the group and Lito celebrates'
  )
}

await writeFile(new URL('readme/workspace-dark.svg', docs), workspace(ink, cream))

await writeFile(new URL('readme/workspace-light.svg', docs), workspace(cream, ink))

const row = (title, baseline, drawings) => {
  const width = lineWidth(title, 72)
  const offset = width / 2 + 64
  return [
    group(960 - offset, baseline - 24, 0.55, sparkle, red),
    line(title, 960, baseline, width, ink),
    group(960 + offset, baseline - 24, 0.55, sparkle, red),
    ...drawings.map((draw, index) => group(240 + index * 480, baseline + 260, 0.47, draw()))
  ].join('')
}

const background = rect(0, 0, 1920, 1580, cream) + rect(0, 0, 1920, 350, ink)
const sheet = svg(
  1920,
  1580,
  background +
    group(960, 175, 0.86, name(cream)) +
    row('Fede, el Devoto', 465, [poses.devoto, poses.cafe, poses.pregon, poses.tech]) +
    row('Lito, el Diablito', 1080, [poses.diablito, poses.gaming, poses.fiesta, poses.poker])
)

await sharp(Buffer.from(sheet))
  .removeAlpha()
  .png()
  .toFile(fileURLToPath(new URL('brand/identity.png', docs)))
