import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

import { cream, group, ink, name, poses, rect, svg } from '../../../packages/brand-kit/artwork.mjs'

const width = 960
const height = 400
const steps = 12
const pairs = [
  ['devoto', 'diablito'],
  ['cafe', 'gaming'],
  ['pregon', 'fiesta']
]

// A print flipbook for the kit. The website always uses static illustrations.
const frames = await Array.fromAsync({ length: pairs.length * steps }, (_, frame) => {
  const index = Math.floor(frame / steps)
  const pair = pairs[index]
  const step = frame % steps
  const pop = (side, lag) => {
    const t = Math.min(1, Math.max(0, (step - lag) / 9))
    const arc = Math.sin(t * Math.PI)
    const current = t < 0.5 ? pair : pairs[(index + 1) % pairs.length]
    const art = poses[current[side]]()

    return group(
      150 + 660 * side,
      210 - 42 * arc,
      0.33,
      `<g transform="rotate(${(side === 0 ? 1 : -1) * 12 * arc})">${art}</g>`
    )
  }

  const scene = rect(0, 0, width, height, cream) + pop(0, 0) + group(480, 200, 0.394, name(ink)) + pop(1, 2)

  return sharp(Buffer.from(svg(width, height, scene)))
    .removeAlpha()
    .raw()
    .toBuffer()
})

await sharp(Buffer.concat(frames), {
  raw: { width, height: height * frames.length, pageHeight: height, channels: 3 }
})
  .gif({ loop: 0, delay: frames.map((_, index) => (index % steps === 0 ? 1450 : 45)), dither: 0, colours: 96 })
  .toFile(fileURLToPath(new URL('../../../docs/assets/brand/el-culto.gif', import.meta.url)))
