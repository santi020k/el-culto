import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repositoryRoot = path.resolve(scriptDir, '..', '..', '..')
const brandKitRoot = path.join(repositoryRoot, 'packages', 'brand-kit', 'archive', '2026')
const avatarsRoot = path.join(brandKitRoot, 'avatars')
const outputPath = path.join(brandKitRoot, 'the-cult-event-avatar-preview.png')

const events = [
  ['Cine', 'the-cult-cine.png'],
  ['Asado', 'the-cult-asado.png'],
  ['Picnic', 'the-cult-picnic.png'],
  ['Caminata', 'the-cult-caminata.png'],
  ['Fiesta', 'the-cult-fiesta.png'],
  ['Viaje', 'the-cult-viaje.png'],
  ['Sesión de fotos', 'the-cult-sesion-de-fotos.png'],
  ['Juegos de mesa', 'the-cult-juegos-de-mesa.png'],
  ['Comida / Brunch', 'the-cult-comida-brunch.png'],
  ['Concierto', 'the-cult-concierto.png'],
  ['Cumpleaños', 'the-cult-cumpleanos.png'],
  ['Karaoke', 'the-cult-karaoke.png'],
  ['Piscina / Río', 'the-cult-piscina-rio.png'],
  ['Taller creativo', 'the-cult-taller-creativo.png'],
  ['Voluntariado', 'the-cult-voluntariado.png'],
  ['Otro Rito', 'the-cult-eventos.png']
]

const columns = 5
const cardWidth = 296
const cardHeight = 322
const avatarSize = 240
const gap = 20
const margin = 20
const rows = Math.ceil(events.length / columns)
const width = margin * 2 + cardWidth * columns + gap * (columns - 1)
const height = margin * 2 + cardHeight * rows + gap * (rows - 1)

const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const composites = await Promise.all(
  events.map(async ([title, fileName], index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    const cardX = margin + column * (cardWidth + gap)
    const cardY = margin + row * (cardHeight + gap)

    const avatar = await sharp(path.join(avatarsRoot, fileName)).resize(avatarSize, avatarSize).png().toBuffer()

    return [
      { input: avatar, left: cardX + 28, top: cardY + 18 },
      {
        input: Buffer.from(`
        <svg width="${cardWidth}" height="56" xmlns="http://www.w3.org/2000/svg">
          <text
            x="${cardWidth / 2}" y="36" fill="#fff8e8" font-family="Inter, Arial, sans-serif"
            font-size="23" font-weight="800" text-anchor="middle"
          >${escapeXml(title)}</text>
        </svg>
      `),
        left: cardX,
        top: cardY + 266
      }
    ]
  })
)

const cardBackgrounds = events
  .map((_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    const x = margin + column * (cardWidth + gap)
    const y = margin + row * (cardHeight + gap)

    return [
      `<rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="18"`,
      'fill="#111415" stroke="#ffffff" stroke-opacity="0.12"/>'
    ].join(' ')
  })
  .join('')

const background = Buffer.from(`
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="#070808"/>
    ${cardBackgrounds}
  </svg>
`)

await sharp(background).composite(composites.flat()).png().toFile(outputPath)

console.log(`Generated ${path.relative(repositoryRoot, outputPath)}`)
