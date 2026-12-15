import { describe, expect, test } from 'vitest'

import type { Locale, PageKey } from './content'
import { archivedIdeas, groups, pageMetadata, pagePath, plans } from './content'

const locales: readonly Locale[] = ['es', 'en']
const keys: readonly PageKey[] = ['home', 'tech', 'gaming', 'poker-night', 'general', 'rodadas', 'consejo', 'events']

describe('public website catalog', () => {
  test('the six permanent groups include only one private admins group', () => {
    expect(groups.map(group => group.slug)).toEqual(['tech', 'gaming', 'poker-night', 'general', 'rodadas', 'consejo'])
    expect(groups.filter(group => group.private).map(group => group.slug)).toEqual(['consejo'])
  })

  test('the 2026 archive stays separate from the new ideas and permanent groups', () => {
    expect(archivedIdeas).toHaveLength(11)
    expect(plans).toHaveLength(3)
    for (const locale of locales)
      for (const plan of plans) {
        expect(plan[locale].message).toMatch(/\?/u)
        expect(archivedIdeas.map(idea => idea[locale].name)).not.toContain(plan[locale].name)
      }
    const archiveSlugs = new Set<string>(archivedIdeas.map(event => event.slug))
    expect(archiveSlugs.size).toBe(archivedIdeas.length)
    for (const { slug } of groups) expect(archiveSlugs).not.toContain(slug)
    expect(archivedIdeas.some(event => /poker|gaming|videojuegos|rodadas/u.test(event.slug))).toBe(false)
  })

  test('Rodadas welcomes cars and motorcycles without a confirmed schedule', () => {
    const rodadas = groups.find(group => group.slug === 'rodadas')

    expect(rodadas?.es.description).toContain('carros y motos')
    expect(rodadas?.en.description).toContain('car and motorcycle')
    expect(rodadas?.es.note).toContain('todavía no hay una fecha anunciada')
    expect(rodadas?.private).toBe(false)
    expect(pagePath('es', 'rodadas')).toBe('/rodadas/')
    expect(pagePath('en', 'rodadas')).toBe('/en/rodadas/')
  })

  test('bilingual paths and metadata are distinct and consistently branded', () => {
    const paths = locales.flatMap(locale => keys.map(key => pagePath(locale, key)))
    const titles = locales.flatMap(locale => keys.map(key => pageMetadata(locale, key).title))

    expect(new Set(paths).size).toBe(16)
    expect(new Set(titles).size).toBe(16)
    expect(pagePath('es', 'events')).toBe('/eventos/')
    expect(pagePath('en', 'events')).toBe('/en/events/')
    for (const locale of locales) {
      for (const key of keys) {
        expect(pageMetadata(locale, key).title).toContain('El Culto')
        expect(pageMetadata(locale, key).description.length).toBeGreaterThan(50)
      }
    }
  })
})
