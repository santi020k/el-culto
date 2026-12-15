import { mkdir, writeFile } from 'node:fs/promises'

import sharp from 'sharp'

import { avatars } from '../../../packages/brand-kit/artwork.mjs'

// Render at four times the expanded photo size observed on WhatsApp Web.
const size = 2560
const output = new URL(`../../../outputs/El-Culto-Avatares/${size}/`, import.meta.url)

// Leave space for the tips of the illustrations inside the round mask.
const padding = { announcements: 112, eventos: 80, general: 176, sello: 32, videojuegos: 80 }

export const renderProfile = async key => {
  const border = padding[key] ?? 0
  const width = size - border * 2
  const source = Buffer.from(avatars[key])
  const { width: originalWidth } = await sharp(source).metadata()
  const art = sharp(source, { density: (72 * width) / originalWidth })
    .resize(width)
    .removeAlpha()

  if (border) art.extend({ top: border, bottom: border, left: border, right: border, extendWith: 'copy' })

  return art.png().toBuffer()
}

if (import.meta.main) {
  await mkdir(output, { recursive: true })
  await Array.fromAsync(Object.keys(avatars), async key => {
    await writeFile(new URL(`the-cult-${key}.png`, output), await renderProfile(key))
  })
}
