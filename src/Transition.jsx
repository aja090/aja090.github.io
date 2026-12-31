import { projectMark } from './content/work.mjs'
import { limitedConnection } from './loading'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { visit, remember, rememberPosition, restorePosition, workContext } from './Visit'
import { Mark, useSite } from './ui'

let pending
// A navigation timing entry describes the entire document. On later Next.js
// navigations in the same document its type can still be "reload".
let firstView = true
const transitKey = 'aseel-next-route'
function record(dest) {
  pending = dest
  try {
    if (dest) sessionStorage.setItem(transitKey, JSON.stringify(dest))
    else sessionStorage.removeItem(transitKey)
  } catch {}
}
function arrival() {
  // A prefetched route may still take time to compile on the local server.
  // The in-memory intent belongs to this navigation. Only cross-document
  // recovery from session storage needs a freshness limit.
  if (pending?.path === location.pathname) return pending
  let trip = pending
  try {
    trip ||= JSON.parse(sessionStorage.getItem(transitKey))
  } catch {}
  return trip?.path === location.pathname && Date.now() - trip.time < 12000 ? trip : null
}
// Use a temporary copy so the original keeps its place in browser history.
// Only the visible part of the preview is exposed on frame one.
function expandPreview(link, sheet, timeline) {
  const source = link.querySelector('.peek .plate')
  if (!source || typeof CSS === 'undefined' || !CSS.supports?.('clip-path', 'inset(1px)'))
    return false
  const p = source.getBoundingClientRect()
  const slot = source.parentElement.getBoundingClientRect()
  const { width, height } = sheet.getBoundingClientRect()
  const top = Math.max(0, slot.top, p.top)
  const bottom = Math.min(height, slot.bottom, p.bottom)
  if (!p.width || bottom - top < 12) return false
  const art = source.cloneNode(true)
  art.classList.add('routeArt')
  art.querySelector('.plateInner').style.scale = getComputedStyle(
    source.querySelector('.plateInner'),
  ).scale
  sheet.prepend(art)
  gsap.set(art, { width: p.width, height: p.height, left: p.left, top: p.top })
  const clip =
    'inset(' +
    [top, width - p.right, height - bottom, p.left].map((v) => Math.max(v, 0) + 'px').join(' ') +
    ')'
  timeline
    .fromTo(
      sheet,
      { clipPath: clip },
      {
        clipPath: 'inset(0px 0px 0px 0px)',
        ease: 'power3.inOut',
        duration: 0.54,
      },
      0,
    )
    .to(
      art,
      {
        x: (width - p.width) / 2 - p.left,
        y: (height - p.height) / 2 - p.top,
        scale: Math.max(width / p.width, height / p.height) * 1.02,
        duration: 0.54,
        ease: 'power3.inOut',
      },
      0,
    )
    .to(art, { opacity: 0, duration: 0.32, ease: 'sine.inOut' }, 0.18)
    .set(sheet, { clearProps: 'clipPath' }, 0.54)
    .call(() => art.remove(), [], 0.54)
  return true
}

// A single clock spans the first CSS paint and React hydration.
const welcomeSeconds = 1.32
const welcomeWords = {
  en: ['Hello', 'Bonjour', 'Ciao', 'Hola', 'Hallo', 'أهلًا وسهلًا'],
  ar: ['أهلًا وسهلًا', 'Hello', 'Bonjour', 'Hallo', 'Ciao', 'مرحبًا'],
}
const liftSeconds = 0.54

export default function Transition({ navigate, prefetch }) {
  const { page, label, ar, asset } = useSite()
  const cover = useRef(null),
    text = useRef(null),
    first = useRef({ ar, label }),
    trip = useRef(undefined)
  useLayoutEffect(() => {
    const sheet = cover.current,
      title = text.current,
      frame = sheet.parentElement
    function showCaption(route, name) {
      const mark = projectMark(route)
      const logo = title.querySelector('img')
      logo.hidden = !mark
      if (mark) logo.src = asset(mark)
      else logo.removeAttribute('src')
      title.lastElementChild.textContent = name
    }

    const crest = sheet.querySelector('.crest')
    const hem = sheet.querySelector('.hem')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const signal = (name) => frame.dispatchEvent(new Event('journey:' + name))
    const greetings = sheet.querySelector('.greetings')
    if (trip.current === undefined) {
      trip.current = arrival()
      const reload =
        firstView && window.performance?.getEntriesByType?.('navigation')[0]?.type === 'reload'
      firstView = false
      if (!page && reload && !trip.current && visit().y != null) {
        // A refresh is not a second Back. Drop only the old home scroll target.
        remember({
          y: undefined,
          offset: undefined,
          route: undefined,
          anchor: -1,
          viewport: undefined,
        })
      }
    }
    const incoming = trip.current
    if (incoming) record(null)
    if (incoming && !incoming.language) {
      // Keep the originating list on its project chain. An explicit "All work"
      // starts a fresh list, while the breadcrumb can restore a localized list.
      remember({
        fromPath: incoming.fromPath,
        fromPage: incoming.fromPage,
        work: incoming.work,
        study: incoming.study,
        ...incoming.restore,
      })
    }
    const saved = visit()
    const returning = !!incoming?.restore || (!incoming && typeof saved.y === 'number')
    frame.toggleAttribute('data-restored', returning)
    const cancelRestore = returning ? restorePosition(frame, saved) : null
    const landing = !page && !incoming && !returning && (!location.hash || location.hash === '#top')
    let leaving = false,
      entry,
      exit,
      watch,
      raf
    const blocked = ['click', 'pointerdown', 'keydown', 'wheel', 'touchmove']
    function unlock() {
      for (const type of blocked) window.removeEventListener(type, guard, true)
      delete frame.dataset.leaving
    }
    const hide = () => {
      unlock()
      sheet.querySelector('.routeArt')?.remove()
      sheet.style.removeProperty('clip-path')
      sheet.hidden = true
      sheet.style.pointerEvents = 'none'
      signal('resume')
    }
    const done = () => {
      delete frame.dataset.intro
      hide()
      if (incoming && !incoming.language && !returning && !frame.contains(document.activeElement))
        frame.querySelector('#main')?.focus({ preventScroll: true })
    }
    function top() {
      if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
      signal('reset')
    }
    function restore(e) {
      if (!e.persisted) return
      leaving = false
      exit?.kill()
      entry?.progress(1)
      if (visit().y != null) restorePosition(frame, visit())
      hide()
    }
    function skip(e) {
      if (
        !leaving &&
        entry &&
        entry.progress() < 1 &&
        ((e.type === 'pointerdown' &&
          (sheet.contains(e.target) || (!landing && frame.contains(e.target)))) ||
          (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab')) ||
          (e.type === 'wheel' && !e.ctrlKey && Math.abs(e.deltaY) > 1) ||
          e.type === 'touchmove')
      ) {
        entry?.progress(1)
        hide()
      }
    }
    const newDocumentView =
      !incoming &&
      !returning &&
      !location.hash &&
      page &&
      window.performance?.getEntriesByType?.('navigation')[0]?.type !== 'reload'
    // Page transitions own the scroll position (router.push uses scroll: false).
    // Respect chapter links without overriding Back or a language change.
    const chapter =
      !returning && !incoming?.language && /^#(?:decision-\d+|experience)$/.test(location.hash)
        ? document.getElementById(location.hash.slice(1))
        : null
    if (chapter) {
      raf = requestAnimationFrame(() => {
        // Use the same inset as a native hash link, including the fixed mobile header.
        const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        const margin = parseFloat(getComputedStyle(chapter).scrollMarginTop) || 0
        const gap = header + margin
        const y = Math.max(0, window.scrollY + chapter.getBoundingClientRect().top - gap)
        frame.dispatchEvent(new CustomEvent('journey:reset', { detail: { y } }))
        chapter.focus({ preventScroll: true })
      })
    } else if (
      (incoming && !incoming.language && !returning) ||
      newDocumentView ||
      (landing && reduced.matches)
    ) {
      top()
      raf = requestAnimationFrame(top)
    }
    const ctx = gsap.context(() => {
      if (
        returning ||
        (!incoming && page) ||
        reduced.matches ||
        incoming?.language ||
        (!incoming && location.hash && location.hash !== '#top')
      ) {
        hide()
        return
      }
      const isHome = !page
      // CSS starts the greeting on the first paint, even during a cold Next.js load.
      // Join that same clock on hydration instead of replaying or extending Hello.
      if (greetings) greetings.hidden = !landing
      title.hidden = landing
      const clock =
        landing && sheet.getAnimations?.().find((a) => a.animationName === 'welcomeExit')
      const elapsed = (clock?.currentTime ?? 0) / 1000
      // A second layout-effect pass can see the already hidden sheet with no
      // running CSS animation. Do not interpret that as a fresh page load.
      if (landing && (sheet.hidden || elapsed >= welcomeSeconds + liftSeconds)) {
        // The CSS opening finished before the scripts arrived. Never cover the page again.
        hide()
        return
      }
      const lift = landing ? welcomeSeconds : incoming?.preview ? 0.08 : 0.055
      const duration = landing ? liftSeconds : incoming?.preview ? 0.54 : 0.49
      sheet.dataset.route = page
      sheet.hidden = false
      if (landing) {
        // A reload halfway down the home page must reveal the portrait.
        // History restoration and links to a specific section skip this branch.
        top()
        raf = requestAnimationFrame(() => {
          if (sheet.hidden || leaving) return
          top()
          signal('stop')
        })
      } else {
        sheet.dataset.active = 'yes'
        showCaption(page, first.current.label(page))
      }
      if (isHome) frame.dataset.intro = 'yes'
      // CSS owns the entire first curtain. Hydration only joins the hero reveal.
      // Never swap a partially lifted CSS transform for a fresh GSAP transform.
      entry = gsap.timeline({ onComplete: done })
      if (!landing) {
        entry
          .set(sheet, { autoAlpha: 1, yPercent: 0, pointerEvents: 'none' })
          .set(title, { y: 0, opacity: 1 })
          .set(crest, { scaleY: 0 })
          .set(hem, { scaleY: 1 })
          .to(title, { opacity: 0, y: -24, duration: duration * 0.58, ease: 'power1.inOut' }, lift)
          .to(sheet, { yPercent: -100.3, duration, ease: 'power3.inOut' }, lift)
          .to(
            hem,
            { scaleY: 0, duration: duration * 0.58, ease: 'power2.inOut' },
            lift + duration * 0.42,
          )
      }
      entry.call(hide, [], lift + duration)
      // Animate separate elements so the name and headline are still travelling
      // as the lower edge passes them. Leave native scroll and parallax intact.
      const reveal = (selector, y, delay, seconds, stagger = 0, fade = true) => {
        const targets = frame.querySelectorAll(selector)
        if (!targets.length) return
        entry.fromTo(
          targets,
          { y, ...(fade && { opacity: 0 }) },
          {
            y: 0,
            ...(fade && { opacity: 1 }),
            duration: seconds,
            stagger,
            ease: 'power3.out',
            clearProps: fade ? 'transform,opacity' : 'transform',
          },
          lift + delay,
        )
      }
      if (isHome && landing) {
        reveal('.heroCanvas', Math.min(innerHeight * 0.08, 66), 0.18, 0.68, 0, false)
        reveal('.marquee', Math.min(innerHeight * 0.18, 185), 0.26, 0.72, 0, false)
        reveal('.profession > *', 22, 0.29, 0.52, 0.045)
        reveal('.hero .location > button', 16, 0.31, 0.52)
        reveal('.siteBar > *', -12, 0.34, 0.5, 0.035)
      } else if (isHome) {
        reveal('.heroCanvas', 28, 0.12, 0.55, 0, false)
        reveal('.marquee', 44, 0.17, 0.55, 0, false)
      } else if (page.startsWith('work/')) {
        // Keep the heading, copy and metadata in their own layout. Large independent
        // offsets used to slide the title through the description and button row.
        reveal('.caseIntro', 24, 0.13, 0.46, 0, false)
        // Move the entire tour target with its artwork. Nested covers already
        // inherit the intro transform, so only standalone media needs a lift.
        reveal('.casePage > .caseMedia', 28, 0.12, 0.5, 0, false)
      } else {
        reveal('.workHeading,.pageHead,.bio', 24, 0.16, 0.45, 0, false)
      }
      if (landing && elapsed > 0) entry.time(elapsed)
    }, frame)
    // A moving sheet alone only blocks its painted portion. Guard the old
    // page synchronously, before Lenis, the drawer or React can consume input.
    function guard(e) {
      if (!leaving) return
      if (e.type === 'keydown' && (e.altKey || e.metaKey || e.ctrlKey)) return
      if (e.type === 'wheel' && e.ctrlKey) return
      if (e.cancelable) e.preventDefault()
      e.stopImmediatePropagation()
    }
    function depart(e) {
      const a = e.target.closest?.('a[data-destination]')
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        a.target ||
        a.download ||
        a.origin !== location.origin ||
        a.hasAttribute('hreflang')
      )
        return
      e.preventDefault()
      if (leaving) return
      // A second project can be selected before the first reveal finishes.
      // A scheduled reset from the incoming page must not move this click.
      cancelAnimationFrame(raf)
      entry?.progress(1)
      const overview = page.split('/')[0] === 'system' && a.dataset.route === 'system'
      if (a.pathname === location.pathname || overview) {
        if (overview) frame.querySelector('[role="tab"][data-overview]')?.click()
        top()
        frame.querySelector('#main')?.focus({ preventScroll: true })
        return
      }
      const url = a.getAttribute('href')
      const path = a.pathname
      const fromPath = location.pathname
      const destination = a.dataset.route
      const preview = a.classList.contains('next')
      const backLink = a.hasAttribute('data-return')
      const source = visit()
      const back = backLink && source.fromPath === path && history.length > 1
      const restore = backLink
        ? destination === 'work'
          ? source.work
          : destination === 'work/hareer'
            ? source.study
            : null
        : null
      rememberPosition(frame, a)
      const savedSource = visit()
      const work = workContext(page, destination, savedSource)
      let study
      if (page === 'work/hareer' && ['motion', 'system', 'process'].includes(destination)) {
        const { gallery, chapter, decisionStep, y, anchor, route, offset, viewport, work } =
          savedSource
        study = { gallery, chapter, decisionStep, y, anchor, route, offset, viewport, work }
      }
      leaving = true
      for (const type of blocked)
        window.addEventListener(type, guard, { capture: true, passive: false })
      frame.dataset.leaving = ''
      signal('stop')
      if (back) {
        watch = setTimeout(interrupt, 1800)
        window.history.back()
        return
      }
      const change = () => {
        record({ path, preview, time: Date.now(), fromPage: page, fromPath, work, study, restore })
        // Release the UI if loading takes a while. Keep the destination so
        // a late commit still starts at the top and can restore its parent.
        watch = setTimeout(() => interrupt(true), 4500)
        try {
          if (navigate) navigate(url)
          else window.location.assign(url)
        } catch {
          interrupt()
          window.location.assign(url)
        }
      }
      if (reduced.matches || restore) {
        change()
        return
      }
      // Overlap the requested route's network trip with the cover, including touch input.
      prepare(a)
      sheet.dataset.route = destination
      if (greetings) greetings.hidden = true
      title.hidden = false
      showCaption(destination, a.dataset.destination)
      sheet.dataset.active = 'yes'
      gsap.set(sheet, { autoAlpha: 1, yPercent: 0, pointerEvents: 'auto' })
      gsap.set([crest, hem], { scaleY: 0 })
      gsap.set(title, { opacity: 0, y: 22 })
      sheet.hidden = false
      exit = gsap.timeline({ onComplete: change })
      const shared = preview && expandPreview(a, sheet, exit)
      if (!shared) {
        // Make the starting position explicit before the first paint.
        gsap.set(sheet, { yPercent: 112 })
        exit
          .to(sheet, { yPercent: 0, duration: 0.44, ease: 'power3.inOut' }, 0)
          .fromTo(crest, { scaleY: 1 }, { scaleY: 0, duration: 0.27, ease: 'power2.inOut' }, 0.17)
      }
      exit.to(title, { y: 0, opacity: 1, duration: 0.23, ease: 'power2.out' }, shared ? 0.26 : 0.2)
    }
    function interrupt(keepDestination = false) {
      if (keepDestination !== true) record(null)
      if (!leaving) return
      leaving = false
      clearTimeout(watch)
      exit?.kill()
      hide()
    }
    // Prepare a route only after deliberate intent, not as the menu slides
    // underneath a stationary mouse. ProjectCursor handles project previews.
    let intentTimer, intentLink
    const prepared = new Set()
    function prepare(link) {
      const url = link.getAttribute('href')
      if (!prefetch || !url || prepared.has(url)) return
      prepared.add(url)
      try {
        prefetch(url)
      } catch {
        prepared.delete(url)
      }
    }
    function intent(e) {
      if (!prefetch || leaving || limitedConnection() || e.pointerType === 'touch') return
      const link = e.target.closest?.('a[data-destination]:not([hreflang]):not([data-return])')
      if (
        !link ||
        link === intentLink ||
        link.matches('.projectAnchor:is(.tile,.next)') ||
        link.pathname === location.pathname ||
        link.origin !== location.origin
      )
        return
      cancelIntent()
      intentLink = link
      intentTimer = setTimeout(() => {
        if (
          link.isConnected &&
          !leaving &&
          (link.matches(':hover') || link === document.activeElement)
        )
          prepare(link)
      }, 115)
    }
    function cancelIntent(e) {
      if (e?.relatedTarget instanceof Node && intentLink?.contains(e.relatedTarget)) return
      clearTimeout(intentTimer)
      intentLink = null
    }
    // A Next Case clip is measured in pixels on the old screen. Complete the
    // cover exactly once if that viewport disappears halfway through a change.
    let viewWidth = innerWidth
    function reframe() {
      if (viewWidth === innerWidth) return
      viewWidth = innerWidth
      if (leaving && exit && exit.progress() < 1) exit.progress(1)
      else if (!leaving && !landing && entry && entry.progress() < 1) entry.progress(1)
    }
    const intentEvents = {
      pointerover: intent,
      focusin: intent,
      pointerout: cancelIntent,
      focusout: cancelIntent,
    }
    for (const [key, fn] of Object.entries(intentEvents)) frame.addEventListener(key, fn)
    window.addEventListener('resize', reframe)
    window.addEventListener('wheel', skip, { passive: true, capture: true })
    window.addEventListener('touchmove', skip, { passive: true, capture: true })
    window.addEventListener('popstate', interrupt)
    frame.addEventListener('click', depart, true)
    window.addEventListener('pageshow', restore)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip, true)
    return () => {
      unlock()
      cancelIntent()
      for (const [key, fn] of Object.entries(intentEvents)) frame.removeEventListener(key, fn)
      window.removeEventListener('resize', reframe)
      window.removeEventListener('wheel', skip, true)
      window.removeEventListener('touchmove', skip, true)
      window.removeEventListener('popstate', interrupt)
      frame.removeEventListener('click', depart, true)
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip, true)
      cancelRestore?.()
      clearTimeout(watch)
      cancelAnimationFrame(raf)
      exit?.kill()
      delete frame.dataset.intro
      ctx.revert()
    }
  }, [page])
  return (
    <div
      className="routeSheet"
      hidden={!!page}
      aria-hidden="true"
      ref={cover}
      style={
        page
          ? undefined
          : { '--welcome-hold': welcomeSeconds + 's', '--welcome-lift': liftSeconds + 's' }
      }
    >
      <i className="sheetArc crest" />
      <i className="sheetArc hem" />
      {!page && (
        <div className="greetings">
          <div className="welcomeMark">
            <Mark />
            <Mark />
          </div>
          <div className="greetingWindow">
            <div className="greetingTrack">
              {welcomeWords[ar ? 'ar' : 'en'].map((word) => (
                <span key={word} dir="auto">
                  {word}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      <span ref={text} dir="auto" hidden={!page}>
        <img className="transitionMark" alt="" hidden />
        <span>{label(page)}</span>
      </span>
    </div>
  )
}
