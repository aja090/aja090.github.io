import { projects } from './content/routes.mjs'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Img, Go, Icon, useSite } from './ui'
import { workOrder } from './content/work.mjs'
import { limitedConnection } from './loading'

import { art } from './content/covers.mjs'

export function Cover({ id, priority = false }) {
  const { label } = useSite()
  return (
    <div className={'plate plate-' + id} dir="ltr" aria-hidden>
      <div className="plateInner">
        {art[id]?.map((file, i) => (
          <div key={file} className={'panelShot shot' + i}>
            <Img
              file={file}
              preview={
                ['ka', 'testing', 'isnad', 'khan'].includes(id) ? '(max-width:740px) 84vw, 55vw' : true
              }
              loading={priority ? 'eager' : 'lazy'}
            />
          </div>
        ))}
        {id === 'hareer' && <Img className="mascot" file="bunny.png" />}
        {id === 'baity' && <Img className="estate" file="villa.png" />}
        {!art[id] && <span className="monogram">{label('work/' + id)}</span>}
      </div>
    </div>
  )
}

// Use a real anchor for the entire target. A non-interactive preview follows
// the pointer, so the destination is identical for mouse, touch and keyboard.
export function CaseLink({ id, mode = 'tile', children, priority = false, cover = id, hash = '' }) {
  const { t, label } = useSite()
  const next = mode === 'next'
  return (
    <Go
      data-project={id}
      className={'projectAnchor ' + mode}
      to={'work/' + id}
      hash={hash}
      aria-label={next ? t('Next case', 'المشروع التالي') + ' · ' + label('work/' + id) : undefined}
    >
      {mode === 'tile' && <Cover id={cover} priority={priority} />}
      {children}
      {next && (
        <div className="peek">
          <Cover id={id} />
        </div>
      )}
    </Go>
  )
}
// The disc lives outside the transformed cards. Only the disc uses GSAP
// coordinates. Its child supplies the centring offset in both directions.
export function ProjectCursor({ prefetch }) {
  const { t, ar } = useSite()
  const host = useRef(null)
  useEffect(() => {
    const box = host.current,
      frame = box.closest('.page')
    const next = frame.querySelector('a.projectAnchor.next')
    const prepared = new Set()
    function prepare(a) {
      if (!a || prepared.has(a.href) || limitedConnection()) return
      prepared.add(a.href)
      prefetch?.(a.getAttribute('href'))
      a.querySelectorAll('.plate img').forEach((img) => {
        img.loading = 'eager'
        img.decode?.().catch(() => {})
      })
    }
    const observer =
      next &&
      typeof IntersectionObserver !== 'undefined' &&
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) prepare(next)
        },
        { rootMargin: '700px 0px' },
      )
    if (observer) observer.observe(next)
    const target = (node) => node?.closest?.('.projectAnchor:is(.tile,.next)')
    const warm = (e) => prepare(target(e.target))
    frame.addEventListener('focusin', warm)
    frame.addEventListener('pointerover', warm)
    const mm = gsap.matchMedia()
    mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const x = gsap.quickTo(box, 'x', { duration: 0.23, ease: 'power3.out' })
      const y = gsap.quickTo(box, 'y', { duration: 0.23, ease: 'power3.out' })
      const disc = box.firstElementChild
      let active, point, tick
      const hide = () => {
        point = null
        if (!active) return
        active = null
        box.removeAttribute('data-following')
        gsap.to(disc, { scale: 0.42, autoAlpha: 0, duration: 0.19, ease: 'power2.out', overwrite: true })
      }
      const update = (node) => {
        const a = target(node)
        if (!a || !frame.contains(a)) return hide()
        const first = !active
        if (a !== active) {
          active = a
          box.setAttribute('data-following', '')
          box.dataset.next = String(a.classList.contains('next'))
          if (first) {
            gsap.fromTo(
              disc,
              { scale: 0.52, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.32, ease: 'back.out(1.25)', overwrite: true },
            )
          }
        }
        const pad = disc.offsetWidth / 2 + 3
        const left = gsap.utils.clamp(pad, document.documentElement.clientWidth - pad, point[0])
        const top = gsap.utils.clamp(pad, innerHeight - pad, point[1])
        if (first) {
          x.tween.pause()
          y.tween.pause()
          gsap.set(box, { x: left, y: top })
        } else {
          x(left)
          y(top)
        }
      }
      function move(e) {
        if (e.pointerType === 'touch' || e.buttons) return hide()
        point = [e.clientX, e.clientY]
        update(e.target)
      }
      function scroll() {
        if (active && !tick)
          tick = requestAnimationFrame(() => {
            tick = 0
            if (point) update(document.elementFromPoint(...point))
          })
      }
      const events = [
        [frame, 'pointermove', move],
        [frame, 'pointerleave', hide],
        [frame, 'pointerdown', hide],
        [frame, 'journey:stop', hide],
        [frame, 'journey:pin', hide],
        [window, 'resize', hide],
        [window, 'scroll', scroll],
        [window, 'blur', hide],
      ]
      events.forEach(([node, name, fn]) => node.addEventListener(name, fn, { passive: true }))
      return () => {
        events.forEach(([node, name, fn]) => node.removeEventListener(name, fn))
        cancelAnimationFrame(tick)
        gsap.killTweensOf([box, disc])
        box.removeAttribute('data-following')
        disc.removeAttribute('style')
      }
    })
    return () => {
      observer?.disconnect()
      frame.removeEventListener('focusin', warm)
      frame.removeEventListener('pointerover', warm)
      mm.revert()
    }
  }, [ar, prefetch])
  return (
    <div ref={host} className="projectPointer" aria-hidden="true">
      <div>
        <span>{t('View', 'عرض')}</span>
        <span>{t('Next case', 'التالي')}</span>
      </div>
    </div>
  )
}

export function AdditionalWork() {
  const { label, t } = useSite()
  const descriptions = {
    testing: ['Try a design preference test', 'جرّب اختبار تفضيل التصميم'],
    khan: ['Guest feedback & website', 'تقييم الزيارة والموقع'],
    pharmasale: ['Pharmacy orders', 'طلبات الصيدليات'],
    ka: ['Residential management dashboard', 'لوحة إدارة المجمّعات السكنية'],
    fitness: ['Logo & fitness app', 'شعار وتطبيق لياقة'],
  }
  const entries = workOrder.filter((id) => descriptions[id]).map((id) => [id, ...descriptions[id]])
  return (
    <section className="collection contained" aria-labelledby="additional">
      <h2 id="additional" className="eyebrow">
        {t('More selected work', 'أعمال مختارة أخرى')}
      </h2>
      {entries.map(([id, en, ar]) => (
        <CaseLink id={id} mode="row" key={id}>
          <Cover id={id} />
          <strong>{label('work/' + id)}</strong>
          <span>{t(en, ar)}</span>
          <Icon name="arrow" sz={28} />
        </CaseLink>
      ))}
      <div className="allCenter">
        <Go to="work" className="moreProjects">
          <span className="magnetText">{t('All projects', 'كل المشاريع')}</span>
          <sup>{Object.keys(projects).length}</sup>
        </Go>
      </div>
    </section>
  )
}

// One screen-space preview for the entire list. Changing rows only moves the filmstrip.
export function ListPreview() {
  const { t } = useSite(),
    root = useRef(null)
  const ids = workOrder
  useEffect(() => {
    const host = root.current,
      frame = host.closest('.page')
    const mm = gsap.matchMedia()
    mm.add(
      '(min-width:851px) and (pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)',
      () => {
        const art = host.querySelector('.previewWindow')
        const badge = host.querySelector('.previewDisc')
        const track = host.querySelector('.previewTrack')
        const layers = [art, badge]
        gsap.set(layers, { xPercent: -50, yPercent: -50 })
        // The label is a cursor, never a second button. Only the art trails.
        const followX = gsap.quickTo(art, 'x', { duration: 0.32, ease: 'power3.out' })
        const followY = gsap.quickTo(art, 'y', { duration: 0.32, ease: 'power3.out' })
        const moveBadge = gsap.quickSetter(badge, 'css')
        const all = frame.querySelector('.allCenter')
        let current = null,
          pointer = null,
          tick = 0
        const hide = () => {
          if (!current) return
          current.removeAttribute('data-view')
          current = null
          gsap.set(badge, { autoAlpha: 0, overwrite: 'auto' })
          gsap.to(art, {
            autoAlpha: 0,
            scale: 0.84,
            duration: 0.16,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }
        function reset() {
          pointer = null
          hide()
        }
        function position(target) {
          const row = target?.closest?.('.projectAnchor.row')
          if (!row || !frame.contains(row) || !pointer || frame.hasAttribute('data-leaving'))
            return hide()
          const index = ids.indexOf(row.dataset.project)
          if (index < 0) return hide()
          const [x, y] = pointer
          const r = row.getBoundingClientRect()
          if (y < r.top || y >= r.bottom || x < r.left || x >= r.right) return hide()
          const radius = badge.offsetWidth / 2 + 3
          const right = Math.min(r.right, document.documentElement.clientWidth)
          const bottom = Math.min(r.bottom, innerHeight)
          const top = Math.max(0, r.top)
          const w = art.offsetWidth,
            h = art.offsetHeight
          const vw = document.documentElement.clientWidth
          const ceiling = (all?.getBoundingClientRect().top ?? innerHeight) - 14 - h / 2
          const start = current === null
          if (row !== current) {
            current?.removeAttribute('data-view')
            // Avoid showing unrelated projects when skipping rows or changing a filter.
            gsap.killTweensOf(track)
            const old = current ? ids.indexOf(current.dataset.project) : index
            const forward = old < index
            // Only the two involved covers belong in the filmstrip. A skip
            // from the first to the last row must not flash any other work.
            for (const [n, plate] of Array.from(track.children).entries()) {
              plate.hidden = n !== old && n !== index
            }
            gsap.set(track, { yPercent: start || forward ? 0 : -100 })
            if (start) {
              gsap.fromTo(
                art,
                { autoAlpha: 0, scale: 0.78 },
                { autoAlpha: 1, scale: 1, ease: 'power3.out', duration: 0.33, overwrite: 'auto' },
              )
              gsap.fromTo(
                badge,
                { scale: 0.7 },
                { scale: 1, duration: 0.2, ease: 'power3.out', overwrite: 'auto' },
              )
            } else {
              gsap.to(track, {
                yPercent: forward ? -100 : 0,
                duration: 0.32,
                ease: 'power3.out',
                overwrite: true,
              })
            }
            current = row
          }
          // Keep every pixel of View on the active link, including at row seams.
          // A sliver at the viewport edge uses the ordinary hand cursor.
          const show = bottom - top >= radius * 2
          const bx = gsap.utils.clamp(r.left + radius, right - radius, x)
          const by = gsap.utils.clamp(top + radius, bottom - radius, y)
          row.toggleAttribute('data-view', show && bx === x && by === y)
          moveBadge({ x: bx, y: by, autoAlpha: show ? 1 : 0 })
          const travel = Math.max(0, Math.min(vw * 0.166, 308) - w / 2)
          const cx = vw / 2 + travel * Math.tanh((x - vw / 2) / (vw * 0.24))
          const cy = Math.min(ceiling, gsap.utils.clamp(h / 2 + 72, innerHeight - h / 2 - 12, y))
          if (start) {
            followX.tween.pause()
            followY.tween.pause()
            gsap.set(art, { x: cx, y: cy })
          } else {
            followX(cx)
            if (gsap.getProperty(art, 'y') > ceiling) {
              followY.tween.pause()
              gsap.set(art, { y: ceiling })
            }
            followY(cy)
          }
        }
        function move(e) {
          if (e.pointerType === 'touch' || e.buttons) return reset()
          pointer = [e.clientX, e.clientY]
          position(e.target)
        }
        function scroll() {
          if (!pointer || tick) return
          tick = requestAnimationFrame(() => {
            tick = 0
            if (pointer && document.elementFromPoint) position(document.elementFromPoint(...pointer))
          })
        }
        const events = [
          [frame, 'pointermove', move],
          [frame, 'pointerover', move],
          [frame, 'pointerleave', reset],
          [frame, 'pointerdown', reset],
          [frame, 'journey:stop', reset],
          [window, 'keydown', reset],
          [window, 'blur', reset],
          [window, 'resize', scroll],
          [window, 'scroll', scroll],
        ]
        events.forEach(([node, event, handler]) =>
          node.addEventListener(event, handler, { passive: true }),
        )
        return () => {
          events.forEach(([node, event, handler]) => node.removeEventListener(event, handler))
          cancelAnimationFrame(tick)
          current?.removeAttribute('data-view')
          for (const plate of track.children) plate.hidden = false
          gsap.killTweensOf([...layers, track])
          gsap.set(layers, { autoAlpha: 0 })
        }
      },
    )
    return () => mm.revert()
  }, [])
  return (
    <div ref={root} className="previewCursor" aria-hidden="true">
      <div className="previewWindow">
        <div className="previewTrack">
          {ids.map((id) => (
            <Cover id={id} key={id} />
          ))}
        </div>
      </div>
      <div className="previewDisc">{t('View', 'عرض')}</div>
    </div>
  )
}
