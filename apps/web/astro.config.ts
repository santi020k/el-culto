import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'

import { pagePath } from './src/content'
import { siteConfig } from './src/site.config'

const monorepoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const { default: defaultLocale, locales } = siteConfig.locale
// The sitemap integration matches identical slugs, but eventos and events differ.
const eventLinks = locales.map(lang => ({ lang, url: new URL(pagePath(lang, 'events'), siteConfig.url).href }))

export default defineConfig({
  site: siteConfig.url,
  devToolbar: {
    enabled: false
  },
  integrations: [
    sitemap({
      filter: page => !new URL(page).pathname.includes('/404'),
      i18n: {
        defaultLocale,
        locales: Object.fromEntries(locales.map(locale => [locale, locale]))
      },
      serialize(item) {
        const { pathname } = new URL(item.url)
        const isHome = locales.some(locale => pathname === pagePath(locale, 'home'))

        return {
          ...item,
          ...(eventLinks.some(link => link.url === item.url) && { links: eventLinks }),
          changefreq: isHome ? ChangeFreqEnum.WEEKLY : ChangeFreqEnum.MONTHLY,
          priority: isHome ? 1 : 0.7
        }
      }
    })
  ],
  i18n: {
    defaultLocale,
    locales: [...locales],
    routing: {
      prefixDefaultLocale: false
    }
  },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          // Keep optional Lumen phone flag data in its own lazy chunk.
          codeSplitting: {
            groups: [
              {
                name: 'lumen-phone-flags',
                test: /phone-flags\.generated/u
              }
            ]
          }
        }
      }
    },
    envDir: monorepoRoot
  }
})
