import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Go, Icon, useSite } from './ui'
import { ProductPhoto, products } from './Process'
import { previewEvent, previewsEnabled } from './Guide'

function SearchSample() {
  const { t } = useSite()
  // Centres of the three bottle photographs in the 390px-wide result screen.
  const centres = [[294,347],[103,347],[289,616]]
  return (
    <div className="queryDemo">
      <div className="queryBar">
        <Icon name="search" />
        <span className="queryWord">{t('Perfume', 'عطر')}</span>
        <span className="saleChip">{t('On sale', 'خصومات')}</span>
        <svg viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" fill="none">
          <path d="M2 6H18M2 14H18" />
          <circle cx="13" cy="6" r="2.3" fill="white" />
          <circle cx="7" cy="14" r="2.3" fill="white" />
        </svg>
      </div>
      <div className="queryResults">
        {products.slice(0, 3).map(([en, ar,,offer,file], i) => (
          <div key={en} className="resultMini" data-sale={offer}>
            <ProductPhoto file={file} x={centres[i][0]} y={centres[i][1]} size={132} />
            <span>{t(en, ar)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TokenSample() {
  const { t } = useSite()
  return (
    <div className="specDemo">
      <div className="tokenCap">
        <span className="tokenDot" /><bdi dir="ltr">action.primary</bdi>
        <Icon name="sun" /><Icon name="moon" />
      </div>
      <div className="tokenPress">
        <span><Icon name="bag" />{t('Add to cart','إضافة إلى السلّة')}</span>
        <span lang={t('ar','en')} dir={t('rtl','ltr')}><Icon name="bag" />{t('إضافة إلى السلّة','Add to cart')}</span>
        <span lang={t('ar','en')} dir={t('rtl','ltr')}><Icon name="check" />{t('تمّت الإضافة','Added')}</span>
      </div>
      <div className="miniSwatches"><i /><i /><i /><i /><i /></div>
    </div>
  )
}

// Move the artwork only. The anchor and its heading stay on a stable plane.
function useCardTilt(shelf) {
  useEffect(() => {
    const host = shelf.current
    const mm = gsap.matchMedia()
    mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const cleanups = [...host.querySelectorAll('.caseLink')].map(link => {
        const image = link.querySelector('.sampleImage')
        const rabbit = image.querySelector('.miniRabbit')
        const follow = (node, prop) => gsap.quickTo(node, prop, { duration: .38, ease: 'power3.out' })
        const axes = [follow(image, 'rotationX'), follow(image, 'rotationY')]
        if (rabbit) axes.push(follow(rabbit, 'xPercent'), follow(rabbit, 'rotation'))
        const reset = () => axes.forEach(to => to(0))
        function move(e) {
          if (e.pointerType === 'touch' || e.buttons || !previewsEnabled()) return
          const rect = link.getBoundingClientRect()
          const x = gsap.utils.clamp(-1, 1, 2 * (e.clientX - rect.left) / rect.width - 1)
          const y = gsap.utils.clamp(-1, 1, 2 * (e.clientY - rect.top) / image.offsetHeight - 1)
          axes[0](-3.2 * y)
          axes[1](4.4 * x)
          if (rabbit) { axes[2](5.6 * x); axes[3](3.5 * x) }
        }
        const events = [[link,'pointermove',move], [link,'pointerleave',reset],
          [link,'pointercancel',reset], [window,previewEvent,reset], [window,'blur',reset]]
        events.forEach(([node, type, fn]) => node.addEventListener(type, fn, { passive: true }))
        return () => {
          events.forEach(([node, type, fn]) => node.removeEventListener(type, fn))
          axes.forEach(fn => fn.tween.kill())
        }
      })
      return () => cleanups.forEach(clean => clean())
    })
    return () => mm.revert()
  }, [shelf])
}

// One animation plays at a time. Each card remains one ordinary, full-size link.
function useSamples(shelf, ar) {
  useEffect(() => {
    const host = shelf.current
    const cards = [...host.querySelectorAll('.caseLink')]
    const word = host.querySelector('.queryWord')
    const text = ar ? 'عطر' : 'Perfume'
    const sprite = host.querySelector('.miniRabbit')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const inView = new Set()
    let active, hovered, focused, timeline, timer, leaveTimer, index = 0
    const canPlay = () => !reduce.matches && !document.hidden && previewsEnabled()
    function stop() {
      clearTimeout(timer)
      clearTimeout(leaveTimer)
      timeline?.kill()
      timeline = null
      if (!active) return
      active.removeAttribute('data-playing')
      active.removeAttribute('data-stage')
      if (active.dataset.route === 'process') {
        word.textContent = text
        gsap.set(host.querySelectorAll('.resultMini'), { clearProps: 'transform,opacity,visibility' })
      }
      if (active.dataset.route === 'motion') sprite.style.backgroundPosition = ''
      active = null
    }
    function play(card, manual = false) {
      if (!card || !canPlay()) return
      // Claim an autoplay or briefly interrupted preview at its current frame.
      if (manual && active === card) {
        clearTimeout(timer)
        clearTimeout(leaveTimer)
        card.dataset.playing = 'hover'
        if (timeline.paused() && timeline.progress() < 1) timeline.resume()
        return
      }
      stop()
      active = card
      card.dataset.playing = manual ? 'hover' : 'auto'
      const stage = name => { card.dataset.stage = name }
      timeline = gsap.timeline()
      if (card.dataset.route === 'process') {
        const typed = { count: 0 }
        word.textContent = ''
        stage('typing')
        timeline.fromTo(card.querySelectorAll('.resultMini'),
          { opacity: .15, yPercent: 19 }, { opacity: 1, yPercent: 0, duration: .45, stagger: .09, ease: 'power3.out' }, .5)
        timeline.to(typed, { count: text.length, duration: .62, ease: 'none',
          onUpdate() { word.textContent = text.slice(0, Math.round(typed.count)) } }, 0)
        timeline.call(() => stage('results'), [], .75)
        // Apply the same sale flag as the interactive search study.
        const sale = [...card.querySelectorAll('[data-sale=true]')]
        const rest = card.querySelectorAll('[data-sale=false]')
        timeline.call(() => stage('sale'), [], 1.36)
          .to(rest, { scale: .8, autoAlpha: 0, duration: .21, ease: 'power2.in' }, 1.36)
          .to(sale, {
            xPercent: i => (i ? -1 : 1) * (ar ? -54.3 : 54.3),
            duration: .42, ease: 'power3.inOut',
          }, 1.5)
        if (!manual) {
          timeline.call(() => stage('results'), [], 2.6)
            .to(sale, { xPercent: 0, duration: .38, ease: 'power3.inOut' }, 2.6)
            .to(rest, { scale: 1, autoAlpha: 1, duration: .28 }, 2.78)
        }
      } else if (card.dataset.route === 'system') {
        timeline.call(() => stage('night'), [], .08)
        timeline.call(() => stage('mirror'), [], .7)
        timeline.call(() => stage('press'), [], 1.4)
        timeline.call(() => stage('done'), [], 1.64)
      } else {
        const at = { frame: 0 }
        timeline.to(at, { frame: 59, duration: 2.2, ease: 'none',
          onUpdate() {
            const i = Math.round(at.frame)
            sprite.style.backgroundPosition = ((i % 10) * 100 / 9) + '% ' + Math.floor(i / 10) * 20 + '%'
          },
        })
      }
      if (!manual) timer = setTimeout(() => { stop(); schedule(420) },
        card.dataset.route === 'process' ? 3240 : 2610)
    }
    function schedule(delay = 640) {
      if (!canPlay() || active || focused || hovered || !inView.size) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (active || focused || hovered || !canPlay()) return
        for (let i = 0; i < cards.length; i++) {
          const card = cards[index++ % cards.length]
          if (inView.has(card)) { play(card); break }
        }
      }, delay)
    }
    function sync() {
      clearTimeout(leaveTimer)
      const card = focused || hovered
      if (!canPlay() || !card || !inView.has(card)) { stop(); schedule(); return }
      play(card, true)
    }
    function enter(e) {
      if (e.pointerType === 'touch') return
      hovered = e.currentTarget
      sync()
    }
    function leave() {
      hovered = null
      if (focused || !active) return sync()
      timeline?.pause()
      clearTimeout(leaveTimer)
      leaveTimer = setTimeout(sync, 210)
    }
    function focus(e) { focused = e.currentTarget; sync() }
    function blur() { focused = null; sync() }
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting && e.intersectionRatio >= .4) inView.add(e.target)
        else inView.delete(e.target)
      }
      if (focused || hovered) sync()
      else {
        if (active && !inView.has(active)) stop()
        schedule()
      }
    }, { threshold: [0, .4] })
    const events = [[window, previewEvent, sync], [document, 'visibilitychange', sync], [reduce, 'change', sync]]
    cards.forEach(card => {
      observer.observe(card)
      events.push([card, 'pointerenter', enter], [card, 'pointerleave', leave], [card, 'focus', focus], [card, 'blur', blur])
    })
    events.forEach(([el, name, fn]) => el.addEventListener(name, fn))
    return () => {
      observer.disconnect()
      events.forEach(([el, name, fn]) => el.removeEventListener(name, fn))
      stop()
    }
  }, [shelf, ar])
}

export default function StudioCards() {
  const shelf = useRef(null)
  const { t, ar, asset } = useSite()
  useSamples(shelf, ar)
  useCardTilt(shelf)
  return (
    <div className="shelf" ref={shelf}>
      {[
        ['process', t('Search and filters', 'البحث والتصفية'), <SearchSample key={String(ar)} />],
        ['system', t('Design systems', 'أنظمة التصميم'), <TokenSample />],
        ['motion', t('Motion experiments', 'تجارب الحركة'),
          <span className="miniRabbit" style={{ backgroundImage: 'url("' + asset('responsive/rabbit-sprite.webp') + '")' }} />],
      ].map(([route, title, sample]) => (
        <Go to={route} className="caseLink" key={route}>
          <div className={'sampleImage ' + route} aria-hidden="true">{sample}</div>
          <h3>{title}<span className="cardArrow"><Icon name="arrow" /></span></h3>
        </Go>
      ))}
    </div>
  )
}
