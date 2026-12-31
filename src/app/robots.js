import { siteConfig } from '../seo.mjs'

export const dynamic = 'force-static'

export default function robots() {
  const { publish, base } = siteConfig()
  return publish
    ? { rules: { userAgent: '*', allow: '/' }, sitemap: new URL('/sitemap.xml', base).href }
    : { rules: { userAgent: '*', disallow: '/' } }
}
