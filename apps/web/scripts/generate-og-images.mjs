import { fileURLToPath } from 'node:url'

import { createCards, defineConfig } from '@santi020k/og'
import { definePageMetadata } from '@santi020k/og/metadata'
import { createSharpRenderer } from '@santi020k/og/sharp'

import {
  cream,
  group,
  groupScenes,
  ink,
  name,
  paired,
  poses,
  rect,
  red,
  svg
} from '../../../packages/brand-kit/artwork.mjs'
import { year } from '../../../packages/brand-kit/drawings/year.mjs'
import { copy, getGroup, groups, pageMetadata, pagePath, socialImageName } from '../src/content.ts'

import { fontFile, line, lineWidth, namedDuo, sparkle } from './generate-campaign.mjs'

// Keep the shared drawings and bundled font inside the fingerprint root.
// External inputs would include the checkout's absolute path in every card URL.
const root = fileURLToPath(new URL('../../../', import.meta.url))

const pages = ['es', 'en'].flatMap(locale =>
  ['home', ...groups.map(item => item.slug), 'events'].map(key => {
    const { imageAlt, ...metadata } = pageMetadata(locale, key)

    return definePageMetadata({
      ...metadata,
      image: { alt: imageAlt, output: socialImageName(locale, key) },
      key,
      locale,
      pathname: pagePath(locale, key)
    })
  })
)

const cardData = ({ key, locale }) => {
  const text = copy[locale]

  if (key === 'home') return { key, hero: text.hero }

  if (key === 'events') {
    return {
      key,
      title: text.navigation.events,
      headline: text.eventPageTitle.replace(/^(\S+ \S+) /u, '$1\n'),
      kicker: text.eventTitle
    }
  }

  const item = getGroup(key)

  return { key, title: item.name, headline: item[locale].headline, kicker: item[locale].kicker }
}

const home = hero => `
  ${group(317, 151, 0.536, name())}
  ${group(317, 316, 0.54, year(red))}
  ${group(85, 330, 0.58, sparkle, red)}
  ${group(549, 302, 0.58, sparkle, red)}
  ${group(891, 214, 0.395, namedDuo())}
  ${line(hero, 600, 575, 975, ink, -32)}
  ${group(65, 548, 0.58, sparkle, cream)}
  ${group(1135, 548, 0.58, sparkle, cream)}`

const scene = key => {
  if (key === 'consejo') return group(925, 229, 0.345, paired())
  if (groupScenes[key]) return group(924, 229, 0.45, groupScenes[key]())

  const pose = { 'poker-night': 'poker', events: 'fiesta', general: 'cafe' }[key] ?? key

  return group(924, 229, 0.463, poses[pose]())
}

const titleLines = headline => {
  const rows = headline.split('\n')
  const widths = rows.map(row => lineWidth(row, 110))
  const scale = Math.min(1, 620 / Math.max(...widths))

  return rows
    .map((row, index) => {
      const width = widths[index] * scale
      const baseline = 317 + (index - 0.5) * 113 * scale

      return line(row, 67 + width / 2, baseline, width, ink)
    })
    .join('')
}

const feature = ({ title, headline, kicker, key }) => {
  const labelWidth = Math.min(300, lineWidth(title, 48, -20))
  const kickerWidth = Math.min(699, lineWidth(kicker, 67, -15))

  return `
    ${group(207, 103, 0.29, name())}
    ${group(388, 101, 0.41, sparkle, red)}
    ${line(title, 424 + labelWidth / 2, 117, labelWidth, red, -20)}
    ${titleLines(headline)}
    ${scene(key)}
    ${group(197, 547, 0.36, year(ink))}
    ${group(197, 542, 0.36, year(cream))}
    ${group(383, 542, 0.5, sparkle, cream)}
    ${line(kicker, 440 + kickerWidth / 2, 563, kickerWidth, ink, -15)}`
}

const renderSvg = data =>
  svg(
    1200,
    630,
    `
  ${rect(0, 0, 1200, 630, cream)}
  <path fill="${red}" d="M0 438Q600 505 1200 438V630H0Z"/>
  ${data.key === 'home' ? home(data.hero) : feature(data)}`
  )

export default defineConfig({
  cache: {
    manifest: 'apps/web/.og-cache.json',
    sources: [
      fontFile,
      'apps/web/scripts/generate-campaign.mjs',
      'packages/brand-kit/artwork.mjs',
      'packages/brand-kit/drawings/*.mjs'
    ]
  },
  cards: createCards(pages, cardData, {
    output: page => page.image.output,
    route: page => ({
      alt: page.image.alt,
      description: page.description,
      pathname: page.pathname,
      schemaTypes: ['Organization'],
      title: page.title
    })
  }),
  clean: true,
  outputDirectory: 'apps/web/public/og/pages',
  renderer: createSharpRenderer({ renderSvg, webp: { lossless: true } }),
  routeManifest: { cacheBust: true, file: 'apps/web/public/og/manifest.json', publicPath: '/og/pages' },
  root
})
