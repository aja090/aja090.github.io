import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Guide from './Guide'
import { ParcelRabbit } from './Cart'
import { Img, Icon, useSite } from './ui'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ShoppingDemo() {
  const { t, ar } = useSite()
  const scene = useRef(null)
  const player = useRef({ frame: 0, view: null })
  const flight = useRef(null)
  const pending = useRef(0)
  const claimed = useRef(false)
  const automatic = useRef(false)
  const [quantity, setQuantity] = useState(0)
  const [preview, setPreview] = useState(false)
  const [phase, setPhase] = useState('idle')
  const [saved, setSaved] = useState(false)
  const [closed, setClosed] = useState(false)
  const count = preview ? 1 : quantity
  const close = useRef(null)
  const reopen = useRef(null)

  useEffect(() => () => flight.current?.kill(), [])

  function resetPose() {
    player.current.frame = 0
    player.current.view?.goToAndStop(0, true)
  }
  function clearMotion() {
    flight.current?.kill()
    flight.current = null
    resetPose()
    gsap.set(scene.current.querySelectorAll('.flightLayer,.flyingBlush,.parcelHost,.productVeil'), {
      clearProps: 'transform,opacity,visibility',
    })
  }
  function releasePreview(reason) {
    if (!automatic.current || reason === 'unmount') return
    automatic.current = false
    const find = gsap.utils.selector(scene.current)
    flight.current?.kill()
    // Always let the real controls take over. A practice item is never
    // subtracted from, or carried into, a visitor's actual quantity.
    setPhase('idle')
    if (reason === 'hover' && !reduced()) {
      flight.current = gsap.timeline()
        .to(find('.flightLayer'), { opacity: 0, duration: 0.14 }, 0)
        .to(find('.productVeil'), { opacity: 0, duration: 0.2 }, 0)
        .to(find('.parcelHost'), { scaleY: 1, yPercent: 0, duration: 0.18 }, 0)
        .call(() => { resetPose(); setPreview(false) }, [], 0.18)
    } else {
      clearMotion()
      setPreview(false)
    }
  }

  function arrive(demo) {
    if (demo) setPreview(true)
    else {
      const added = pending.current
      pending.current = 0
      setQuantity(n => n + added)
    }
    setPhase('added')
  }

  function add(demo) {
    if (closed || (demo && claimed.current)) return
    if (!demo) {
      claimed.current = true
      // Multiple deliberate taps before delivery share the current trip.
      pending.current++
      if (pending.current > 1) return
    }
    clearMotion()
    setPreview(false)
    automatic.current = demo
    if (reduced()) {
      arrive(demo)
      flight.current = gsap.delayedCall(0.9, () => setPhase('idle'))
      return
    }
    setPhase('flying')
    const find = gsap.utils.selector(scene.current)
    const state = player.current
    const stage = scene.current
    const box = stage.querySelector('.parcelHost')
    const photo = stage.querySelector('.productVeil')
    const layer = stage.querySelector('.flightLayer')
    const product = stage.querySelector('.flyingBlush')
    const journey = { p: 0 }
    // Measure in stage space. The hero and farm transitions transform their
    // parent layers, so these positions stay registered while scrolling.
    const draw = () => {
      const area = stage.getBoundingClientRect()
      if (!area.width || !area.height) return
      const start = photo.getBoundingClientRect()
      const end = box.getBoundingClientRect()
      const x0 = start.left + start.width * .46 - area.left
      const y0 = start.top + start.height * .5 - area.top
      const x1 = end.left + end.width * .5 - area.left
      const y1 = end.top + end.height * .64 - area.top
      const p = journey.p
      const u = p * p * (3 - 2 * p)
      const x = x0 + (x1 - x0) * u
      const y = y0 + (y1 - y0) * p * p - area.height * .91 * p * (1 - p)
      layer.style.transform = 'translate3d(' + x * 100 / area.width + '%,' + y * 100 / area.height + '%,0)'
    }
    const tl = gsap.timeline()
    flight.current = tl
    draw()
    tl.fromTo(product, { xPercent: -50, yPercent: -50, scale: 1.04, rotation: -10, autoAlpha: 0 },
      { scale: 1.19, rotation: 6, autoAlpha: 1, duration: .19, ease: 'power2.out' }, .05)
      .to(find('.productVeil'), { opacity: 1, duration: .09 }, .035)
      .to(journey, { p: 1, duration: .625, ease: 'power1.in', onUpdate: draw }, .065)
      .to(product, { rotation: 26, scale: .17, duration: .58, ease: 'power2.in' }, .11)
      .to(product, { autoAlpha: 0, duration: .045 }, .65)
      .to(state, {
        frame: 46, duration: 46 / 60, ease: 'none',
        onUpdate: () => state.view?.goToAndStop(state.frame, true),
      }, .355)
      .to(box, { scaleY: .95, yPercent: 2, duration: .09 }, .685)
      .call(() => arrive(demo), [], .69)
      .to(box, { scaleY: 1, yPercent: 0, duration: .39, ease: 'back.out(1.9)' }, .775)
      .to(find('.productVeil'), { opacity: 0, duration: .32, ease: 'power2.out' }, .745)
      .call(() => setPhase('idle'), [], 1.47)
  }

  function toggleSheet() {
    claimed.current = true
    if (pending.current) arrive(false)
    automatic.current = false
    clearMotion()
    setPhase('idle')
    setPreview(false)
    setClosed(!closed)
    requestAnimationFrame(() => (closed ? close : reopen).current?.focus({ preventScroll: true }))
  }

  return (
    <div className="showArt shopArt" ref={scene} dir="ltr" role="group"
      aria-label={t('Try the Hareer cart', 'جرّب سلّة حرير')}>
      <span className="cartSightline" aria-hidden="true" />
      <Guide
        watch=".cartSightline" inset={68} threshold={1}
        delay={620} repeat={2550}
        steps={[[ '.addLabel', () => add(true), 2840, 0.64, 0.58 ]]}
        onStop={releasePreview}
      />
      <svg className="shopGleam" viewBox="0 0 120 128" aria-hidden="true">
        <path d="M44 16C45 46 52 55 84 60 52 64 46 76 44 106 39 74 34 65 4 60 34 56 41 45 44 16Z" />
        <path d="M96 0Q98 19 116 22Q98 25 96 45Q93 25 76 22Q94 19 96 0Z" />
      </svg>
      <div className="showPhone demoPhone" dir={ar ? 'rtl' : 'ltr'} data-closed={closed}>
        <div className="demoListing" hidden={!closed}>
          <Img file="blush.png" preview="(max-width:740px) 32vw, 190px" />
          <strong>{t('Peach blush','بلاشر خوخي ناعم')}</strong>
          <button ref={reopen} onClick={toggleSheet}>{t('View product', 'عرض المنتج')}</button>
        </div>
        <div className="demoSheet" hidden={closed}>
          <Img file="qview.png" alt={t('Hareer quick view · Peach blush','العرض السريع في حرير، بلاشر خوخي ناعم')} />
          <div className="sheetTools" dir="ltr">
            <button className="saveBlush" aria-pressed={saved} onClick={() => setSaved(v => !v)}
              aria-label={saved ? t('Remove from favorites', 'حذف من المفضلة') : t('Save to favorites', 'إضافة إلى المفضلة')}>
              <Icon name="heart" />
            </button>
            <button className="dismissBlush" ref={close} onClick={toggleSheet}
              aria-label={t('Close product details', 'إغلاق تفاصيل المنتج')}><Icon name="x" /></button>
          </div>
          <span className="productVeil" aria-hidden="true" />
          <div className="addTray">
            <button className="addLabel" data-quick="" data-direct="true" onClick={() => add(false)} data-phase={phase}
              aria-label={t('Add blush to cart', 'أضف البلاشر إلى السلّة')}>
              <Icon name={phase === 'added' ? 'check' : 'plus'} />
              {phase === 'added' ? t('Added', 'تمت الإضافة') :
                phase === 'flying' ? t('Adding…', 'جارٍ الإضافة…') : t('Add to cart', 'أضف إلى السلّة')}
            </button>
          </div>
        </div>
      </div>
      <span className="parcelHost" aria-hidden="true"><ParcelRabbit player={player} /></span>
      <div className="showBasket" dir={ar ? 'rtl' : 'ltr'}>
        <span aria-hidden="true"><Icon name="bag" /><span>{t('Cart', 'السلّة')}</span><b key={count} dir="ltr"><span>{count}</span></b></span>
        <span role="status" className="sr">{t('Items in cart: ', 'عدد المنتجات في السلّة ')}{quantity}</span>
        {quantity > 0 && (
          <button onClick={() => {
            setPhase(pending.current ? 'flying' : 'idle')
            setQuantity(n => Math.max(0, n - 1))
          }} aria-label={t('Remove one blush', 'احذف قطعة من السلّة')}>
            <Icon name="minus" />
          </button>
        )}
      </div>
      <span className="flightLayer" aria-hidden="true"><Img className="flyingBlush" file="blush.png" preview="(max-width:740px) 32vw, 190px" /></span>
    </div>
  )
}
