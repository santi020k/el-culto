// The cuffs and the finger creases are open cutouts in every colorway.
function place(d, x, y, scale, angle, mirror, ink) {
  return `<path fill="${ink}" fill-rule="evenodd" transform="translate(${x} ${y}) rotate(${angle}) scale(${mirror ? -scale : scale} ${scale})" d="${d}"/>`
}

const relaxed = `M45 -32Q19 -43 -3 -35
  Q-36 -51 -47 -35Q-54 -24 -41 -17L-68 -3
  C-85 8 -77 25 -64 25C-65 38 -48 47 -35 39
  Q-25 56 -3 47Q28 36 49 23Q55 -6 45 -32Z
  M-60 19Q-47 -3 -19 0Q-37 7 -49 19Z
  M-33 33Q-24 15 -1 17Q-18 25 -20 33Z`

export const resting = (ink, x, y, scale, angle) => place(relaxed, x, y, scale, angle, false, ink)

// Three fingers and a thumb. Open gloves pivot at the wrist, grips at the prop.
export const wavePath = `M-36 -9Q-41 -20 -62 -37
  C-89 -59 -69 -79 -51 -66L-37 -55L-48 -93
  C-56 -120 -26 -126 -20 -105L-11 -78L-13 -119
  C-14 -145 18 -145 18 -120L18 -80L28 -104
  C38 -128 65 -113 58 -91L47 -55Q45 -27 31 -11Q1 2 -36 -9Z
  M-35 -53Q-3 -67 9 -38Q-6 -51 -35 -43Z`

// A thumb curls across the top. Two short scoops separate the three bent fingers.
export const gripPath = `M-45 -10C-44 -26 -30 -43 -14 -43
  Q5 -50 33 -39Q48 -32 39 -14
  C53 -10 54 8 42 15Q46 36 23 42
  Q-16 50 -38 27Q-49 9 -45 -10Z
  M-35 -16C-16 -47 10 -37 13 -23Q16 -7 0 -5Q8 -25 -9 -27Q-21 -28 -35 -16Z
  M39 -14Q25 -15 11 1Q24 -6 40 -4Z
  M42 15Q18 6 6 21Q24 15 36 22Z`

export const wave = (ink, x, y, scale = 1, angle = 0, mirror = false) =>
  place(wavePath, x, y, scale, angle, mirror, ink)
export const grip = (ink, x, y, scale = 1, angle = 0, mirror = false) =>
  place(gripPath, x, y, scale, angle, mirror, ink)
