import { defineAuditConfig } from '@santi020k/og/audit/config'
import { standardAuditRules } from '@santi020k/og/audit/rules'

export default defineAuditConfig({
  directory: 'dist',
  manifest: 'public/og/manifest.json',
  siteUrl: 'https://cult.santi020k.com',
  ...standardAuditRules({
    alternates: { requireXDefault: true },
    sitemap: { reportOrphans: true }
  })
})
