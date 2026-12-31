// Validate the static site locally. Never uploads or changes the published site.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { allPaths, cvFile } from '../src/content/routes.mjs'
import { siteConfig } from '../src/seo.mjs'

const { base, publish } = siteConfig()
const read = (path) => readFileSync(join('out', path), 'utf8')
const problems = []
const verify = (ok, msg) => {
  if (!ok) problems.push(msg)
}
const isPublic = process.argv.includes('--public')
verify(isPublic === publish, 'Review the release mode and PORTFOLIO_PUBLIC before building.')
const robots = read('robots.txt')
const sitemap = read('sitemap.xml')
const documents = new Set()
const cvPath = join('out', 'media', 'cv', cvFile)
const cv = readFileSync(cvPath).toString('latin1')
verify(
  cv.includes('(' + base.href + ')'),
  'Rebuild the English CV with the same PORTFOLIO_ORIGIN as the website.',
)
if (isPublic) {
  verify(!cv.includes('127.0.0.1') && !cv.includes('localhost'), 'The CV still uses the local preview.')
  verify(!/^Disallow:\s*\/$/im.test(robots), 'Public robots.txt blocks indexing.')
  verify(robots.includes(base.href + 'sitemap.xml'), 'The sitemap must be listed in robots.txt.')
} else {
  verify(/^Disallow:\s*\/$/im.test(robots), 'Private preview must block indexing.')
}
for (const path of allPaths) {
  const html = read(join(path, 'index.html'))
  const expected = base.href + (path ? path + '/' : '')
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  const ar = /^ar(\/|$)/.test(path)
  verify(title && !documents.has(title), 'Title missing or duplicated on ' + expected)
  documents.add(title)
  verify(
    html.includes('lang="' + (ar ? 'ar' : 'en') + '"') &&
      html.includes('dir="' + (ar ? 'rtl' : 'ltr') + '"'),
    'Incorrect language on ' + expected,
  )
  verify(html.includes('/media/cv/' + cvFile), 'CV link missing on ' + expected)
  const noindex = /<meta [^>]*name="robots"[^>]*noindex/.test(html)
  verify(noindex !== isPublic, 'Check robots metadata on ' + expected)
  if (isPublic) {
    verify(sitemap.includes('<loc>' + expected + '</loc>'), 'Missing from sitemap ' + expected)
    verify(html.includes('rel="canonical" href="' + expected + '"'), 'Missing canonical ' + expected)
    verify(!/https?:\/\/(localhost|127\.0\.0\.1)/.test(html), 'Local link in ' + expected)
    for (const lang of ['ar', 'en', 'x-default']) {
      verify(
        html.toLowerCase().includes('hreflang="' + lang + '"'),
        'Missing ' + lang + ' link on ' + expected,
      )
    }
  }
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (href.startsWith('//')) continue
    verify(
      existsSync(join('out', decodeURIComponent(href), href.endsWith('/') ? 'index.html' : '')),
      'Missing file ' + href,
    )
  }
}
if (problems.length) {
  for (const problem of new Set(problems)) console.error(problem)
  process.exitCode = 1
} else {
  console.log(
    'Checked ' +
      documents.size +
      ' pages, local links, robots, titles and English CV for ' +
      (isPublic ? base.href : 'private preview'),
  )
}
