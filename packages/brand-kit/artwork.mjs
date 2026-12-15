import { calling, coffee, picaro } from './drawings/devoto.mjs'
import { cheering, diablo, gaming } from './drawings/diablito.mjs'
import { poker, tech } from './drawings/games.mjs'
import { convertible, typing } from './drawings/group-avatars.mjs'
import { devoto as leftHead, diablo as rightHead } from './drawings/heads.mjs'
import { letters } from './drawings/letters.mjs'
import { mark } from './drawings/mark.mjs'
import { year } from './drawings/year.mjs'

export const ink = '#22160f'
export const red = '#fa401d'
export const cream = '#fff0cc'

export const svg = (
  w,
  h,
  content,
  title = 'El Culto'
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">
<title>${title}</title>
${content}
</svg>`
export const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
export const group = (x, y, s, art, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})"${c ? ` fill="${c}"` : ''}>${art}</g>`
export const name = (c = ink) => group(-768, -864, 1, letters, c)

const ground = (cx, w, c) => `<ellipse fill="${c}" cx="${cx}" cy="924" rx="${w}" ry="14"/>`

export const left = (c = ink, a = red) => group(-401, -528, 1, picaro(c, a) + ground(428, 245, c))
export const right = (c = ink, a = red) => group(-1102, -528, 1, diablo(c, a) + ground(1081, 290, c))
export const hood = (c = ink, a = red) => group(-120, -90, 1, leftHead(c, a))
export const horns = (c = ink, a = red) => group(-120, -90, 1, rightHead(c, a))
export const paired = (c = ink, a = red) => group(-321, 0, 1, left(c, a)) + group(321, 0, 1, right(c, a))
export const partners = (c = ink, a = red) => group(0, -172, 1, paired(c, a)) + group(0, 455, 1.205, name(c))

// All compositions have a central origin so the same artwork scales into any format.
const pose =
  draw =>
  (c = ink, a = red) =>
    group(-400, -430, 1, draw(c, a))
const together = (c = ink, a = red) => group(-125, 0, 1, hood(c, a)) + group(125, 0, 1, horns(c, a))
// Shift the C slightly right in a circular crop to balance its heavy left stroke.
const projectIcon = (c, a) => group(-114, -128, 1, mark(c, a))
const square = (paper, art, scale, c, a) => {
  const image = group(512, 512, scale, art(c, a))

  return svg(1024, 1024, rect(0, 0, 1024, 1024, paper) + image)
}

export const poses = {
  devoto: left,
  cafe: pose(coffee),
  pregon: pose(calling),
  tech: pose(tech),
  diablito: right,
  gaming: pose(gaming),
  fiesta: pose(cheering),
  poker: pose(poker)
}
export const logos = {
  '2027.svg': svg(760, 224, group(380, 112, 1, year())),
  'logo.svg': svg(1024, 304, group(512, 152, 1, name())),
  'logo-dark.svg': svg(1024, 304, group(512, 152, 1, name(cream))),
  'mark.svg': svg(280, 280, group(6, 12, 1, mark(ink, red))),
  'mark-dark.svg': svg(280, 280, group(6, 12, 1, mark(cream, red))),
  'hood.svg': svg(264, 200, group(132, 100, 1, hood()), 'Fede'),
  'hood-dark.svg': svg(264, 200, group(132, 100, 1, hood(cream)), 'Fede'),
  'horns.svg': svg(264, 200, group(132, 100, 1, horns()), 'Lito'),
  'seal.svg': square(cream, partners, 0.59),
  'icon.svg': square(ink, projectIcon, 2.56, cream, red),
  'favicon.svg': svg(
    288,
    288,
    `<rect width="288" height="288" rx="62" fill="${cream}"/>${group(22, 16, 1, mark(ink, red))}`
  )
}
const poseTitles = {
  devoto: 'Fede, el Devoto, guiña un ojo',
  cafe: 'Fede guarda una silla con el café listo',
  pregon: 'Fede corre con el megáfono',
  tech: 'Fede trabaja en el portátil',
  diablito: 'Lito, el Diablito, sonríe de brazos cruzados',
  gaming: 'Lito juega con el control',
  fiesta: 'Lito salta entre el confeti',
  poker: 'Lito muestra sus cartas'
}
export const mascots = {
  ...Object.fromEntries(
    Object.entries(poses).map(([key, draw]) => [
      `${key}.svg`,
      svg(828, 882, group(414, 441, 1, draw()), poseTitles[key])
    ])
  ),
  'duo.svg': svg(1440, 912, group(720, 456, 1, paired()), 'Fede y Lito'),
  'duo-logo.svg': svg(1440, 1320, group(720, 660, 1, partners()), 'El Culto · Fede y Lito')
}
// These group illustrations use the full square, independently of the sticker poses.
export const groupScenes = {
  tech: (c = ink, a = red) => group(-512, -512, 1, typing(c, a)),
  rodadas: (c = ink, a = red) => group(-512, -512, 1, convertible(c, a, cream))
}
export const avatars = {
  community: logos['icon.svg'],
  sello: logos['seal.svg'],
  announcements: square(ink, poses.pregon, 1, cream, red),
  tech: square(ink, groupScenes.tech, 1, cream, red),
  videojuegos: square(cream, poses.gaming, 1),
  poker: square(red, poses.poker, 1, ink, cream),
  general: square(red, poses.cafe, 1, ink, cream),
  'rodadas-grupo': square(cream, groupScenes.rodadas, 1),
  admin: square(ink, together, 1.82, cream, red),
  eventos: square(cream, poses.fiesta, 1)
}
