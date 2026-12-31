import { createContext, useContext } from 'react'
import Link from 'next/link'
import previews from './content/previews.json'
import { pages } from './content/routes.mjs'
export const Site = createContext({})
export const useSite = () => useContext(Site)
export function siteData(ar, page, root) {
  const t = (en, arabic) => (ar ? arabic : en)
  const url = (route, arabic = ar) =>
    root + (arabic ? 'ar/' : '') + (route ? route + '/' : '') + (root === '/' ? '' : 'index.html')
  return {
    ar,
    page,
    root,
    t,
    url,
    asset: (file) => root + 'media/' + file,
    label: (key) => pages[key][Number(ar)],
  }
}
export function Go({ to = '', arabic, children, hash = '', ...rest }) {
  const { url, label, ar } = useSite()
  return (
    <Link
      prefetch={false}
      data-route={to}
      data-destination={pages[to]?.[Number(arabic ?? ar)]}
      href={url(to, arabic) + hash}
      {...rest}
    >
      {children ?? label(to)}
    </Link>
  )
}
export function Img({ file, alt = '', loading = 'lazy', preview = false, ...rest }) {
  const { asset } = useSite()
  const scene = file === 'studio/portrait.png' ? 'portrait' : file === 'villa.png' ? 'villa' : null
  if (scene) {
    const avatar = scene === 'portrait' && !rest.className
    const widths = scene === 'portrait' ? (avatar ? [128] : [520, 800, 1076]) : [420, 800, 1373]
    const at = (w) => asset('responsive/' + scene + '-' + w + '.webp')
    const sizes = avatar
      ? '76px'
      : scene === 'portrait'
        ? '(max-width:700px) 95vw, (max-width:1024px) 58vw, 64vh'
        : rest.className === 'estate'
          ? '(max-width:700px) 50vw, 26vw'
          : '(max-width:700px) 80vw, 39vw'
    return (
      <img
        loading={loading}
        decoding="async"
        draggable="false"
        srcSet={widths.map((w) => at(w) + ' ' + w + 'w').join(', ')}
        sizes={sizes}
        src={at(widths[widths.length - 1])}
        alt={alt}
        {...rest}
      />
    )
  }
  // Show the decision in the original mockups without the repeated placeholder rows.
  const singleExample =
    file === 'studio/baity7.webp' ? 'oneReservation' : file === 'farm.png' ? 'oneFarm' : undefined
  // Only small UI surfaces opt into downsized previews. Galleries keep the originals.
  const candidates = preview && previews[file]
  const sources = candidates
    ? {
        srcSet: candidates.map(([width, source]) => asset(source) + ' ' + width + 'w').join(', '),
        sizes: typeof preview === 'string' ? preview : '(max-width: 740px) 32vw, 22vw',
      }
    : {}
  return (
    <img
      data-example={singleExample}
      decoding="async"
      loading={loading}
      draggable="false"
      {...sources}
      src={asset(file)}
      alt={alt}
      {...rest}
    />
  )
}
export const markPath =
  'M5 78Q.4 78 2.7 73.6L39 9Q43 2 51 2H66Q71 2 72.6 7L98 74Q99.6 78 95 78H65.5L58 54.5L74 58L45.8 23L32 66L46 58L51.8 78Z'
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 100 80" fill="currentColor" aria-hidden>
      <path d={markPath} />
      <path className="pointer" d="M45.8 23 74 58 58 54.5 65.5 78 51.8 78 46 58 32 66Z" />
    </svg>
  )
}
const paths = {
  arrow: 'M3 3l17 17m0-15v15H5',
  down: 'M12 3v17M5 13l7 7 7-7',
  plus: 'M5 12H19M12 5V19',
  minus: 'M5 12H19',
  x: 'M5 5L19 19M19 5L5 19',
  copy: 'M8 8h12v13H8zM15 5V3H3v13h2',
  check: 'M4 12l5 5L20 6',
  menu: 'M2 8H22M2 16H22',
  mail: 'M2 5h20v14H2z M2 6l10 8L22 6',
  sun: 'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M19 5L17.5 6.5M6.5 17.5L5 19M17 12a5 5 0 11-10 0 5 5 0 1110 0',
  moon: 'M20.8 14A9 9 0 1110 3.2 7.8 7.8 0 0020.8 14Z',
  wa: 'M3 21.3l1.4-5.1a9.5 9.5 0 1 1 3.5 3.6Z',
  bag: 'M4 7H20L21 21H3ZM8 9V6A4 4 0 0 1 16 6V9',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1114 0Zm-2 5 6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  back: 'M3 4v6h6M3.5 10a9 9 0 118 11',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  list: 'M3 5H21M3 12H21M3 19H21',
  heart: 'M12 21C-9 7 8-2 12 7C16-2 33 7 12 21Z',
}
export function Icon({ name, sz = 22, ...props }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width={sz}
      height={sz}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d={paths[name]} />
      {name === 'wa' && (
        <path
          stroke="none"
          fill="currentColor"
          d="M8.2 6.8c.6-.4 1.3-.3 1.5.2l1 2.4c.3.6-.7 1.5-1.1 1.9.9 1.6 2.1 2.8 3.9 3.3l1.3-1.5c.3-.2.6-.2 1-.05l2 1c.6.3.5 1.1.1 1.9-1.75 4.25-14-4.65-9.7-9.15Z"
        />
      )}
    </svg>
  )
}
export function Head({ kicker, heading, children }) {
  return (
    <header className="pageHead wrap">
      <div className="kicker">{kicker}</div>
      <h1>{heading}</h1>
      {children && <p>{children}</p>}
    </header>
  )
}
export function Device({ file, alt, priority = false, children }) {
  return (
    <div className="device">
      {file ? <Img file={file} alt={alt} loading={priority ? 'eager' : 'lazy'} /> : children}
    </div>
  )
}
