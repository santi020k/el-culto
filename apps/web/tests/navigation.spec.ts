import { expect, test } from '@playwright/test'

import { copy, groups, pagePath } from '../src/content'

for (const locale of ['es', 'en'] as const) {
  test(`${locale} desktop navigation shows location and supports keyboard dismissal`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(pagePath(locale, 'tech'))
    const navigation = page.getByRole('navigation', { name: copy[locale].navigation.main, exact: true })
    const menu = navigation.locator('details')
    const trigger = menu.locator('summary')

    await expect(trigger).toContainText('Tech')
    await trigger.focus()
    await trigger.press('Enter')
    await expect(menu.getByRole('link', { name: 'Tech', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(menu.getByRole('link', { name: /El Consejo/u })).toContainText(copy[locale].navigation.private)
    await trigger.press('Tab')
    await expect(menu.getByRole('link', { name: 'Tech', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).not.toHaveAttribute('open', '')
    await expect(trigger).toBeFocused()
    await trigger.press('Enter')
    await menu.getByRole('link', { name: 'Gaming', exact: true }).click()
    await expect(page).toHaveURL(pagePath(locale, 'gaming'))
    await navigation.getByRole('link', { name: copy[locale].navigation.events, exact: true }).click()
    await expect(page).toHaveURL(pagePath(locale, 'events'))
    await expect(navigation.getByRole('link', { name: copy[locale].navigation.events, exact: true })).toHaveAttribute(
      'aria-current',
      'page'
    )
    await navigation.getByRole('link', { name: copy[locale].home, exact: true }).click()
    await expect(page).toHaveURL(pagePath(locale, 'home'))
  })
}

test('mobile menu dismisses with Escape, outside clicks, and focus leaving', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.locator('.mobile-nav')
  const trigger = menu.locator('summary')

  await trigger.focus()
  await trigger.press('Enter')
  await page.keyboard.press('Escape')
  await expect(menu).not.toHaveAttribute('open', '')
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await trigger.press('Shift+Tab')
  await expect(page.locator('.language-link')).toBeFocused()
  await expect(menu).not.toHaveAttribute('open', '')
  await trigger.click()
  await page.mouse.click(5, 200)
  await expect(menu).not.toHaveAttribute('open', '')
  await trigger.click()
  await menu.getByRole('link', { name: 'Todos los grupos' }).click()
  await expect(page).toHaveURL('/#grupos')
  await expect(menu).not.toHaveAttribute('open', '')
  await expect(page.locator('#grupos')).toBeFocused()
})

test('navigation remains reachable while scrolling and does not cover anchor content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('.hero-copy .primary-action').click()
  await expect(page).toHaveURL('/#grupos')
  const header = await page.locator('.site-header').boundingBox()
  const section = await page.locator('#grupos').boundingBox()

  expect(header?.y).toBe(0)
  expect(section?.y).toBeGreaterThanOrEqual(header?.height ?? 0)
})

test('navigation stays on screen with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 901, height: 900 })
  await page.goto('/')
  await page.locator('.group-menu > summary').press('Enter')
  await page.addStyleTag({ content: 'html { font-size: 200%; }' })
  const trigger = page.locator('.mobile-nav > summary')
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await expect(page.locator('.mobile-menu-panel')).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(901)
})

test('decorative stars do not change mobile group names', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en/')
  const strip = page.getByRole('navigation', { name: copy.en.groups, exact: true })
  await Promise.all(
    groups.map(group => expect(strip.getByRole('link', { name: group.name, exact: true })).toBeVisible())
  )
})

for (const { textSize, hyphenation } of [
  { textSize: 100, hyphenation: 'auto' },
  { textSize: 200, hyphenation: 'auto' },
  { textSize: 200, hyphenation: 'none' }
]) {
  test(`short mobile screens keep the menu reachable at ${textSize}% with hyphenation ${hyphenation}`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 320, height: 480 })
    await page.goto('/en/tech/')
    await page.addStyleTag({ content: `html { font-size: ${textSize}%; } h1, h2, h3 { hyphens: ${hyphenation}; }` })
    await page.locator('.mobile-nav > summary').click()
    const menu = page.getByRole('navigation', { name: 'Mobile navigation' })

    await menu.getByRole('link', { name: /El Consejo/u }).scrollIntoViewIfNeeded()
    await expect(menu.getByRole('link', { name: /El Consejo/u })).toBeInViewport()
    const layout = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      overflowing: [...document.querySelectorAll('body *')].flatMap(element => {
        const bounds = element.getBoundingClientRect()

        return bounds.right > innerWidth + 1
          ? [{ tag: element.tagName, className: element.className, right: bounds.right, width: bounds.width }]
          : []
      })
    }))

    expect(layout.document > layout.viewport, JSON.stringify({ textSize, hyphenation, ...layout })).toBe(false)
    await menu.getByRole('link', { name: /El Consejo/u }).click()
    await expect(page).toHaveURL('/en/consejo/')
  })
}

for (const name of [copy.en.home, copy.en.navigation.events, copy.en.manifesto]) {
  test(`hiding the desktop ${name} link moves focus to the mobile menu`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/en/')
    const link = page.locator('.desktop-nav').getByRole('link', { name, exact: true })

    await link.focus()
    await expect(link).toBeFocused()
    if (name === copy.en.manifesto) {
      await page.addStyleTag({ content: 'html { font-size: 200%; }' })
    } else {
      await page.setViewportSize({ width: 390, height: 844 })
    }

    await expect(page.locator('.mobile-nav > summary')).toBeFocused()
    await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open', '')
  })
}

test('resizing after leaving desktop navigation preserves focus in the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await page.locator('.desktop-nav').getByRole('link', { name: copy.es.home, exact: true }).focus()
  const action = page.locator('.hero-copy .primary-action')

  await action.focus()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.mobile-nav > summary')).toBeVisible()
  await expect(action).toBeFocused()
})

test('resizing closes the hidden menu and keeps keyboard focus in navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/tech/')
  await page.locator('.group-menu > summary').click()
  await page.locator('.group-menu a').first().focus()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.group-menu')).not.toHaveAttribute('open', '')
  await expect(page.locator('.mobile-nav > summary')).toBeFocused()
  await page.locator('.mobile-nav > summary').press('Enter')
  await expect(page.locator('.mobile-nav')).toHaveAttribute('open', '')
  await page.setViewportSize({ width: 1440, height: 1000 })
  await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open', '')
  await expect(page.locator('.group-menu > summary')).toBeFocused()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('following a menu link leaves the destination uncovered', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const menu = page.locator('.mobile-nav')
    await menu.locator('summary').click()
    await menu.getByRole('link', { name: copy.es.manifesto }).click()
    await expect(page).toHaveURL('/#pacto')
    await expect(page.locator('#pact-title')).toBeInViewport()
    await expect(menu.locator('nav')).not.toBeInViewport()
  })
  for (const width of [1440, 390]) {
    test(`navigation works at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/')
      const menu = page.locator(width === 390 ? '.mobile-nav' : '.group-menu')

      await menu.locator('summary').click()
      await menu.getByRole('link', { name: 'Tech', exact: true }).click()
      await expect(page).toHaveURL('/tech/')
    })
  }
})
