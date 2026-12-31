import { useRef, useEffect } from 'react'
import { Img, Icon, useSite } from './ui'
import { whenNear } from './loading'

// The Lottie artwork and timing both come from the Hareer Add to Cart V1 handoff.
export function ParcelRabbit({ player }) {
  const rabbit = useRef(null)
  useEffect(() => {
    const container = rabbit.current
    let gone = false,
      instance
    const svg = window.SVGSVGElement?.prototype
    if (!svg?.getScreenCTM && !svg?.createSVGRect) return
    const stop = whenNear(container, () =>
      Promise.all([
        import('lottie-web/build/player/lottie_light.min.js'),
        import('./content/parcel.json'),
      ])
        .then(([{ default: lottie }, { default: animationData }]) => {
          if (gone) return
          instance = lottie.loadAnimation({
            container,
            renderer: 'svg',
            loop: false,
            autoplay: false,
            animationData: JSON.parse(JSON.stringify(animationData)),
            rendererSettings: { progressiveLoad: false },
          })
          function ready() {
            if (gone) return
            instance.goToAndStop(player.current.frame, true)
            container.classList.add('loaded')
          }
          instance.addEventListener('DOMLoaded', ready)
          player.current.view = instance
          if (instance.isLoaded) ready()
        })
        .catch(() => {
          container.classList.remove('loaded')
        }),
    )
    return () => {
      stop()
      gone = true
      container.classList.remove('loaded')
      instance?.destroy()
      player.current.view = null
    }
  }, [player])
  return (
    <>
      <span ref={rabbit} className="rabbitMotion" />
      <Img file="parcel-idle.png" />
    </>
  )
}

export function Cart({ player }) {
  const { t } = useSite()
  return (
    <>
      <span className="cartResult">
        <span className="confirmIcon">
          <Icon name="check" sz={27} />
        </span>
        <span>{t('Added to cart', 'تمّت الإضافة إلى السلّة')}</span>
      </span>
      <span className="quickProduct">
        <span className="productStart">
          <Img file="perfume.png" preview="(max-width:740px) 42vw, 220px" loading="eager" />
        </span>
        <span className="cartTap">
          <Icon name="plus" sz={18} />
          {t('Add to cart', 'إضافة إلى السلّة')}
        </span>
      </span>
      <span className="parcelBar">
        <span className="carrier">
          <ParcelRabbit player={player} />
        </span>
        <span className="basketState">
          <span>{t('Cart', 'السلّة')}</span>
          <span className="basketCount">
            <span>{t('Empty', 'فارغة')}</span>
            <span>{t('1 item', 'منتج واحد')}</span>
          </span>
        </span>
        <span className="basketGo">
          <Icon name="bag" sz={22} />
          <span className="badge">1</span>
        </span>
      </span>
      <span className="flightMask">
        <Img
          className="flyingItem"
          file="perfume.png"
          preview="(max-width:740px) 42vw, 220px"
          loading="eager"
        />
      </span>
      <span className="again">
        <Icon name="back" sz={16} />
        {t('Replay', 'إعادة التشغيل')}
      </span>
    </>
  )
}

export function animateCart(tl, find, player) {
  const start = find('.productStart'),
    box = find('.carrier'),
    stage = find('.s0'),
    fly = find('.flyingItem')
  player.current.frame = 0
  const state = { progress: 0 }
  const dimensions = () => {
    const original = start.getBoundingClientRect(),
      target = box.getBoundingClientRect(),
      area = stage.getBoundingClientRect()
    // Convert viewport measurements to local pixels, including during press feedback.
    const scaleX = area.width / stage.offsetWidth || 1
    const scaleY = area.height / stage.offsetHeight || 1
    const p = state.progress
    const lift = 1 - (1 - Math.min(1, p / 0.15)) ** 3
    const t = Math.max(0, Math.min(1, (p - 0.15) / 0.45)) ** 2
    const x0 = (original.left - area.left + original.width / 2) / scaleX
    const y0 = (original.top - area.top + original.height / 2) / scaleY - 34 * lift
    const x2 = (target.left - area.left + target.width / 2) / scaleX
    const y2 = (target.top - area.top + (target.height * 50) / 78) / scaleY
    const x = x0 + (x2 - x0) * (2 * t * (1 - t) * 0.78 + t * t)
    const y = y0 + (y2 - y0) * (2 * t * (1 - t) * 0.25 + t * t)
    const size = (original.width / scaleX + (122 - original.width / scaleX) * lift) * (1 - t) + 14 * t
    fly.style.transform =
      'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(' + size / 122 + ')'
    fly.parentElement.style.clipPath =
      'inset(0 0 ' +
      Math.max(0, (area.bottom - target.top - (target.height * 54) / 78) / scaleY) +
      'px 0)'
  }
  // Keep the source photo anchor stationary, including while scrubbing backwards.
  tl.to(find('.cartTap'), { scale: 0.96, duration: 0.05, ease: 'power2.out' }, 0)
    .to(find('.cartTap'), { scale: 1, duration: 0.05, ease: 'power2.out' }, 0.05)
    .set(fly, { opacity: 1 }, 0.1)
    .set(start, { opacity: 0 }, 0.1)
    .to(find('.cartTap'), { opacity: 0, y: 38, duration: 0.25, ease: 'power2.out' }, 0.1)
    .to(state, { progress: 0.6, duration: 0.6, ease: 'none', onUpdate: dimensions }, 0.1)
    .to(
      player.current,
      {
        frame: 46,
        ease: 'none',
        duration: 46 / 60,
        onUpdate: () => player.current.view?.goToAndStop(player.current.frame, true),
      },
      22 / 60,
    )
    .to(fly, { opacity: 0, duration: 0.05, ease: 'power2.out' }, 0.7)
    .fromTo(find('.badge'), { scale: 0 }, { scale: 1, duration: 0.2, ease: 'back.out(1.6)' }, 0.7)
    .to(find('.basketCount'), { yPercent: -50, duration: 0.15, ease: 'power2.out' }, 0.7)
    .fromTo(
      find('.cartResult'),
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' },
      0.72,
    )
    .fromTo(find('.again'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16 }, 0.96)
  dimensions()
  return dimensions
}
