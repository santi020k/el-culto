import { expect, test } from 'vitest'

import { GET } from '../pages/robots.txt'
import { siteConfig } from '../site.config'

test('the built-in endpoint preserves the published crawler policy', async () => {
  const response = GET()
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
  expect(await response.text()).toBe(
    `User-agent: *\nAllow: /\nSitemap: ${siteConfig.url}/sitemap-index.xml\nHost: ${siteConfig.domain}\n`
  )
})
