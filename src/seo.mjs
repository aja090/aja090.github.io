import { allPaths, profile } from './content/routes.mjs'

// Only a release build is allowed to advertise URLs to search engines.
export function siteConfig(
  origin = process.env.PORTFOLIO_ORIGIN,
  enabled = process.env.PORTFOLIO_PUBLIC === 'true',
) {
  const base = new URL(origin || 'http://127.0.0.1:3000')
  if (
    enabled &&
    (!origin ||
      base.protocol !== 'https:' ||
      base.pathname !== '/' ||
      base.username ||
      base.password ||
      base.search ||
      base.hash ||
      ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
  ) {
    throw new Error('Set PORTFOLIO_ORIGIN to the public HTTPS origin before enabling indexing.')
  }
  return { base, publish: enabled, configured: Boolean(origin) }
}

export function pageLinks(page, ar, base) {
  const path = page ? page + '/' : ''
  const en = new URL('/' + path, base).href
  const arabic = new URL('/ar/' + path, base).href
  return { canonical: ar ? arabic : en, languages: { en, ar: arabic, 'x-default': en } }
}

export function sitemapEntries(config) {
  if (!config.publish) return []
  return allPaths.map((route) => {
    const ar = route === 'ar' || route.startsWith('ar/')
    const page = ar ? route.slice(3) : route
    const { canonical, languages } = pageLinks(page, ar, config.base)
    return { url: canonical, alternates: { languages } }
  })
}

export function profileData({ page, ar }, config) {
  if (!config.publish || (page && page !== 'about')) return null
  const id = config.base.origin + '/#aseel'
  const { canonical } = pageLinks(page, ar, config.base)
  const name = ar ? 'أصيل السلماسي' : 'Aseel Alsalmasi'
  const person = {
    '@type': 'Person',
    '@id': id,
    name,
    alternateName: [ar ? 'Aseel Alsalmasi' : 'أصيل السلماسي', 'Aseel', 'أصيل', 'اصيل السلماسي'],
    givenName: ar ? 'أصيل' : 'Aseel',
    familyName: ar ? 'السلماسي' : 'Alsalmasi',
    knowsAbout: ar
      ? [
          'تصميم المنتجات الرقمية',
          'تصميم واجهات المستخدم',
          'تجربة المستخدم',
          'أنظمة التصميم',
          'تصميم الحركة',
          'النماذج التفاعلية',
          'تصميم لوحات التحكّم',
        ]
      : [
          'Product Design',
          'UI/UX Design',
          'Design Systems',
          'Interaction Design',
          'Motion Design',
          'Prototyping',
          'Dashboard Design',
        ],
    jobTitle: 'Product Designer',
    url: pageLinks('about', ar, config.base).canonical,
    image: new URL('/media/responsive/portrait-1076.webp', config.base).href,
    sameAs: [profile.linkedin, profile.github],
  }
  return {
    '@context': 'https://schema.org',
    '@type': page === 'about' ? 'ProfilePage' : 'WebSite',
    url: canonical,
    name,
    inLanguage: ar ? 'ar' : 'en',
    [page === 'about' ? 'mainEntity' : 'author']: person,
  }
}
