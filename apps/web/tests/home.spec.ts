import { createHash } from 'node:crypto'

import type { APIRequestContext, Locator } from '@playwright/test'
import { expect, test } from '@playwright/test'

import type { Locale, PageKey } from '../src/content'
import { copy, getGroup, groups, pagePath, plans, stickerSets } from '../src/content'

const locales: readonly Locale[] = ['es', 'en']
const keys: readonly PageKey[] = ['home', 'tech', 'gaming', 'poker-night', 'general', 'rodadas', 'consejo', 'events']

const expectVersionedArtwork = async (image: Locator, request: APIRequestContext, path: string) => {
  const response = await request.get(path)
  expect(response.ok(), path).toBe(true)
  const version = createHash('sha256')
    .update(await response.body())
    .digest('hex')
    .slice(0, 12)

  await expect(image).toHaveAttribute('src', `${path}?v=${version}`)
}

for (const locale of locales) {
  const otherLocale = locale === 'es' ? 'en' : 'es'
  for (const key of keys) {
    const cardName = key === 'home' ? { es: 'index', en: 'en' }[locale] : `${locale}-${key}`

    test(`${locale}/${key} has complete navigation, content, and metadata`, async ({ page, request }) => {
      const errors: string[] = []

      page.on('pageerror', error => errors.push(error.message))

      const route = pagePath(locale, key)
      const response = await page.goto(route)

      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle(/El Culto/u)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('.ui-icon:empty')).toHaveCount(0)
      if (key !== 'home' && key !== 'events') {
        await expectVersionedArtwork(
          page.locator('.group-poster img'),
          request,
          `/brand/web/${getGroup(key).image}-hero.webp`
        )
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://cult.santi020k.com${route}`)
      await expect(page.locator(`link[hreflang="${otherLocale}"]`)).toHaveAttribute(
        'href',
        `https://cult.santi020k.com${pagePath(otherLocale, key)}`
      )
      const socialImage = page.locator('meta[property="og:image"]')

      await expect(socialImage).toHaveAttribute('content', /\?v=[a-f0-9]{12}$/u)
      const imageUrl = new URL((await socialImage.getAttribute('content')) ?? '')

      expect(imageUrl.origin).toBe('https://cult.santi020k.com')
      expect(imageUrl.pathname).toBe(`/og/pages/${cardName}.webp`)
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', imageUrl.href)
      const imageAlt = await page.locator('meta[property="og:image:alt"]').getAttribute('content')
      expect(imageAlt).toMatch(key === 'home' || key === 'consejo' ? /Fede.*Lito/u : /Fede|Lito/u)
      await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', imageAlt ?? '')
      await expect(page.locator('body')).not.toContainText('The Cult')
      await expect(
        page.locator('a[href*="chat.whatsapp"], a[href*="discord.gg"], a[href*="/login"], a[href*="/dashboard"]')
      ).toHaveCount(0)
      const image = await request.get(`${imageUrl.pathname}${imageUrl.search}`)

      expect(image.ok()).toBe(true)
      await expect(page.getByRole('contentinfo').getByRole('link', { name: 'santi020k' })).toHaveAttribute(
        'href',
        'https://santi020k.com'
      )
      const switchLabel = `${otherLocale.toUpperCase()} · ${copy[locale].language}`

      await page.getByRole('link', { name: switchLabel, exact: true }).click()
      await expect(page).toHaveURL(pagePath(otherLocale, key))
      await expect(page.locator('html')).toHaveAttribute('lang', otherLocale)
      expect(errors).toEqual([])
    })
  }

  for (const { slug, name } of [...groups, { slug: 'events', name: copy[locale].events } as const]) {
    test(`${locale}/${slug} breadcrumbs link home and name the current page`, async ({ page }) => {
      await page.goto(pagePath(locale, slug))
      const trail = page.getByRole('navigation', { name: locale === 'es' ? 'Ruta de navegación' : 'Breadcrumb' })
      await expect(trail.getByRole('link', { name: copy[locale].home })).toHaveAttribute(
        'href',
        pagePath(locale, 'home')
      )
      await expect(trail.locator('[aria-current="page"]')).toHaveText(name)
    })
  }

  test(`${locale} names the logo and links back to the localized homepage`, async ({ page }) => {
    const home = pagePath(locale, 'home')
    const header = page.getByRole('banner').getByRole('link', { name: `El Culto · ${copy[locale].home}`, exact: true })
    const footer = page.getByRole('contentinfo').getByRole('link', { name: 'El Culto', exact: true })

    await page.goto(pagePath(locale, 'tech'))
    await expect(header.locator('img')).toHaveAttribute('src', '/brand/web/logo.svg')
    await header.click()
    await expect(page).toHaveURL(home)
    const mark = header.locator('img')
    await expect(mark).toHaveAttribute('src', '/brand/web/mark.svg')
    await expect(mark).toBeVisible()
    const bounds = await mark.boundingBox()
    expect(bounds?.width).toBeGreaterThanOrEqual(44)
    expect(bounds?.height).toBe(bounds?.width)
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg')
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
    const title = page.getByRole('heading', { level: 1, name: 'El Culto', exact: true })

    await expect(title).toBeVisible()
    await expect(title.locator('img')).toHaveAttribute('src', '/brand/web/logo.svg')
    const sticker = page.locator('.event-feature')
    const duo = page.locator('.hero-art')

    await expect(sticker.locator('img')).toHaveAttribute('src', '/brand/stickers/cafe.webp')
    await expect(duo.locator('.duo')).toHaveAttribute('src', '/brand/web/duo.svg')
    await expect(duo.locator('.duo')).toHaveAccessibleName(/Fede.*Lito/u)
    await expect(duo.getByText('Fede', { exact: true })).toBeVisible()
    await expect(duo.getByText('Lito', { exact: true })).toBeVisible()
    await expect(duo.getByAltText('2027')).toBeVisible()
    await expect(page.locator('.hero-copy h2')).toHaveText(copy[locale].hero)
    await expect(footer).toHaveAttribute('href', home)
    await sticker.scrollIntoViewIfNeeded()
    await footer.scrollIntoViewIfNeeded()

    const images = await Promise.all([header, title, sticker, duo, footer].map(parent => parent.locator('img').all()))
    await Promise.all(
      images
        .flat()
        .map(image =>
          expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
        )
    )
  })

  test(`${locale} offers all sticker sets for download and leaves retired art offline`, async ({ page, request }) => {
    await page.goto(pagePath(locale, 'home'))
    const pack = page.locator('#stickers')
    const duo = pack.getByRole('region', { name: 'El Dúo' })

    await expect(duo.getByText('Fede, el Devoto')).toBeVisible()
    await expect(duo.getByText('Lito, el Diablito')).toBeVisible()
    const stickerCount = stickerSets.reduce((count, set) => count + set.poses.length, 0)
    await expect(pack.locator('.sticker-thumb[download]')).toHaveCount(stickerCount)
    await Promise.all(
      stickerSets.map(async set => {
        const path = `/brand/stickers/packs/${set.id}.wastickers`
        const label = `${copy[locale].packDownload} · ${set.name}`
        await expect(pack.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', path)
        expect((await request.get(path)).ok()).toBe(true)
      })
    )
    await Array.fromAsync(await pack.locator('.sticker-extra > summary').all(), summary => summary.click())
    await Array.fromAsync(stickerSets, set =>
      Array.fromAsync([...set.poses], async pose => {
        const name = `${copy[locale].preview} · ${set.name} · ${pose[locale]}`
        const path = `/brand/stickers/${pose.id}.webp`

        await expect(pack.getByRole('link', { name, exact: true })).toHaveAttribute('href', path)
        const response = await request.get(path)
        expect(response.status(), path).toBe(200)
        expect(response.headers()['content-type'], path).toContain('image/webp')
      })
    )
    const first = pack.locator('.sticker-thumb').first()
    await first.press('Enter')
    const viewer = page.getByRole('dialog')
    await expect(viewer).toHaveAccessibleName(stickerSets[0].poses[0][locale])
    await expect(viewer.locator('a[download]')).toHaveAttribute('href', '/brand/stickers/devoto.webp')
    await page.keyboard.press('ArrowRight')
    await expect(viewer).toHaveAccessibleName(stickerSets[0].poses[1][locale])
    await page.keyboard.press('Escape')
    await expect(first).toBeFocused()
    await Promise.all(
      ['/brand/stickers/bob.webp', '/brand/downloads/the-cult-cine.png'].map(async path => {
        expect((await request.get(path)).status()).toBe(404)
      })
    )
  })

  test(`${locale} explains how to import each sticker pack on iPhone and Android`, async ({ page }) => {
    const t = copy[locale]
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${pagePath(locale, 'home')}#stickers`)
    const tip = page.locator('#stickers .section-heading')
    await expect(tip).toContainText('Sticker Maker')
    await expect(tip).toContainText(t.download)
    await expect(tip).toContainText('WebP')
    const guide = page.getByRole('list', { name: t.packGuide })
    const steps = guide.getByRole('listitem')
    await expect(steps).toHaveCount(3)
    const ios = guide.getByRole('link', { name: /iPhone.*App Store.*Sticker Maker Studio/u })
    const android = guide.getByRole('link', { name: /Android.*Google Play.*Sticker Maker/u })

    await expect(ios).toBeVisible()
    await expect(ios).toHaveAttribute('href', 'https://apps.apple.com/app/sticker-maker-studio/id1443326857')
    await expect(android).toBeVisible()
    await expect(android).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.marsvard.stickermakerforwhatsapp'
    )
    await expect(steps.nth(1)).toContainText(t.packDownload)
    await expect(steps.nth(1)).toContainText('.wastickers')
    await expect(steps.last()).toContainText(`iPhone · ${t.packShare} → Sticker Maker Studio`)
    await expect(steps.last()).toContainText(`Android · ${t.packOpenWith} → Sticker Maker`)
    await expect(steps.last()).toContainText(locale === 'es' ? 'Añadir a WhatsApp' : 'Add to WhatsApp')

    await Array.fromAsync(stickerSets, async set => {
      const sheet = page.getByRole('region', { name: set.name, exact: true })
      await guide.getByRole('link', { name: set.name, exact: true }).press('Enter')
      await expect(sheet).toBeInViewport()
      await expect(sheet.getByText(`${set.id}.wastickers`, { exact: true })).toBeVisible()
      await sheet.getByRole('link', { name: t.packHelp }).press('Enter')
      await expect(guide).toBeFocused()
      await expect(guide).toBeInViewport()
    })
  })

  test(`${locale} saves the Council sticker pack and individual previews`, async ({ page }) => {
    const t = copy[locale]

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(pagePath(locale, 'consejo'))
    await page.getByRole('link', { name: t.councilStickers }).click()
    const gallery = page.locator('#stickers-el-consejo')
    const preview = page.getByRole('dialog')

    await expect(gallery).toBeInViewport()
    const pack = page.waitForEvent('download')
    await gallery.getByRole('link', { name: t.packDownload }).click()
    expect((await pack).suggestedFilename()).toBe('el-consejo.wastickers')

    const extraLink = gallery.getByRole('link', { name: t.packExtra })
    await expect(extraLink).toHaveAccessibleDescription(t.packExtraTip)
    const extra = page.waitForEvent('download')
    await extraLink.click()
    expect((await extra).suggestedFilename()).toBe('el-consejo-extra.wastickers')
    await expect(gallery.getByRole('link', { name: t.preview })).toHaveCount(8)
    await expect(gallery.getByTitle(stickerSets[1].poses[24][locale])).toBeVisible()
    await gallery.locator('.sticker-extra > summary').click()
    await gallery.getByRole('link', { name: t.preview }).last().click()
    await expect(preview).toHaveAccessibleName(stickerSets[1].poses[19][locale])
    await preview.getByRole('button', { name: t.nextSticker }).click()
    await expect(preview.locator('img')).toHaveAttribute('src', '/brand/stickers/invoco-al-consejo.webp')
    await preview.getByRole('button', { name: t.previousSticker }).click()
    await expect(preview.locator('img')).toHaveAttribute('src', '/brand/stickers/de-una.webp')
    const sticker = page.waitForEvent('download')
    await preview.getByRole('link', { name: t.download }).click()
    expect((await sticker).suggestedFilename()).toBe('el-culto-de-una.webp')
    await preview.getByRole('button', { name: t.closePreview }).click()
    await expect(preview).toBeHidden()
  })

  test(`${locale} previews and downloads the meme pack independently`, async ({ page }) => {
    const t = copy[locale]
    const set = stickerSets[2]
    await page.goto(`${pagePath(locale, 'home')}#stickers-${set.id}`)
    const gallery = page.getByRole('region', { name: set.name })
    await expect(gallery.getByRole('link', { name: t.preview })).toHaveCount(8)
    await gallery.getByRole('link', { name: t.preview }).first().click()
    const preview = page.getByRole('dialog')
    await expect(preview).toHaveAccessibleName(set.poses[0][locale])
    await page.keyboard.press('ArrowLeft')
    await expect(preview).toHaveAccessibleName(set.poses[7][locale])
    await page.keyboard.press('Escape')
    const pack = page.waitForEvent('download')
    await gallery.getByRole('link', { name: t.packDownload }).click()
    expect((await pack).suggestedFilename()).toBe('memes-del-parche.wastickers')
  })

  test(`${locale} introduces exactly six permanent groups and keeps the Council private`, async ({ page, request }) => {
    await page.goto(pagePath(locale, 'home'))
    await expect(page.locator('#grupos .group-card')).toHaveCount(6)

    await Promise.all(
      groups.map(async group => {
        const link = page
          .locator('#grupos article')
          .filter({ has: page.getByRole('heading', { name: group.name, exact: true }) })
          .getByRole('link')

        await expect(link).toHaveAttribute('href', pagePath(locale, group.slug))
        await expectVersionedArtwork(link.locator('img'), request, `/brand/web/${group.image}.webp`)
      })
    )

    await page.goto(pagePath(locale, 'consejo'))
    await expect(page.getByText(copy[locale].private, { exact: true })).toHaveCount(2)
    await expect(page.locator('.group-note')).toContainText(
      locale === 'es' ? 'Esta es una presentación pública' : 'This is a public introduction'
    )
    await expect(page.locator('form')).toHaveCount(0)
    await expect(page.locator('.join-note')).toHaveCount(0)
    const gallery = page.locator('.council-gallery')

    await expect(gallery.locator('img')).toHaveCount(2)
    await expect(gallery.getByRole('img', { name: /Fede/u })).toHaveAttribute('src', '/brand/stickers/devoto.webp')
    await expect(gallery.getByRole('img', { name: /Lito/u })).toHaveAttribute('src', '/brand/stickers/diablito.webp')
  })

  for (const [index, plan] of plans.entries()) {
    test(`${locale} preview and copy ${plan[locale].name} without sending it`, async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: (value: string) => {
              document.body.dataset.draft = value

              return Promise.resolve()
            }
          }
        })
      })
      await page.goto(pagePath(locale, 'events'))
      const panel = page.locator('.message').nth(index)

      await panel.locator('summary').press('Enter')
      await expect(panel.locator('blockquote')).toHaveText(plan[locale].message)
      await panel.getByRole('button').click()
      await expect(panel.getByRole('button')).toHaveAccessibleName(copy[locale].copied)
      await expect(page.locator('body')).toHaveAttribute('data-draft', plan[locale].message)
    })
  }

  test(`${locale} can select the message when clipboard access is denied`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('Clipboard denied')) }
      })
    })
    await page.goto(pagePath(locale, 'events'))
    const panel = page.locator('.message').first()

    await panel.locator('summary').press('Enter')
    await panel.getByRole('button', { name: copy[locale].copyMessage }).press('Enter')
    const message = panel.getByRole('textbox', { name: copy[locale].manual })

    await expect(message).toBeVisible()
    await expect(message).not.toBeEditable()
    await expect(message).toHaveValue(plans[0][locale].message)
  })

  test(`${locale} filters event ideas by pointer and keyboard`, async ({ page }) => {
    await page.goto(pagePath(locale, 'events'))
    await expect(page.locator('.event-status')).toContainText(copy[locale].eventStatus)
    await expect(page.locator('.plans article')).toHaveCount(3)
    await expect(page.locator('#archivo')).not.toHaveAttribute('open', '')
    await page.locator('#archivo summary').press('Enter')
    await expect(page.locator('[data-ui-tabs]')).toHaveAttribute('data-ui-bound', 'true')
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(11)
    const outside = page.getByRole('tab', { name: copy[locale].filters[1], exact: true })

    await outside.click()
    await expect(outside).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(3)
    await expect(page.getByRole('tabpanel')).toContainText(locale === 'es' ? 'Caminatas' : 'Hikes')
    await expect(page.getByRole('tabpanel')).not.toContainText('Rodadas')
    await outside.press('ArrowRight')
    const city = page.getByRole('tab', { name: copy[locale].filters[2], exact: true })

    await expect(city).toBeFocused()
    await expect(city).toHaveAttribute('aria-selected', 'true')
    await expect(city).toHaveCSS('outline-style', 'solid')
    const ring = await city.evaluate(tab => {
      const style = getComputedStyle(tab)
      return {
        color: style.outlineColor,
        background: style.backgroundColor,
        inset: -Number.parseFloat(style.outlineOffset) - Number.parseFloat(style.outlineWidth),
        border: Number.parseFloat(style.borderTopWidth)
      }
    })
    expect(ring.inset).toBeGreaterThan(ring.border)
    expect(ring.color).not.toBe(ring.background)
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(4)
    await city.press('End')
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(4)
    await page.getByRole('tab', { name: copy[locale].filters[3], exact: true }).press('Home')
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(11)
  })
}

test('the sitemap pairs every public route with its translation', async ({ page, request }) => {
  const response = await request.get('/sitemap-0.xml')
  expect(response.ok()).toBe(true)
  const entries = await page.evaluate(
    xml => {
      const sitemap = new DOMParser().parseFromString(xml, 'application/xml')

      return Array.from(sitemap.querySelectorAll('url'), entry => ({
        url: entry.querySelector('loc')?.textContent,
        frequency: entry.querySelector('changefreq')?.textContent,
        links: Object.fromEntries(
          Array.from(entry.querySelectorAll('[hreflang]'), link => [
            link.getAttribute('hreflang'),
            link.getAttribute('href')
          ])
        )
      }))
    },
    await response.text()
  )

  expect(entries).toHaveLength(keys.length * locales.length)
  for (const key of keys) {
    const links = Object.fromEntries(
      locales.map(locale => [locale, `https://cult.santi020k.com${pagePath(locale, key)}`])
    )
    for (const url of Object.values(links)) {
      expect(
        entries.find(entry => entry.url === url),
        url
      ).toEqual({
        url,
        links,
        frequency: key === 'home' ? 'weekly' : 'monthly'
      })
    }
  }
})

test('unknown routes explain the error and offer a way home in both languages', async ({ page }) => {
  const response = await page.goto('/en/missing/')
  expect(response?.status()).toBe(404)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/u)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(copy.es.notFound)
  await expect(main.locator('p[lang="en"]')).toContainText(copy.en.notFound)
  await Promise.all(
    locales.map(locale =>
      expect(main.getByRole('link', { name: copy[locale].notFoundCta })).toHaveAttribute(
        'href',
        pagePath(locale, 'home')
      )
    )
  )
})

test('the retired app and individual event URLs return 404', async ({ request }) => {
  await Promise.all(
    ['/login', '/login/', '/dashboard', '/dashboard/', '/en/login/', '/eventos/cine/'].map(async route => {
      const response = await request.get(route)

      expect(response.status(), route).toBe(404)
    })
  )
})

test('mobile navigation and community pact work with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.locator('.mobile-nav > summary')

  await menu.focus()
  await menu.press('Enter')
  await expect(page.locator('.mobile-nav')).toHaveAttribute('open', '')
  await page
    .getByRole('navigation', { name: 'Navegación móvil' })
    .getByRole('link', { name: 'Gaming', exact: true })
    .click()
  await expect(page).toHaveURL('/gaming/')
  await page.goto('/')
  const rule = page.locator('.pact-rules summary').nth(1)

  await rule.focus()
  await rule.press('Enter')
  await expect(page.getByText(copy.es.rules[1][1], { exact: true })).toBeVisible()
  await rule.press('Enter')
  await expect(page.getByText(copy.es.rules[1][1], { exact: true })).toBeHidden()
})

for (const locale of locales) {
  test(`${locale} skip link is readable on focus and reaches the main content`, async ({ page }) => {
    const home = pagePath(locale, 'home')
    await page.goto(home)
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: copy[locale].skip })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    const palette = await page.locator('body').evaluate(body => {
      const { color, backgroundColor } = getComputedStyle(body)
      return { color, backgroundColor }
    })
    await expect(skip).toHaveCSS('color', palette.backgroundColor)
    await expect(skip).toHaveCSS('background-color', palette.color)
    await expect(skip).toHaveCSS('outline-color', palette.color)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${home}#main-content`)
    await expect(page.getByRole('main')).toBeFocused()
  })
}

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`public pages fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const routes = [
      '/',
      '/en/',
      '/tech/',
      '/en/tech/',
      '/rodadas/',
      '/en/rodadas/',
      '/consejo/',
      '/eventos/',
      '/en/events/'
    ]
    await Array.fromAsync(routes, route =>
      test.step(route, async () => {
        await page.goto(route)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
        expect(overflow, route).toBe(false)
      })
    )
  })
}

for (const route of ['/', '/en/tech/', '/rodadas/', '/en/rodadas/', '/en/events/']) {
  test(`${route} remains readable with large text and reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    await page.addStyleTag({ content: 'html { font-size: 200%; }' })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)

    expect(overflow, route).toBe(false)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.locator('html').evaluate(element => getComputedStyle(element).scrollBehavior)).toBe('auto')
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('event ideas and sticker downloads remain available', async ({ page }) => {
    await page.goto('/eventos/')
    await page.locator('.message summary').first().click()
    await expect(page.locator('.message blockquote').first()).toBeVisible()
    const copyButtons = page.locator('[data-ui-copy-button]')

    await expect(copyButtons).toHaveCount(plans.length)
    await expect(copyButtons.first()).toBeHidden()
    await page.locator('#archivo summary').click()
    await expect(page.locator('#panel-all article')).toHaveCount(11)
    await page.locator('.language-link').click()
    await expect(page).toHaveURL('/en/events/')
    await page.goto('/#stickers')
    const guide = page.getByRole('list', { name: copy.es.packGuide })
    await expect(guide.getByRole('link', { name: /iPhone/u })).toBeVisible()
    await guide.getByRole('link', { name: 'El Consejo' }).click()
    await expect(page.locator('#stickers-el-consejo')).toBeInViewport()
    await page.locator('.sticker-extra > summary').click()
    const sticker = page.getByRole('link', { name: 'Descargar sticker · El Consejo · ¡De una!' })
    await expect(sticker).toBeVisible()
    await expect(sticker).toHaveAttribute('download', 'el-culto-de-una.webp')
  })
})

for (const locale of locales) {
  test(`${locale} restores Rodadas as a permanent group with working artwork`, async ({ page, request }) => {
    await page.goto(pagePath(locale, 'rodadas'))
    await expect(page.locator('.group-hero')).toContainText(locale === 'es' ? 'carros y motos' : 'car and motorcycle')
    await expect(page.locator('.group-note')).toContainText(
      locale === 'es' ? 'todavía no hay una fecha anunciada' : 'no date has been announced'
    )
    const image = page.locator('.group-poster img')

    const imageLoaded = () => image.evaluate((element: HTMLImageElement) => element.naturalWidth > 0)

    await expect.poll(imageLoaded).toBe(true)
    expect((await request.get('/brand/downloads/the-cult-rodadas-grupo.png')).ok()).toBe(true)
    await expect(page.locator('.join-note')).toBeVisible()
  })
}
