import { useLayoutEffect } from 'react'
import Lenis from 'lenis'
import { trackReading } from './ReadingPosition'

// The native document remains the scroller, including touch and keyboard users.
export function useScroll(host) {
  useLayoutEffect(() => {
    const root = host.current
    const preference = matchMedia(
      '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    )
    let driver,
      pinned = false
    function setup() {
      driver?.destroy()
      driver =
        preference.matches && window.ResizeObserver && window.scrollTo
          ? new Lenis({
              autoRaf: true,
              lerp: 0.135,
              syncTouch: false,
              smoothKeyboard: false,
              allowNestedScroll: true,
              wheelMultiplier: 0.96,
              prevent: (el) => el.tagName === 'DIALOG' || el.classList?.contains('viewerCanvas'),
            })
          : null
      if (pinned) driver?.stop()
    }
    setup()
    preference.addEventListener('change', setup)
    function stop() {
      driver?.stop()
    }
    function resume() {
      if (!pinned) driver?.start()
    }
    function move(y) {
      if (Math.abs(scrollY - y) < 0.5 && pinned) return
      driver?.resize()
      if (driver) driver.scrollTo(y, { force: true, immediate: true })
      else if (window.scrollY !== y) window.scrollTo({ top: y, behavior: 'instant' })
    }
    const reading = trackReading(root, move)
    function reset(e) {
      resume()
      move(e.detail?.y ?? 0)
      reading.afterJump()
    }
    function pin() {
      pinned = true
      stop()
    }
    function release() {
      pinned = false
      if (!root.hasAttribute('data-leaving')) resume()
    }
    function reveal(e) {
      const target = e.target
      if (root.hasAttribute('data-leaving') || target.getBoundingClientRect().top >= 64) return
      if (driver) {
        driver.resize()
        driver.scrollTo(target, { duration: 0.44, easing: (t) => 1 - (1 - t) ** 3 })
      } else {
        target.scrollIntoView?.({
          block: 'start',
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
        })
      }
    }
    function anchor(e) {
      if (
        root.hasAttribute('data-leaving') ||
        e.defaultPrevented ||
        e.button ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const a = e.target.closest?.('a[href^="#"]')
      if (!a) return
      const target = document.getElementById(a.hash.slice(1))
      if (!target) return
      e.preventDefault()
      const top = target === root
      const arrive = () => {
        if (!target.isConnected || root.hasAttribute('data-leaving')) return
        if (top) {
          root.querySelector('#main')?.focus({ preventScroll: true })
          return
        }
        if (target.tabIndex !== -1 || target.hasAttribute('tabindex'))
          target.focus({ preventScroll: true })
      }
      if (root.querySelector('dialog[open]')) {
        // The menu closes in the React click handler, after this native one.
        // Wait for that layout before measuring the footer.
        requestAnimationFrame(() => {
          if (root.isConnected && !root.hasAttribute('data-leaving')) travel()
        })
      } else travel()
      function travel() {
        resume()
        if (driver) {
          driver.resize()
          // Lenis and native scrollIntoView both include the target's scroll margin.
          driver.scrollTo(top ? 0 : target, {
            duration: 0.8,
            easing: (t) => 1 - (1 - t) ** 4,
            onComplete: arrive,
          })
        } else {
          if (top)
            window.scrollTo({
              top: 0,
              behavior: matchMedia('(prefers-reduced-motion:reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          else
            target.scrollIntoView({
              behavior: matchMedia('(prefers-reduced-motion:reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          arrive()
        }
      }
    }
    const handlers = {
      'journey:pin': pin,
      'journey:release': release,
      'journey:stop': stop,
      'journey:resume': resume,
      'journey:reset': reset,
      'journey:reveal': reveal,
      click: anchor,
    }
    for (const [k, fn] of Object.entries(handlers)) root.addEventListener(k, fn)
    return () => {
      reading.dispose()
      preference.removeEventListener('change', setup)
      driver?.destroy()
      for (const [k, fn] of Object.entries(handlers)) root.removeEventListener(k, fn)
    }
  }, [host])
}
