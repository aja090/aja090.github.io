import { useEffect } from 'react'
import { gsap } from 'gsap'
import ShoppingDemo from './ShoppingDemo'
import { Go, Img, Icon, useSite } from './ui'

// Native page offsets remain stable for deep links, history and language changes.
// Read all bounds together, then move only the layers inside each section.
export function useHomeScroll(bench) {
  useEffect(() => {
    const panel = bench.current
    const root = panel?.closest('.home')
    if (!root) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scenes = [...root.querySelectorAll('main > section, #contact')]
      const limit = gsap.utils.clamp(0, 1)
      const smooth = x => { const v = limit(x); return v * v * (3 - 2 * v) }
      const variables = ['--arrival', '--departure', '--arc', '--lift', '--sky', '--villa', '--route', '--pin', '--veil', '--reveal', '--slide', '--rise', '--ready', '--methods', '--profiles']
      const farm = root.querySelector('.farmArt')
      const rows = [...root.querySelectorAll('.collection .projectAnchor.row')]
      const cards = [...panel.querySelectorAll('.caseLink')]
      const shelf = panel.querySelector('.shelf')
      const panelIndex = scenes.indexOf(panel)
      const collectionIndex = scenes.indexOf(root.querySelector('.collection'))
      if (panelIndex < 0 || !shelf || !farm?.parentElement) return
      const farmContainer = farm.parentElement
      const invitation = root.querySelector('#contact .invitation')
      const availability = root.querySelector('#contact .available')
      let tick = 0
      let disposed = false
      const update = () => {
        tick = 0
        // React can detach a route's refs before passive effects are cleaned up.
        // A pending scroll frame must only measure its own mounted section.
        if (disposed || bench.current !== panel || !panel.isConnected) return
        const vh = Math.max(1, window.innerHeight)
        const boxes = scenes.map(el => el.getBoundingClientRect())
        const farmBounds = farmContainer.getBoundingClientRect()
        // Reconstruct the untransformed art position. On phones the picture
        // comes after the text, so its journey starts later.
        const artTop = farmBounds.top + farm.offsetTop
        const reveal = (vh - artTop) / Math.max(1, Math.min(vh * .76, farm.offsetHeight * 1.08))
        // Local offsets ignore the animated children's transforms, including
        // when three cards change from one line to a vertical list.
        const collection = boxes[collectionIndex]
        const shelfTop = boxes[panelIndex].top + shelf.offsetTop
        const cardOffsets = cards.map((card, i) => {
          const column = cards.filter((other, j) => j < i && other.offsetTop === card.offsetTop).length
          return { card, top: shelfTop + card.offsetTop, column }
        })
        const reveals = collection ? rows.map(row => [row, collection.top + row.offsetTop]) : []
        const headingY = invitation?.offsetTop ?? 0
        const statusY = availability?.offsetTop ?? 0
        // Re-arm below the fold only. The same row enters 70ms apart in
        // reading order, independent of wheel speed. History stays visible.
        for (const { card, top, column } of cardOffsets) {
          if (top >= vh + 20 && card.dataset?.arrival !== 'waiting') {
            card.setAttribute('data-arrival', 'waiting')
          } else if (top < vh - 12 && card.dataset?.arrival === 'waiting') {
            card.style.setProperty('--delay', (top < vh * .5 ? 0 : column * 70) + 'ms')
            card.setAttribute('data-arrival', 'shown')
          }
        }
        for (const [el, y] of reveals) {
          const value = (1 - smooth((vh - y) / (vh * .33))).toFixed(4)
          if (el.style.getPropertyValue('--enter') !== value) el.style.setProperty('--enter', value)
        }
        scenes.forEach((el, i) => {
          const { top, bottom } = boxes[i]
          // A short footer can reach the bottom before its top reaches mid-screen.
          const distance = i === scenes.length - 1 ? Math.min(bottom - top, vh) : vh
          const progress = limit((vh - top) / Math.max(1, distance * 0.78))
          const from = 1 - smooth(progress)
          const exit = limit(1 - bottom / vh)
          const arc = Math.sin(Math.PI * progress)
          const write = (name, value) => {
            const n = value.toFixed(4)
            if (el.style.getPropertyValue(name) !== n) el.style.setProperty(name, n)
          }
          write('--arrival', from)
          write('--departure', smooth(exit))
          if (i === 0) write('--lift', smooth(exit / .72))
          if (el.classList.contains('baity')) {
            write('--sky', smooth((vh - top) / (vh * .65)))
            write('--villa', 1 - smooth((reveal - .21) / .77))
            write('--route', 1 - smooth((reveal - .11) / .72))
            write('--pin', 1 - smooth((reveal - .54) / .36))
          }
          if (el.id === 'contact') {
            // The mint surface recedes over an already-present contact panel.
            // Clamp the last frame to the actual document end on tall screens.
            const reveal = limit((vh - top) / Math.max(1, distance))
            const veil = Math.sin(Math.PI * reveal)
            const lip = Math.min(vh * .066, innerWidth * .052, 74) * veil
            // Stop at the curve even on short screens or a two-line status.
            const rise = Math.max(0, Math.min(headingY - lip - 14, (1 - reveal) * Math.min(360, vh * .35)))
            write('--veil', veil)
            write('--rise', rise)
            write('--ready', smooth((statusY - rise - lip - 3) / 24))
            write('--slide', 1 - smooth((reveal - .23) / .77))
            write('--methods', 1 - smooth((reveal - .45) / .42))
            write('--profiles', 1 - smooth((reveal - .68) / .32))
            write('--reveal', 1 - reveal)
          } else write('--arc', arc)
        })
      }
      const schedule = () => {
        if (!disposed && !tick) tick = requestAnimationFrame(update)
      }
      const observer = new ResizeObserver(schedule)
      scenes.forEach(el => observer.observe(el))
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      update()
      return () => {
        disposed = true
        observer.disconnect()
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
        cancelAnimationFrame(tick)
        cards.forEach(el => {
          el.removeAttribute('data-arrival')
          el.style.removeProperty('--delay')
        })
        rows.forEach(el => el.style.removeProperty('--enter'))
        scenes.forEach(el => variables.forEach(k => el.style.removeProperty(k)))
      }
    })
    return () => media.revert()
  }, [bench])
}

function FarmScene() {
  const { t } = useSite()
  const route = 'M365 288C298 242 337 81 189 92S45 176 38 227S116 282 150 241'
  return (
    <Go to="work/baity" className="showArt farmArt" dir="ltr"
      aria-label={t('Explore Baity farm search', 'اكتشف البحث عن المزارع في بيتي')}>
      <svg className="farmMap" viewBox="0 0 600 600" fill="none" aria-hidden="true">
        <defs>
          <mask id="farmRoute" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
            <path className="routeTrace" pathLength="1" d={route} stroke="white" strokeWidth="9" strokeDasharray="1" />
          </mask>
        </defs>
        <path d={route} mask="url(#farmRoute)" stroke="currentColor" strokeWidth="2.8"
          strokeDasharray="6 10" strokeLinecap="round" />
      </svg>
      <span className="showPhone farmPhone"><Img file="farm.png" /></span>
      <Img file="villa.png" className="island" />
      <svg className="farmPin" viewBox="0 0 58 72" aria-hidden="true">
        <path fill="#133855" d="M29 71C25 66 1 45 1 29a28 28 0 0 1 56 0C57 46 34 66 29 71Z" />
        <path fill="white" d="M16 27 29 16 42 27V40H33V31H25V40H16Z" />
      </svg>
    </Go>
  )
}

export function Feature({ id }) {
  const { t, label } = useSite()
  const h = id === 'hareer'
  return (
    <section className={'feature ' + id} id={h ? 'featured' : undefined}
      tabIndex={h ? -1 : undefined} aria-label={label('work/' + id)}>
      <div className="showBackdrop" aria-hidden="true" />
      <div className="wrap split">
        <div className="showCopy">
          {h ? (
            <div className="word"><Img alt={label('work/hareer')} file="word.png" /></div>
          ) : (
            <div className="brandBaity"><Img file="baity.png" />{label('work/baity')}</div>
          )}
          <h2>
            {h ? t('Many stores.','متاجر متعدّدة.') : t('A farm for', 'مزرعة لعطلة')}
            <br />
            {h ? t('One cart.','سلّة واحدة.') : t('the weekend.', 'نهاية الأسبوع.')}
          </h2>
          <p>
            {h ? t(
              'I grouped items by store in a single cart so shoppers can review each order and see one delivery total.',
              'صمّمت سلّة واحدة تفصل مشتريات كل متجر وتعرض إجمالي أجور التوصيل قبل الدفع.',
            ) : t(
              'I put the starting price, location and amenities in the search results so families can compare farms at a glance.',
              'أظهرت السعر الابتدائي والموقع والمرافق في نتائج البحث، حتى تقارن العائلة بين المزارع من دون فتح كل إعلان.',
            )}
          </p>
          <Go className="cta" to={'work/' + id}>
            <span className="magnetText">{h ? t('Explore Hareer', 'اكتشف حرير') : t('Explore Baity', 'اكتشف بيتي')}</span>
            <Icon name="arrow" sz={18} />
          </Go>
        </div>
        {h ? <ShoppingDemo /> : <FarmScene />}
      </div>
    </section>
  )
}
