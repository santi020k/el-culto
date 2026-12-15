import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { generate } from '@santi020k/og'
import { strFromU8, unzipSync } from 'fflate'
import sharp from 'sharp'

import {
  avatars,
  cream,
  ink,
  logos,
  mascots,
  poses,
  rect,
  red,
  svg as renderSvg
} from '../../../packages/brand-kit/artwork.mjs'
import { convertible, typing } from '../../../packages/brand-kit/drawings/group-avatars.mjs'
import { groups, stickerSets } from '../src/content.ts'

import { prepareBrandOutput } from './generate-brand-assets.mjs'
import socialCards from './generate-og-images.mjs'
import { renderProfile } from './generate-whatsapp-avatars.mjs'

const kit = new URL('../../../packages/brand-kit/', import.meta.url)
const readAsset = file => readFile(new URL(file, kit))

const checkCutout = async (image, file) => {
  const {
    data,
    info: { width, height }
  } = await image.extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  let border = Number.POSITIVE_INFINITY
  let visible = 0

  for (let index = 0; index < data.length; index++) {
    if (!data[index]) continue

    const x = index % width
    const y = Math.floor(index / width)

    border = Math.min(border, x, y, width - x - 1, height - y - 1)

    visible += data[index] / 255
  }

  assert.ok(border >= Math.min(width, height) * 0.02, `${file} needs a clear transparent border`)

  assert.ok(visible > width * height * 0.2, `${file} is blank or too small in its frame`)

  return { width, height, alpha: data }
}

const readRgbPng = async (file, width, height) => {
  const buffer = await readAsset(file)
  const image = await sharp(buffer).metadata()

  assert.deepEqual([image.format, image.width, image.height, image.channels], ['png', width, height, 3], file)

  return buffer
}

test('only retired generated assets are removed after a successful build', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'cult-brand-'))
  context.after(() => rm(directory, { recursive: true, force: true }))

  const current = [
    ['web', 'logo.svg'],
    ['downloads', 'the-cult-tech.png'],
    ['stickers', 'cafe.webp'],
    ['stickers/packs', 'el-duo.wastickers']
  ]
  const retired = [
    'web/old.svg',
    'web/the-cult-cine-hero.webp',
    'downloads/the-cult-cine.png',
    'stickers/bob.webp',
    'stickers/packs/old.wastickers'
  ]
  const preserved = [...current.map(parts => join(...parts)), 'web/notes.txt', 'originals/source.png']

  await prepareBrandOutput(directory)
  await mkdir(join(directory, 'originals'))
  await Promise.all([...retired, ...preserved].map(file => writeFile(join(directory, file), 'asset')))

  const { output, removeRetired } = await prepareBrandOutput(directory)
  for (const [folder, file] of current) assert.equal(output(folder, file), join(directory, folder, file))
  assert.equal(await readFile(join(directory, 'stickers/bob.webp'), 'utf8'), 'asset')
  await removeRetired()

  await Promise.all(retired.map(file => assert.rejects(readFile(join(directory, file)), { code: 'ENOENT' })))
  await Promise.all(preserved.map(file => readFile(join(directory, file))))
})

test('brand cleanup refuses to follow a linked output directory', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'cult-linked-brand-'))
  context.after(() => rm(directory, { recursive: true, force: true }))

  await mkdir(join(directory, 'originals'))
  await symlink('originals', join(directory, 'downloads'), 'dir')
  await assert.rejects(prepareBrandOutput(directory), /Expected a brand output directory/u)
})

test('a fresh render reproduces the published social card URLs and metadata', async context => {
  const stagingDirectory = await mkdtemp(join(tmpdir(), 'cult-social-'))
  context.after(() => rm(stagingDirectory, { recursive: true, force: true }))
  // The CLI includes the config source in every card fingerprint.
  const configFingerprint = await readFile(new URL('./generate-og-images.mjs', import.meta.url), 'utf8')
  await generate(socialCards, { configFingerprint, stagingDirectory })

  const rendered = await readFile(join(stagingDirectory, 'route-manifest.json'), 'utf8')
  const published = await readFile(new URL('../public/og/manifest.json', import.meta.url), 'utf8')
  assert.equal(published, rendered, 'Regenerate the social cards with pnpm run generate:brand')
})

test('the distributed logos and browser icon match the source artwork', async () => {
  await Promise.all(
    Object.entries(logos).map(async ([file, svg]) => {
      const published = await readFile(new URL(`logo/${file}`, kit), 'utf8')

      assert.equal(published, svg, `Regenerate ${file} with pnpm run generate:brand`)
    })
  )

  assert.equal(await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8'), logos['favicon.svg'])
})

test('both versions of the C and spark have the same square frame and silhouette', async () => {
  const [light, dark] = await Promise.all(
    ['mark.svg', 'mark-dark.svg'].map(async file => {
      const image = sharp(await readAsset(`logo/${file}`))
      const { width, height, alpha } = await checkCutout(image, file)

      assert.equal(width, height, file)
      return alpha
    })
  )

  assert.ok(light.equals(dark))
})

test('the eight poses and both duo compositions match the drawings and fit their frames', async () => {
  const files = Object.keys(poses).map(key => `${key}.svg`)

  assert.equal(files.length, 8)

  await Array.fromAsync([...files, 'duo.svg', 'duo-logo.svg'], async file => {
    const published = await readAsset(`mascots/${file}`)

    assert.ok(published.toString() === mascots[file], `Regenerate ${file} with pnpm run generate:brand`)

    await checkCutout(sharp(published), file)
  })
})

test('the artwork and bilingual sticker captions identify the same mascots', () => {
  const duo = stickerSets.find(set => set.id === 'el-duo')
  assert.ok(duo)
  assert.match(duo.title, /Fede y Lito/u)
  for (const { id, es, en } of duo.poses) {
    const character = ['diablito', 'gaming', 'fiesta', 'poker'].includes(id) ? 'Lito' : 'Fede'
    const drawing = mascots[`${id}.svg`]
    assert.ok(drawing.includes(`aria-label="${character}`), id)
    assert.ok(drawing.includes(`<title>${character}`), id)
    assert.ok(es.includes(character) && en.includes(character), id)
  }
  for (const file of ['duo.svg', 'duo-logo.svg']) {
    assert.match(mascots[file], /aria-label="[^"]*Fede y Lito"/u)
  }
})

test('all packs include their cover and the ordered, transparent stickers from the brand kit', async () => {
  const ids = new Set()

  assert.deepEqual(
    stickerSets.map(set => set.poses.length),
    [8, 28, 8]
  )

  await Array.fromAsync(stickerSets, async set => {
    const folder = `stickers/${set.id}`
    const entries = unzipSync(await readAsset(`${folder}/${set.id}.wastickers`))
    const cover = entries['cover.png']
    const icon = await sharp(cover).metadata()

    assert.equal(Object.keys(entries).length, set.poses.length + 3)
    assert.equal(strFromU8(entries['title.txt']), set.title)
    assert.equal(strFromU8(entries['author.txt']), 'El Culto')
    assert.deepEqual([icon.format, icon.width, icon.height], ['png', 96, 96])
    assert.ok(cover.length < 50_000 && (await readAsset(`${folder}/cover.png`)).equals(cover))

    await Array.fromAsync(set.poses, async ({ id }, index) => {
      const number = String(index + 1)
      const bytes = entries[`${number.padStart(3, '0')}.webp`]
      const image = sharp(bytes)
      const { format, width, height, hasAlpha } = await image.metadata()

      assert.ok(!ids.has(id), `Duplicate sticker path: ${id}`)
      ids.add(id)
      assert.ok(bytes.length < 100_000, id)
      assert.deepEqual([format, width, height, hasAlpha], ['webp', 512, 512, true], id)
      await checkCutout(image, id)

      if (set.id === 'el-duo') {
        assert.ok((await readAsset(`stickers/${id}.webp`)).equals(bytes), id)
      } else {
        const svg = await readAsset(`${folder}/svg/${number.padStart(2, '0')}-${id}.svg`)
        const expected = await sharp(svg, { density: 216 }).resize(512).extractChannel('alpha').raw().toBuffer()
        const actual = await sharp(bytes).extractChannel('alpha').raw().toBuffer()

        assert.ok(expected.equals(actual), `Regenerate ${id} with pnpm run generate:brand`)
      }
    })
  })
})

test('the Council add-on contains only the eight new reactions with its own name and tray icon', async () => {
  const { extra, poses: reactions } = stickerSets[1]
  const folder = 'stickers/el-consejo'
  const full = unzipSync(await readAsset(`${folder}/el-consejo.wastickers`))
  const update = unzipSync(await readAsset(`${folder}/${extra.file}`))

  assert.equal(extra.start, 20)
  assert.equal(reactions[extra.start].id, 'invoco-al-consejo')
  assert.equal(Object.keys(update).length, 11)
  assert.equal(strFromU8(update['title.txt']), extra.title)
  assert.notEqual(extra.title, strFromU8(full['title.txt']))
  assert.deepEqual(update['author.txt'], full['author.txt'])
  const cover = update['cover.png']
  const { format, width, height } = await sharp(cover).metadata()
  assert.deepEqual([format, width, height], ['png', 96, 96])
  assert.notDeepEqual(cover, full['cover.png'])
  assert.ok(cover.length < 50_000 && (await readAsset(`${folder}/cover-extra.png`)).equals(cover))
  for (const [index, pose] of reactions.slice(extra.start).entries()) {
    const bytes = update[`${String(index + 1).padStart(3, '0')}.webp`]
    assert.ok(bytes, pose.id)
    assert.deepEqual(bytes, full[`${String(extra.start + index + 1).padStart(3, '0')}.webp`], pose.id)
  }
})

test('the ten avatar originals are opaque 1024px PNGs', async () => {
  assert.equal(Object.keys(avatars).length, 10)

  await Promise.all(Object.keys(avatars).map(key => readRgbPng(`avatars/the-cult-${key}.png`, 1024, 1024)))
})

const illustrationRadius = (data, { width, height, channels }) => {
  const background = data.readUIntBE(0, channels)
  let radius = 0

  for (let index = 0; index < width * height; index++) {
    if (data.readUIntBE(index * channels, channels) === background) continue

    const x = (index % width) + 0.5 - width / 2
    const y = Math.floor(index / width) + 0.5 - height / 2
    radius = Math.max(radius, Math.hypot(x, y))
  }

  return radius
}

test('WhatsApp exports keep the full illustration inside the circular crop', async () => {
  await Array.fromAsync(Object.keys(avatars), async key => {
    const profile = await renderProfile(key)
    const { width, height, channels } = await sharp(profile).metadata()
    const { data, info } = await sharp(profile).resize(640).raw().toBuffer({ resolveWithObject: true })

    assert.deepEqual([width, height, channels], [2560, 2560, 3], key)

    const radius = illustrationRadius(data, info)

    assert.ok(radius > 0 && radius < info.width * 0.48, key)
  })
})

test('Tech and Rodadas use their group illustrations instead of the retired mascot poses', async () => {
  const checkAvatar = async (key, paper, illustration) => {
    const file = `avatars/the-cult-${key}.png`
    const original = renderSvg(1024, 1024, rect(0, 0, 1024, 1024, paper) + illustration)
    const expected = await sharp(Buffer.from(original)).removeAlpha().raw().toBuffer()
    const actual = await sharp(await readAsset(file))
      .raw()
      .toBuffer()

    assert.ok(actual.equals(expected), `Regenerate ${file} with pnpm run generate:brand`)
  }

  await checkAvatar('tech', ink, typing(cream, red))
  await checkAvatar('rodadas-grupo', cream, convertible(ink, red, cream))
})

test('the community avatar uses the project icon and fits the maskable safe circle', async () => {
  const avatar = await readRgbPng('avatars/the-cult-community.png', 1024, 1024)
  const expected = await sharp(await readAsset('logo/icon.svg'))
    .removeAlpha()
    .raw()
    .toBuffer()
  const { data, info } = await sharp(avatar).raw().toBuffer({ resolveWithObject: true })

  assert.ok(expected.equals(data), 'Regenerate the community avatar with pnpm run generate:brand')

  const radius = illustrationRadius(data, info)

  assert.ok(radius > 0 && radius <= info.width * 0.4, 'The mark must fit inside the central 80% circle')
})

test('the WhatsApp guide pairs each chat with its avatar and both languages', async () => {
  const guide = (await readAsset('groups.md')).toString()
  const entries = guide.split(/^## /mu).slice(1)

  const chats = [
    { title: 'El Culto', image: 'the-cult-community' },
    { title: 'El Culto | Anuncios', image: 'the-cult-announcements' },
    ...groups.map(({ name, image }) => ({ title: `El Culto | ${name}`, image })),
    { title: 'El Culto | [Nombre del Rito]', image: 'the-cult-eventos' }
  ]

  assert.equal(entries.length, chats.length)

  await Promise.all(
    chats.map(async ({ title, image }) => {
      const entry = entries.find(section => section.startsWith(`${title}\n`))

      assert.ok(entry, title)

      assert.ok(entry.includes(`(avatars/${image}.png)`), title)

      await readAsset(`avatars/${image}.png`)

      for (const language of ['Español', 'English']) {
        const body = entry.split(`### ${language}\n`)[1]?.split('### ')[0]

        assert.ok(body, `${title} · ${language}`)

        assert.match(body.trim(), /^[^>\n]+\n\n> \S/u, `${title} · ${language}`)
      }
    })
  )
})

test('the 2027 campaign has separate Spanish and English RGB posts and stories', async () => {
  const formats = { post: 1350, story: 1920 }
  await Promise.all(
    Object.entries(formats).map(async ([format, height]) => {
      const [spanish, english] = await Promise.all([
        readRgbPng(`launch/2027/es-${format}.png`, 1080, height),
        readRgbPng(`launch/2027/en-${format}.png`, 1080, height)
      ])

      assert.ok(!spanish.equals(english), `The ${format} needs both language versions`)
    })
  )
})

test('the PNG fallback and maskable icon match the SVGs and advertised dimensions', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/site.webmanifest', import.meta.url), 'utf8'))
  const icon = manifest.icons.find(item => item.purpose.includes('maskable'))

  assert.ok(icon)

  const maskable = sharp(await readFile(new URL(`../public${icon.src}`, import.meta.url)))
  const fallback = sharp(await readFile(new URL('../public/favicon.png', import.meta.url)))
  const { width, height, hasAlpha } = await maskable.metadata()
  const tab = await fallback.metadata()

  assert.equal(hasAlpha, false)
  assert.equal(`${width}x${height}`, icon.sizes)
  assert.deepEqual([tab.width, tab.height], [64, 64])

  const appPixels = await sharp(await readAsset('logo/icon.svg'), { density: 288 })
    .resize(width)
    .removeAlpha()
    .raw()
    .toBuffer()
  const tabPixels = await sharp(await readAsset('logo/favicon.svg'), { density: 576 })
    .resize(64)
    .raw()
    .toBuffer()

  assert.ok(appPixels.equals(await maskable.raw().toBuffer()), icon.src)
  assert.ok(tabPixels.equals(await fallback.raw().toBuffer()), 'favicon.png')
})
