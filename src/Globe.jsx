import { useEffect, useRef } from 'react'

// Orthographic projection: each longitude moves across the visible hemisphere.
// The interval wraps at the silhouette where the path coincides with the rim.
export default function Globe() {
  const svg = useRef(null)
  useEffect(() => {
    const el = svg.current,
      lines = el.querySelectorAll('path')
    let frame = 0,
      time = 0,
      last = 0,
      visible = true
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function tick(now) {
      time += Math.min(45, now - last)
      last = now
      for (let i = 0; i < lines.length; i++) {
        const radius = 21 * Math.sin(Math.PI * (((i / lines.length + time / 6700) % 1) - 0.5))
        lines[i].setAttribute(
          'd',
          'M0 -21 A' + Math.max(Math.abs(radius), 0.01) + ' 21 0 0 ' + (radius < 0 ? 0 : 1) + ' 0 21',
        )
      }
      if (!reduced.matches && visible) frame = requestAnimationFrame(tick)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      tick(performance.now())
    }
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    view.observe(el)
    reduced.addEventListener('change', run)
    return () => {
      cancelAnimationFrame(frame)
      view.disconnect()
      reduced.removeEventListener('change', run)
    }
  }, [])
  return (
    <svg
      ref={svg}
      viewBox="-24 -24 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      aria-hidden
    >
      <circle r="21" />
      <g>
        <path />
        <path />
        <path />
        <path />
      </g>
      <g strokeLinecap="round">
        <line x1="-21" y1="0" x2="21" y2="0" />
        <line x1="-18" y1="-10.4" x2="18" y2="-10.4" />
        <line x1="-18" y1="10.4" x2="18" y2="10.4" />
      </g>
    </svg>
  )
}
