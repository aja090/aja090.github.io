import { useLayoutEffect, useState } from 'react'
import { useSite, Go, Icon } from './ui'

// Scope UI state to a particular browser history entry. Two visits to the
// same project can have different reading positions and different chapters.
export function visit() {
  const value = window.history.state?.portfolioVisit
  if (value?.path === location.pathname) return value
  if (location.protocol === 'file:') {
    try {
      const preview = JSON.parse(sessionStorage.getItem('aseel-location'))
      if (preview?.path === location.pathname) return preview
    } catch {}
  }
  return {}
}
export function remember(changes) {
  const h = window.history
  try {
    h.replaceState(
      { ...h.state, portfolioVisit: { ...visit(), path: location.pathname, ...changes } },
      '',
    )
  } catch {
    /* Some file: previews block history writes. */
  }
}
export function useVisitState(key, fallback) {
  const [value, set] = useState(fallback)
  useLayoutEffect(() => {
    const saved = visit()[key]
    if (saved != null) set(saved)
  }, [key])
  return [
    value,
    (next) => {
      set(next)
      remember({ [key]: next })
    },
  ]
}
// Only snapshot the list where this chain began, never a nested copy of history.
export function workContext(page, destination, saved) {
  if (!destination?.startsWith('work/')) return undefined
  if (page === 'work') {
    const { filter, list, y, anchor, offset, route, viewport } = saved
    return { filter, list, y, anchor, offset, route, viewport }
  }
  return page.startsWith('work/') ? saved.work : undefined
}
export function rememberPosition(frame, link) {
  const anchors = Array.from(frame.querySelectorAll('main a[data-destination]'))
  const anchor = anchors.indexOf(link)
  // Keep hover and press transforms out of the stored layout position.
  const translate = link.style.translate?.split(' ')[1] || '0'
  const dy = translate.endsWith('px') ? parseFloat(translate) || 0 : 0
  remember({
    y: Math.max(0, window.scrollY),
    anchor,
    route: link.dataset.route,
    viewport: window.innerHeight,
    offset: anchor < 0 ? 0 : Math.round(link.getBoundingClientRect().top - dy),
  })
}
export function restorePosition(frame, saved) {
  let frameId,
    cancelled = false
  const anchor = () => {
    if (saved.anchor == null || saved.anchor < 0) return null
    const links = frame.querySelectorAll('main a[data-destination]')
    const item = links[saved.anchor]
    if (!saved.route || item?.dataset.route === saved.route) return item
    return Array.from(links).find(link => link.dataset.route === saved.route)
  }
  const align = () => {
    const link = anchor()
    const offset = saved.viewport && saved.viewport !== innerHeight
      ? Math.min(innerHeight - 55, saved.offset * innerHeight / saved.viewport)
      : saved.offset
    const y = link && Number.isFinite(offset) ? scrollY + link.getBoundingClientRect().top - offset : saved.y
    frame.dispatchEvent(new CustomEvent('journey:reset', { detail: { y: Math.max(0, y || 0) } }))
  }
  // Wait for the gallery and filters to restore before measuring the link.
  frameId = requestAnimationFrame(() => {
    align()
    frameId = requestAnimationFrame(() => {
      align()
      if (saved.anchor >= 0) anchor()?.focus({ preventScroll: true })
      document.fonts?.ready.then(() => {
        if (!cancelled) align()
      })
    })
  })
  const cancel = () => {
    cancelled = true
    cancelAnimationFrame(frameId)
    for (const key of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
      window.removeEventListener(key, cancel)
  }
  for (const key of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
    window.addEventListener(key, cancel, { passive: true })
  return cancel
}

export function ReturnLink({ to, children, className = 'crumb' }) {
  const { url } = useSite()
  return (
    <Go to={to} className={className} data-return={url(to)}>
      {children}
    </Go>
  )
}

export function StudyReturn() {
  const { t, page } = useSite()
  const [back, set] = useState(false)
  useLayoutEffect(() => {
    set(visit().fromPage === 'work/hareer')
  }, [page])
  if (!back) return null
  return (
    <div className="studyReturn wrap">
      <ReturnLink to="work/hareer">
        <Icon name="down" sz={18} />
        {t('Back to Hareer', 'العودة إلى حرير')}
      </ReturnLink>
    </div>
  )
}
