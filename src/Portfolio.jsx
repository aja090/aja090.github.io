'use client'
import { StudyReturn, visit } from './Visit'
import { useScroll } from './Journey'
import { readPosition, targetY } from './ReadingPosition'
import { getPage } from './content/routes.mjs'
import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { flushSync } from 'react-dom'
import Transition from './Transition'
import { useAttract } from './Attract'
import { Site, siteData } from './ui'
import { Navigation, Contact } from './Shell'
import { Home, About } from './Home'
import { ListPreview, ProjectCursor } from './Covers'
import Process from './Process'

function useFeedback(host) {
  useEffect(() => {
    const el = host.current,
      mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const view = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return
            view.unobserve(e.target)
            gsap.fromTo(
              e.target,
              { autoAlpha: 0.28, y: 17 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.62,
                ease: 'power3.out',
                clearProps: 'transform,opacity,visibility',
              },
            )
          }),
        { threshold: 0.04 },
      )
      el.querySelectorAll('[data-enter]').forEach((n) => {
        if (
          !el.hasAttribute('data-restored') &&
          n.getBoundingClientRect().top >= window.innerHeight * 0.96
        )
          view.observe(n)
      })
      const layers = [
        ...el.querySelectorAll(
          '.caseMedia .plateInner, .next .peek, .contactRule, .feature .word, .feature .brandBaity',
        ),
      ]
      let tick = 0
      function update() {
        tick = 0
        const height = window.innerHeight
        for (const layer of layers) {
          const bounds = layer.parentElement.getBoundingClientRect()
          if (bounds.bottom < 0 || bounds.top > height) continue
          const fraction = gsap.utils.clamp(0, 1, (height - bounds.top) / (height + bounds.height))
          layer.style.setProperty('--travel', String(fraction - 0.5))
        }
      }
      const schedule = () => {
        if (!tick) tick = requestAnimationFrame(update)
      }
      if (layers.length) {
        update()
        window.addEventListener('scroll', schedule, { passive: true })
        window.addEventListener('resize', schedule)
      }
      // Press and rebound on the independent scale channel. Magnetic
      // translation, logo tilt and layout transforms keep their own origins.
      const handles = new Map()
      const releases = new Map()
      function down(e) {
        if (e.button > 0 || !e.target.closest) return
        const b = e.target.closest('button:not([disabled]),a,summary')
        if (!b?.animate || b.dataset.direct || handles.has(b)) return
        releases.get(b)?.cancel()
        const scale = b.matches('.caseLink,.detailControl button')
          ? 0.972
          : b.offsetWidth > 300
            ? 0.99
            : 0.946
        const animation = b.animate([{ scale: 1 }, { scale }], {
          fill: 'forwards',
          duration: 82,
          easing: 'ease-out',
        })
        handles.set(b, { animation, scale })
      }
      function up() {
        handles.forEach(({ animation, scale }, b) => {
          const progress = Math.min(1, (Number(animation.currentTime) || 0) / 82)
          animation.cancel()
          const bounce = b.animate(
            [
              { scale: 1 - (1 - scale) * progress },
              { scale, offset: 0.12 },
              { scale: scale > 0.98 ? 1.002 : 1.012, offset: 0.58 },
              { scale: 1 },
            ],
            { duration: 360, easing: 'cubic-bezier(.22,.68,.32,1)' },
          )
          releases.set(b, bounce)
          bounce.onfinish = () => releases.delete(b)
        })
        handles.clear()
      }
      el.addEventListener('pointerdown', down)
      for (const key of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(key, up)
      return () => {
        view.disconnect()
        cancelAnimationFrame(tick)
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
        layers.forEach((layer) => layer.style.removeProperty('--travel'))
        handles.forEach(({ animation }) => animation.cancel())
        releases.forEach((animation) => animation.cancel())
        el.removeEventListener('pointerdown', down)
        for (const key of ['pointerup', 'pointercancel', 'blur'])
          window.removeEventListener(key, up)
      }
    })
    return () => mm.revert()
  }, [host])
}
export default function Portfolio({
  ar: initialLanguage,
  page,
  root = '/',
  navigate,
  prefetch,
  screens,
  descriptions,
}) {
  const ref = useRef(null)
  const [ar, setLanguage] = useState(initialLanguage)
  const [notice, announce] = useState(false)
  const copyTimer = useRef(null)
  useLayoutEffect(() => () => clearTimeout(copyTimer.current), [])
  // The offline edition has one extra directory under /ar/.
  const depth = page.split('/').filter(Boolean).length + Number(ar)
  const site = siteData(ar, page, root === '/' ? root : '../'.repeat(depth) || './')
  useScroll(ref)
  useLayoutEffect(() => {
    if (root === '/') setLanguage(location.pathname.startsWith('/ar/'))
  }, [page, root])
  useLayoutEffect(() => {
    document.documentElement.lang = ar ? 'ar' : 'en'
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    const titleRoute =
      page.startsWith('system') && root === '/'
        ? location.pathname.replace(/^\/(ar\/)?/, '').replace(/\/$/, '')
        : page
    const title = getPage([...(ar ? ['ar'] : []), ...titleRoute.split('/').filter(Boolean)]).title
    document.title = title
    if (!descriptions) return
    // The language control keeps the same document. Keep the share text in sync too.
    const description = descriptions[Number(ar)]
    const head = document.head
    const update = (selector, value) => {
      head.querySelector(selector)?.setAttribute('content', value)
    }
    update('meta[name="description"]', description)
    update('meta[property="og:description"]', description)
    update('meta[name="twitter:description"]', description)
    update('meta[property="og:title"]', title)
    update('meta[name="twitter:title"]', title)
    update('meta[property="og:locale"]', ar ? 'ar_IQ' : 'en_GB')
    update('meta[property="og:locale:alternate"]', ar ? 'en_GB' : 'ar_IQ')
    const localized = head.querySelector('link[hreflang="' + (ar ? 'ar' : 'en') + '"]')
    if (localized) {
      head.querySelector('link[rel="canonical"]')?.setAttribute('href', localized.href)
      update('meta[property="og:url"]', localized.href)
    }
  }, [ar, page, root, descriptions])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => announce(false), 2650)
    return () => clearTimeout(timer)
  }, [notice, ar])
  function switchLanguage(event) {
    event.preventDefault()
    if (ref.current.hasAttribute('data-leaving')) return
    const dest = event.currentTarget.href
    const href = new URL(dest)
    if (root === '/' && page.split('/')[0] === 'system') {
      const current = location.pathname.replace(/^\/ar\//, '/')
      href.pathname = ar ? current : '/ar' + current
    }
    if (location.protocol === 'file:') {
      try {
        sessionStorage.setItem(
          'aseel-next-route',
          JSON.stringify({ language: true, path: href.pathname, time: Date.now() }),
        )
        sessionStorage.setItem(
          'aseel-location',
          JSON.stringify({ ...visit(), path: href.pathname, y: scrollY, anchor: -1 }),
        )
      } catch {}
      location.assign(dest)
      return
    }
    const rootNode = ref.current
    const change = () => {
      if (!rootNode.isConnected || rootNode.hasAttribute('data-leaving')) return
      // Read the anchor at commit time so a trackpad scroll during the fade
      // doesn't get rolled back when the translated lines reflow.
      const position = readPosition(rootNode)
      history.replaceState(
        { ...history.state, portfolioVisit: { ...visit(), path: href.pathname } },
        '',
        href.pathname + location.search + location.hash,
      )
      // Commit direction and reading position in a single layout pass.
      rootNode.dispatchEvent(new Event('journey:stop'))
      flushSync(() => {
        setLanguage(!ar)
        announce(true)
      })
      const y = targetY(position)
      rootNode.dispatchEvent(new CustomEvent('journey:reset', { detail: { y } }))
    }
    if (rootNode.dataset.copy === 'out') return
    clearTimeout(copyTimer.current)
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.CSS?.supports('-webkit-text-fill-color', 'transparent')
    ) {
      delete rootNode.dataset.copy
      change()
      return
    }
    rootNode.dataset.copy = 'out'
    copyTimer.current = setTimeout(() => {
      if (!rootNode.isConnected || rootNode.hasAttribute('data-leaving')) {
        delete rootNode.dataset.copy
        return
      }
      change()
      rootNode.dataset.copy = 'in'
      copyTimer.current = setTimeout(() => {
        delete rootNode.dataset.copy
      }, 500)
    }, 205)
  }
  useLayoutEffect(() => {
    if (location.protocol !== 'file:') return
    try {
      const loc = JSON.parse(sessionStorage.getItem('aseel-location'))
      if (loc?.path === location.pathname) {
        history.replaceState({ ...history.state, portfolioVisit: loc }, '')
        sessionStorage.removeItem('aseel-location')
        window.scrollTo({ top: loc.y, behavior: 'instant' })
        announce(true)
      }
    } catch {}
  }, [])
  useLayoutEffect(() => {
    const el = window.__aseelReady?.()
    if (el && ref.current.contains(el))
      queueMicrotask(() => {
        if (el.isConnected && !el.disabled && !el.closest('[hidden]')) el.click()
      })
  }, [])
  useFeedback(ref)
  useAttract(ref)
  const [area, id] = page.split('/')
  const localPages = { '': Home, about: About, process: Process }
  const route = area === 'work' && id ? 'study' : area
  const Page = localPages[route] ?? screens[route]
  return (
    <Site.Provider value={{ ...site, switchLanguage }}>
      <div ref={ref} id="top" className={'page ' + (area || 'home')}>
        <Transition navigate={navigate} prefetch={prefetch} />
        <Navigation />
        <div role="status" className="langNotice" aria-live="polite">
          {notice && (
            <span key={String(ar)}>{ar ? 'تم التبديل إلى العربية' : 'Switched to English'}</span>
          )}
        </div>
        <main id="main" tabIndex={-1}>
          {['system', 'process', 'motion'].includes(area) && <StudyReturn />}
          <Page id={id} />
        </main>
        <Contact />
        {(!area || page === 'work') && <ListPreview />}
        {area === 'work' && <ProjectCursor prefetch={prefetch} />}
      </div>
    </Site.Provider>
  )
}
