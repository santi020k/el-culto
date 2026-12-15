export const siteConfig = {
  domain: 'cult.santi020k.com',
  name: 'El Culto',
  url: import.meta.env.SITE_URL ?? import.meta.env.PUBLIC_SITE_URL ?? 'https://cult.santi020k.com',
  locale: {
    default: 'es',
    locales: ['es', 'en']
  }
} as const
