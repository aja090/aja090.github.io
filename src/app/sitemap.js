import { siteConfig, sitemapEntries } from '../seo.mjs'

export const dynamic = 'force-static'

export default function sitemap() {
  return sitemapEntries(siteConfig())
}
