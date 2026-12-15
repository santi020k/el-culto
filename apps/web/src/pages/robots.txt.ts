import { siteConfig } from '../site.config'

export const GET = (): Response =>
  new Response(`User-agent: *\nAllow: /\nSitemap: ${siteConfig.url}/sitemap-index.xml\nHost: ${siteConfig.domain}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
