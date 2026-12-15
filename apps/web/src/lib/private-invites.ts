/** Detect invitation/contact links without returning their private tokens. */
export const containsPrivateInvite = (content: string): boolean => {
  let normalized = content

  for (let pass = 0; pass < 3; pass += 1) {
    normalized = normalized
      .replace(/\\\//gu, '/')
      .replace(
        /\\u([\da-f]{4})|\\x([\da-f]{2})/giu,
        (_match: string, unicode: string | undefined, hex: string | undefined) =>
          String.fromCharCode(Number.parseInt(unicode ?? hex ?? '', 16))
      )
      .replace(/(?:%[\da-f]{2})+/giu, encoded => {
        try {
          return decodeURIComponent(encoded)
        } catch {
          return encoded
        }
      })
      .replace(/&#(x[\da-f]+|\d+);?/giu, (match: string, entity: string) => {
        const value =
          entity.startsWith('x') || entity.startsWith('X')
            ? Number.parseInt(entity.slice(1), 16)
            : Number.parseInt(entity, 10)

        return value <= 0x10ffff ? String.fromCodePoint(value) : match
      })
      .replace(/&sol;/giu, '/')
      .replace(/&colon;/giu, ':')
      .replace(/&period;/giu, '.')
      .replace(/&amp;/giu, '&')
  }

  const destinations = [
    /chat\.whatsapp\.com\/[\da-z_-]+/iu,
    /wa\.me\/[\da-z_/?=&%+-]+/iu,
    /(?:api\.)?whatsapp\.com\/(?:invite|channel)\/[\da-z_-]+/iu,
    /(?:api\.)?whatsapp\.com\/send\?[^\s"'<>]*phone=/iu,
    /whatsapp:(?:\/\/)?(?:chat|send)\?[^\s"'<>]*(?:code|phone)=/iu
  ]

  return destinations.some(pattern => pattern.test(normalized))
}
