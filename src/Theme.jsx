import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSite } from './ui'

// One preference for the bar, the drawer, and both languages. The inline
// script in intent.mjs applies it before the first paint of a new document.
export function useTheme() {
  const [dark, setDark] = useState(false)
  const transition = useRef(null)
  const current = useRef(false)
  const preference = useRef(null)
  const fallback = useRef(null)
  useLayoutEffect(() => {
    const root = document.documentElement
    function sync(value) {
      current.current = value
      root.dataset.theme = value ? 'dark' : 'light'
      setDark(value)
    }
    const system = matchMedia('(prefers-color-scheme: dark)')
    try { preference.current = localStorage.getItem('aseel-theme') } catch {}
    function update() {
      sync(preference.current === 'dark' || (preference.current !== 'light' && system.matches))
    }
    function onChange(e) {
      if (e.key === 'aseel-theme' || e.key === null) {
        preference.current = e.newValue
        update()
      }
    }
    update()
    system.addEventListener?.('change', update)
    window.addEventListener('storage', onChange)
    return () => {
      system.removeEventListener?.('change', update)
      window.removeEventListener('storage', onChange)
      transition.current?.skipTransition()
      transition.current = null
      fallback.current?.remove()
      root.removeAttribute('data-sweep')
    }
  }, [])
  function toggle(button, closeDrawer) {
    const root = document.documentElement
    const box = button.getBoundingClientRect()
    const value = !current.current
    current.current = value
    const mode = value ? 'dark' : 'light'
    const apply = () => {
      root.dataset.theme = mode
      preference.current = mode
      try { localStorage.setItem('aseel-theme', mode) } catch {}
      flushSync(() => {
        setDark(value)
        closeDrawer?.()
      })
    }
    transition.current?.skipTransition()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    // The furthest corner, including the opposite side in RTL.
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y))
    root.style.setProperty('--theme-x', x + 'px')
    root.style.setProperty('--theme-y', y + 'px')
    root.style.setProperty('--theme-radius', Math.ceil(radius + 2) + 'px')
    fallback.current?.remove()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
    if (!document.startViewTransition) {
      // Older browsers get the same sweep as a short colour veil.
      if (!root.animate || closeDrawer) return apply()
      const veil = document.createElement('div')
      veil.className = 'themeVeil'
      veil.setAttribute('aria-hidden','true')
      fallback.current = veil
      veil.style.background = value ? '#101615' : '#fcfcfa'
      document.body.append(veil)
      const finish = () => {
        if (fallback.current !== veil || !veil.isConnected) return
        apply()
        fallback.current = null
        veil.remove()
      }
      veil.addEventListener('animationend', e => {
        if (e.animationName === 'themeDrop' && veil.isConnected && fallback.current === veil) {
          apply()
          fallback.current = null
        } else if (e.animationName === 'themeDissolve') veil.remove()
      })
      setTimeout(() => { finish(); veil.remove() }, 900)
      return
    }
    root.setAttribute('data-sweep','')
    const vt = document.startViewTransition(() => {
      if (transition.current === vt) apply()
    })
    transition.current = vt
    vt.ready.catch(() => {})
    vt.finished.finally(() => {
      if (transition.current === vt) {
        transition.current = null
        root.removeAttribute('data-sweep')
      }
    })
  }
  return { dark, toggle }
}

export function ThemeButton({ theme, closeDrawer }) {
  const { t } = useSite()
  const label = theme.dark ? t('Switch to light mode','تفعيل الوضع الفاتح') : t('Switch to dark mode','تفعيل الوضع الداكن')
  return (
    <button type="button" className="themeSwitch" aria-label={label} title={label}
      data-direct="true" data-quick="" onClick={e => theme.toggle(e.currentTarget, closeDrawer)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="moonIcon" d="M20.8 13.5A9 9 0 1 1 10.5 3.2a7.5 7.5 0 0 0 10.3 10.3Z"/>
        <g className="sunIcon">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>
        </g>
      </svg>
    </button>
  )
}
