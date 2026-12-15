import { readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'

const headers = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8')

const rootHeaders = headers.split('\n\n')[0] ?? ''
const cspLine = rootHeaders.split('\n').find(line => line.trimStart().startsWith('Content-Security-Policy:'))

const directives = new Map(
  cspLine
    ?.slice(cspLine.indexOf(':') + 1)
    .split(';')
    .map(directive => directive.trim())
    .filter(Boolean)
    .map(directive => {
      const [name = '', ...sources] = directive.split(/\s+/u)

      return [name, sources] as const
    }) ?? []
)

describe('deployed content security policy', () => {
  test('allows only the required external script, frame, and connection origins', () => {
    expect(directives.get('script-src')).toEqual(["'self'", "'unsafe-inline'", 'https://static.cloudflareinsights.com'])
    expect(directives.get('frame-src')).toEqual(["'none'"])
    expect(directives.get('connect-src')).toEqual(["'self'", 'https://cloudflareinsights.com'])
    expect(directives.get('frame-ancestors')).toEqual(["'none'"])
  })
})

test('only fingerprinted Astro assets receive immutable caching', () => {
  const immutable = headers.split('\n\n').filter(section => section.includes('immutable'))
  expect(immutable.map(section => section.split('\n')[0])).toEqual(['/_astro/*'])
  for (const path of ['/brand/*', '/og/*']) {
    expect(headers).toContain(`${path}\n  Cache-Control: public, max-age=3600, must-revalidate`)
  }
})
