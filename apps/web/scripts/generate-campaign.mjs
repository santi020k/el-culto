import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { open } from 'fontkit'
import sharp from 'sharp'

import { cream, group, ink, name, paired, rect, red, svg } from '../../../packages/brand-kit/artwork.mjs'
import { year } from '../../../packages/brand-kit/drawings/year.mjs'
import { copy } from '../src/content.ts'

const destination = new URL('../../../packages/brand-kit/launch/2027/', import.meta.url)

export const fontFile = fileURLToPath(
  import.meta.resolve('@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2')
)

const type = await open(fontFile)
const slogans = { es: copy.es.hero, en: copy.en.hero }

// Draw the bundled outlines so the same lettering renders without system fonts.
export const lineWidth = (words, size, tracking = 0) => {
  const { advanceWidth, glyphs } = type.layout(words)

  return ((advanceWidth + tracking * (glyphs.length - 1)) * size) / type.unitsPerEm
}

export const line = (words, x, y, width, color, tracking = 0) => {
  const { glyphs, positions, advanceWidth } = type.layout(words)
  const length = advanceWidth + tracking * (glyphs.length - 1)
  const scale = width / length
  let cursor = -length / 2

  const paths = glyphs.map((glyph, index) => {
    const { xOffset, yOffset, xAdvance } = positions[index]
    const path = glyph.path.toSVG()
    const offset = cursor + xOffset

    cursor += xAdvance + tracking

    return path ? `<path transform="translate(${offset} ${yOffset})" d="${path}"/>` : ''
  })

  return `<g fill="${color}" transform="translate(${x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}

export const sparkle = '<path d="M0 -52C6 -14 10 -8 42 0C10 8 6 14 0 52C-6 14 -10 8 -42 0C-10 -8 -6 -14 0 -52Z"/>'

// Center each name on the shadow under its character before scaling the pair.
export const namedDuo = () =>
  paired() + line('Fede', -294, 510, lineWidth('Fede', 90), ink) + line('Lito', 300, 510, lineWidth('Lito', 90), ink)

const bands = `<path fill="${red}" d="M-20 -123 Q65 -106 176 -11 Q49 -73 -20 -67 Z
  M-20 -51 Q95 -35 172 1 Q68 -9 -20 7 Z
  M-20 23 Q91 2 174 16 Q51 34 -20 88 Z"/>`

const domain = 'cult.santi020k.com'

const campaign = (slogan, story) => {
  const height = story ? 1920 : 1350
  const top = story ? 320 : 135
  const stage = story ? 737 : 493
  const horizon = story ? 1124 : 831
  const yearCenter = story ? 1303 : 978
  const baseline = story ? 1564 : 1197

  return svg(
    1080,
    height,
    `
    ${rect(0, 0, 1080, height, cream)}
    ${group(0, top, 1, bands)}
    <g transform="translate(1080 ${top}) scale(-1 1)">${bands}</g>
    ${group(540, top, 0.67, name())}
    ${group(540, stage, story ? 0.685 : 0.585, namedDuo())}
    <path fill="${red}" d="M0 ${horizon - 48} Q540 ${horizon + 48} 1080 ${horizon - 48}V${height}H0Z"/>
    ${group(540, yearCenter + 13, 1.1, year(ink))}
    ${group(540, yearCenter, 1.1, year(cream))}
    ${group(81, yearCenter + 12, 0.9, sparkle, cream)}
    ${group(999, yearCenter - 12, 0.9, sparkle, cream)}
    ${line(slogan, 540, baseline, 928, ink, -25)}
    ${line('MEDELLÍN', 273, baseline + 86, 226, cream, 110)}
    ${group(446, baseline + 73, 0.37, sparkle, cream)}
    ${line(domain, 715, baseline + 86, 416, cream)}
  `,
    `El Culto 2027 · ${slogan}`
  )
}

if (import.meta.main) {
  await mkdir(destination, { recursive: true })

  const posters = Object.entries(slogans).flatMap(([locale, slogan]) =>
    ['post', 'story'].map(format => ({ locale, slogan, format }))
  )

  await Array.fromAsync(posters, ({ locale, slogan, format }) => {
    const output = fileURLToPath(new URL(`${locale}-${format}.png`, destination))
    const artwork = campaign(slogan, format === 'story')

    return sharp(Buffer.from(artwork), { density: 144 }).resize(1080).removeAlpha().png().toFile(output)
  })
}
