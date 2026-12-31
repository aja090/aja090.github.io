import { useEffect } from 'react'
import { gsap } from 'gsap'

// Keep the hit test relative to the resting position. Reading a translated
// button as the new origin on each move creates a wobble under the pointer.
export function useAttract(host) {
  useEffect(() => {
    const root = host.current
    const mm = gsap.matchMedia()
    mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const selector =
        '.workJump,.profileLink,.resumeLink,.hire .textAction,.launchLinks a,.drawerFoot a,.drawerLinks a,.bar nav a,.brand,.lang,.cta,.wa,.socialLinks a,.roundAction,.mailPill,.detailsPill,.modeBtn,.filterBar .choices button,.topReturn,.whats,.moreProjects,.copy,.projectOutlet,.guideToggle'
      const motions = new Map()
      let current
      function setup(button) {
        const text = button.querySelector('.magnetText')
        const drawer = button.matches('.drawerLinks a')
        const circle = button.matches('.roundAction')
        const icon = circle ? button.querySelector('svg') : null
        const coords = { x: 0, y: 0, innerX: 0, innerY: 0 }
        function paint() {
          const dy = circle ? 'calc(-50% + ' + coords.y + 'px)' : coords.y + 'px'
          if (!drawer) button.style.translate = coords.x + 'px ' + dy
          if (icon) icon.style.translate = coords.innerX * 0.65 + 'px ' + coords.innerY * 0.65 + 'px'
          if (text) text.style.translate = coords.innerX + 'px ' + coords.innerY + 'px'
        }
        const keys = text ? Object.keys(coords) : ['x', 'y']
        const follow = keys.map((key, i) =>
          gsap.quickTo(coords, key, {
            duration: i < 2 ? 0.23 : 0.17, ease: 'power3.out', onUpdate: paint,
          }),
        )
        const stop = () => {
          follow.forEach(fn => fn.tween.kill())
          gsap.killTweensOf(coords)
          button.style.removeProperty('translate')
          text?.style.removeProperty('translate')
          icon?.style.removeProperty('translate')
          motions.delete(button)
        }
        const reset = () => {
          follow.forEach(fn => fn.tween.pause())
          gsap.to(coords, {
            x: 0, y: 0, innerX: 0, innerY: 0, duration: 0.54,
            ease: 'back.out(1.08)', onUpdate: paint, onComplete: stop,
          })
        }
        const move = (e, entering) => {
          const b = button.getBoundingClientRect()
          if (!b.width || !b.height) return
          const dx = e.clientX - b.x + (drawer ? 0 : coords.x)
          const dy = e.clientY - b.y + (drawer ? 0 : coords.y)
          const x = dx - b.width / 2, y = dy - b.height / 2
          if (entering) {
            button.style.setProperty('--entry-x', gsap.utils.clamp(0,100,100 * dx / b.width) + '%')
            button.style.setProperty('--entry-y', gsap.utils.clamp(0,100,100 * dy / b.height) + '%')
          }
          const clamp = (v, limit) => gsap.utils.clamp(-limit, limit, v)
          const small = button.matches('.bar *, .filterBar *, .socialLinks a, .menu')
          const max = circle ? Math.min(34, b.width * 0.215) : small ? 6 : 12
          const weight = circle ? 0.68 : small ? 0.32 : 0.27
          if (drawer) {
            follow[2](clamp(x * 0.055, 9))
            follow[3](clamp(y * 0.16, 4))
            return
          }
          follow[0](clamp(x * weight, max))
          follow[1](clamp(y * (circle ? 0.68 : 0.38), max))
          if (text) {
            follow[2](clamp(x * (circle ? 0.23 : 0.11), circle ? 9 : 5))
            follow[3](clamp(y * (circle ? 0.24 : 0.15), circle ? 8 : 4))
          }
        }
        motions.set(button, { stop, move, reset })
        return button
      }
      function clear() {
        if (current) motions.get(current)?.reset()
        current = null
      }
      function move(e) {
        if (e.pointerType === 'touch') return
        const button = e.target.closest?.(selector)
        const entering = current !== button
        if (entering) clear()
        if (!button) return
        if (entering) {
          motions.get(button)?.stop()
          current = setup(button)
        }
        motions.get(button).move(e, entering)
      }
      const events = [
        [root, 'pointerover', move], [root, 'pointermove', move],
        [root, 'pointerleave', clear], [root, 'journey:stop', clear],
        [window, 'blur', clear], [window, 'scroll', clear],
      ]
      events.forEach(([node, name, fn]) => node.addEventListener(name, fn, { passive: true }))
      return () => {
        events.forEach(([node, name, fn]) => node.removeEventListener(name, fn))
        motions.forEach(m => m.stop())
      }
    })
    return () => mm.revert()
  }, [host])
}
