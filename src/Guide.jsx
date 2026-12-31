import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useSite, Icon } from './ui'

// Previews change local demo state only. Never simulate clicks or send forms.
let allowed = true
export const previewEvent = 'aseel:preview'
const eventName = previewEvent
export function previewsEnabled() {
  try { return localStorage.getItem('aseel-preview') !== 'off' }
  catch { return allowed }
}
export function GuideControl() {
  const { t } = useSite(),
    [on, set] = useState(true)
  useEffect(() => {
    const sync = () => set(allowed)
    try {
      allowed = localStorage.getItem('aseel-preview') !== 'off'
    } catch {}
    sync()
    window.addEventListener(eventName, sync)
    return () => window.removeEventListener(eventName, sync)
  }, [])
  return (
    <button
      className="guideToggle"
      aria-pressed={on}
      onClick={() => {
        allowed = !allowed
        try {
          localStorage.setItem('aseel-preview', allowed ? 'on' : 'off')
        } catch {}
        window.dispatchEvent(new Event(eventName))
      }}
    >
      <Icon name={on ? 'pause' : 'play'} sz={15} />
      {on ? t('Pause previews', 'إيقاف العروض') : t('Play previews', 'تشغيل العروض')}
    </button>
  )
}
export default function Guide({ steps, onStop, onReset, delay = 880, repeat = 2900, threshold = 0.28, watch, inset = 0 }) {
  const cursor = useRef(null),
    config = useRef(null)
  config.current = { steps, onStop, onReset }
  useEffect(() => {
    const dot = cursor.current,
      box = dot.parentElement
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      used = false,
      over = matchMedia('(hover:hover)').matches && box.matches(':hover'),
      active = false,
      focused = box.contains(document.activeElement),
      timer = null,
      run = 0,
      prev = null
    try {
      allowed = localStorage.getItem('aseel-preview') !== 'off'
    } catch {}
    const can = () =>
      allowed && !used && !over && !focused && visible && !document.hidden && !reduce.matches
    const clean = (reason) => {
      clearTimeout(timer)
      run++
      gsap.killTweensOf(dot)
      if (watch && active && !reduce.matches && reason !== 'unmount') {
        gsap.to(dot, { opacity: 0, scale: 0.8, duration: 0.14, ease: 'power2.out' })
      } else dot.style.opacity = '0'
      dot.classList.remove('tapped')
      prev?.removeAttribute('data-pointed')
      prev = null
      if (active) {
        active = false
        box.removeAttribute('data-previewing')
        config.current.onStop?.(reason)
      }
    }
    const wait = (fn, ms) => {
      clearTimeout(timer)
      timer = setTimeout(fn, ms)
    }
    function visit(i) {
      if (!can()) return
      const token = ++run,
        entry = config.current.steps[i]
      if (!entry) {
        clean()
        if (repeat && can()) wait(() => visit(0), repeat)
        else if (!repeat) used = true
        return
      }
      const [selector, action, hold = 1500, x = 0.67, y = 0.6] = entry
      const item = box.querySelector(selector)
      if (!item || !item.offsetWidth) {
        wait(() => visit(i + 1), 220)
        return
      }
      const r = item.getBoundingClientRect(),
        p = box.getBoundingClientRect()
      const sx = watch && box.offsetWidth ? p.width / box.offsetWidth : 1
      const sy = watch && box.offsetHeight ? p.height / box.offsetHeight : 1
      const px = Math.max(4, Math.min(p.width - 29, r.left - p.left + r.width * x)) / sx
      const py = Math.max(4, Math.min(p.height - 32, r.top - p.top + r.height * y)) / sy
      if (!i) {
        config.current.onReset?.()
        gsap.set(dot, {
          x: Math.min(p.width - 35, px + 72),
          y: Math.min(p.height - 35, py + 49),
          scale: 1,
          opacity: 0,
        })
      }
      active = true
      box.setAttribute('data-previewing', '')
      gsap.to(dot, {
        x: px,
        y: py,
        opacity: 1,
        scale: 1,
        duration: 0.82,
        ease: 'power2.inOut',
        onComplete() {
          if (!can() || token !== run) return
          prev = item
          item.setAttribute('data-pointed', '')
          dot.classList.add('tapped')
          wait(() => {
            if (!can() || token !== run) return
            action?.()
            wait(() => {
              dot.classList.remove('tapped')
              item.removeAttribute('data-pointed')
              gsap.to(dot, { opacity: 0, duration: 0.36 })
              wait(() => visit(i + 1), Math.max(160, hold - 460))
            }, 460)
          }, 180)
        },
      })
    }
    function schedule() {
      clean()
      if (can()) wait(() => visit(0), delay)
    }
    function enter(e) {
      if (e.pointerType === 'touch' || e.target !== box) return
      over = true
      clean('hover')
    }
    function leave(e) {
      if (e.target !== box) return
      over = false
      schedule()
    }
    function focus() {
      focused = true
      clean('hover')
    }
    function blur(e) {
      if (!box.contains(e.relatedTarget)) {
        focused = false
        schedule()
      }
    }
    function claim(e) {
      if (watch && !e.target.closest('button')) return
      used = true
      clean('input')
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && e.intersectionRatio >= threshold
        schedule()
      },
      { threshold: [0, threshold], rootMargin: '-' + inset + 'px 0px -' + (watch ? 6 : 0) + 'px 0px' },
    )
    observer.observe(watch ? box.querySelector(watch) : box)
    const events = [
      [box, 'pointerenter', enter],
      [box, 'pointerleave', leave],
      [box, 'pointerdown', claim],
      [box, 'input', claim],
      [box, 'focusin', focus],
      [box, 'focusout', blur],
      [box, 'keydown', claim],
      [box, 'click', claim],
      [document, 'visibilitychange', schedule],
      [window, eventName, schedule],
      [reduce, 'change', schedule],
    ]
    events.forEach(([el, name, fn]) => el.addEventListener(name, fn, true))
    return () => {
      events.forEach(([el, name, fn]) => el.removeEventListener(name, fn, true))
      observer.disconnect()
      clean('unmount')
    }
  }, [delay, repeat, threshold, watch, inset])
  return (
    <span className="guide" ref={cursor} aria-hidden="true">
      <i />
      <svg width="33" height="37" viewBox="0 0 33 37">
        <path
          d="M3 2 29 20 17 21 11 33Z"
          fill="#121c19"
          stroke="white"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
