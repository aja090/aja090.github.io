import { gsap } from 'gsap'
import Globe from './Globe'
import { useTheme, ThemeButton } from './Theme'
import { GuideControl } from './Guide'
import { useEffect, useState, useRef } from 'react'
import { Mark, Img, Go, useSite, Icon } from './ui'
import { profile as me, cvFile } from './content/routes.mjs'

const primaryRoutes = ['', 'work', 'about']
const exploreRoutes = ['process', 'system', 'motion']

function useOutside(ref, open, setOpen) {
  useEffect(() => {
    if (!open) return
    function away(e) {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    function key(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    document.addEventListener('focusin', away)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', key)
      document.removeEventListener('focusin', away)
    }
  }, [open, ref, setOpen])
}
// The button stays in the same corner in the document and the modal top layer.
// Its bars move independently of the sliding panel and its hit area never scales.
function MenuGlyph() {
  return (
    <span className="menuGlyph" aria-hidden="true">
      <i />
      <i />
    </span>
  )
}

export function Navigation() {
  const { page, ar, t, label, switchLanguage, asset } = useSite()
  const [open, setOpen] = useState(false)
  const [mini, setMini] = useState(false)
  const theme = useTheme()
  const modal = useRef(null)
  const trigger = useRef(null)
  const dismiss = useRef(null)
  const animation = useRef(null)
  const closing = useRef(false)
  const section = page.split('/')[0]
  const current = (id) => (page === id ? 'page' : section === id ? 'location' : undefined)
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    // The two thresholds prevent bouncing between states during trackpad recoil.
    let floating = false
    function measure() {
      if (modal.current?.open) return
      const boundary = Math.min(144, innerHeight * 0.2)
      floating = scrollY > (floating ? boundary * 0.48 : boundary)
      setMini(floating)
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      animation.current?.kill()
    }
  }, [page])

  function finish(restoreFocus) {
    const d = modal.current
    animation.current?.kill()
    animation.current = null
    if (!d?.open) return
    if (d.close) d.close()
    else d.removeAttribute('open')
    d.closest('.page')?.dispatchEvent(new Event('journey:release'))
    d.removeAttribute('style')
    d.querySelectorAll('.drawerBackdrop, .wave, .insideBrand, .drawerLabel, [data-reveal]').forEach(
      (el) => el.removeAttribute('style'),
    )
    closing.current = false
    setOpen(false)
    if (restoreFocus && !d.closest('[data-leaving]'))
      trigger.current?.focus({ preventScroll: true })
  }
  function show() {
    const d = modal.current
    closing.current = false
    setOpen(true)
    if (d.open) {
      animation.current?.timeScale(1).play()
      return
    }
    d.closest('.page')?.dispatchEvent(new Event('journey:pin'))
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
    dismiss.current.focus({ preventScroll: true })
    d.querySelector('.drawerBody').scrollTop = 0
    if (reduced()) return
    // Slide the painted surface independently. A visible link must not move
    // out from under the pointer between pointerdown and pointerup.
    const panel = d.querySelector('.drawerPane')
    const surface = panel.querySelector('.drawerBackdrop')
    animation.current = gsap
      .timeline({ onReverseComplete: () => finish(true) })
      .fromTo(
        d,
        { backgroundColor: 'rgba(10,16,15,0)' },
        { backgroundColor: 'rgba(10,16,15,.38)', duration: 0.6, ease: 'power2.out' },
        0,
      )
      .fromTo(
        surface,
        { '--slide': '126%' },
        { '--slide': '0%', duration: 0.52, ease: 'power3.out' },
        0,
      )
      .fromTo(
        panel.querySelector('.wave'),
        { scaleX: 1 },
        { scaleX: 0, duration: 0.48, ease: 'power2.inOut' },
        0.09,
      )
      .fromTo(
        panel.querySelectorAll('.insideBrand, .drawerLabel'),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.24, ease: 'power2.out' },
        0.22,
      )
      .fromTo(
        panel.querySelectorAll('[data-reveal]'),
        { '--slide': '16px', autoAlpha: 0 },
        { '--slide': '0px', autoAlpha: 1, duration: 0.26, stagger: 0.018, ease: 'power3.out' },
        0.15,
      )
  }
  function close(instant = false) {
    const d = modal.current
    if (!d?.open) return
    const tl = animation.current
    if (instant || reduced() || !tl || tl.time() === 0) {
      finish(!instant)
      return
    }
    if (closing.current) return
    closing.current = true
    setOpen(false)
    tl.timeScale(tl.duration() / 0.4).reverse()
  }
  function language() {
    return (
      <Go
        className="lang touch"
        to={page}
        arabic={!ar}
        lang={ar ? 'en' : 'ar'}
        hrefLang={ar ? 'en' : 'ar'}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
          // Close before measuring the translated content so the dialog
          // cannot keep the old direction, focus trap or scroll lock.
          if (modal.current.open) finish(true)
          switchLanguage(e)
        }}
      >
        {t('العربية', 'English')}
      </Go>
    )
  }
  function groupLink(id) {
    return (
      <Go key={id} to={id} data-reveal="" aria-current={current(id)}>
        <span className="magnetText">{label(id)}</span>
        <Icon name="arrow" sz={20} />
      </Go>
    )
  }
  function navigate(e) {
    if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.target.closest('a:not([hreflang])')
    )
      close(true)
  }
  return (
    <>
      <a className="skip" href="#main">
        {t('Skip to content', 'انتقل إلى المحتوى')}
      </a>
      <header data-compact={mini} data-mini={mini} data-open={open} className="bar siteBar">
        <Go aria-label={t('Aseel · Home', 'أصيل · الرئيسية')} className="brand touch">
          <span>
            <Mark />
            <i />
            <i />
            <i />
            <i />
          </span>
        </Go>
        <nav aria-label={t('Navigation', 'التنقل')}>
          {primaryRoutes.map((id) => (
            <Go key={id} to={id} aria-current={current(id)}>
              <span className="magnetText">{label(id)}</span>
            </Go>
          ))}
          <a className="contactlink" href="#contact">
            <span className="status" />
            <span className="magnetText">{t('Contact', 'التواصل')}</span>
          </a>
        </nav>
        {language()}
        <ThemeButton theme={theme} />
        <button
          data-quick=""
          ref={trigger}
          className="menu touch"
          data-direct="true"
          aria-expanded={open}
          aria-controls="menu"
          aria-haspopup="dialog"
          aria-label={t('Open menu', 'فتح القائمة')}
          onClick={() => (open ? close(true) : show())}
        >
          {!page && (
            <span className="menuWord" aria-hidden="true">
              {t('Menu', 'القائمة')}
            </span>
          )}
          <MenuGlyph />
        </button>
      </header>
      <dialog
        id="menu"
        className="drawer"
        data-active={open}
        aria-label={t('Navigation', 'التنقل')}
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === 'Tab' && !closing.current) animation.current?.progress(1)
        }}
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target === modal.current) close()
        }}
      >
        <button
          className="dismiss"
          ref={dismiss}
          data-direct="true"
          onClick={() => (closing.current ? show() : close())}
          aria-label={open ? t('Close menu', 'إغلاق القائمة') : t('Open menu', 'فتح القائمة')}
        >
          <MenuGlyph />
        </button>
        <div className="drawerPane" onClick={navigate}>
          <div className="drawerBackdrop" aria-hidden="true">
            <div className="wave" />
          </div>
          <div className="drawerTop">
            <Go className="insideBrand" aria-label={t('Aseel · Home', 'أصيل · الرئيسية')}>
              <Mark />
            </Go>
            <ThemeButton theme={theme} closeDrawer={() => finish(true)} />
            {language()}
          </div>
          <div className="drawerBody">
            <nav className="drawerLinks" aria-label={t('Navigation', 'التنقل')}>
              <p className="drawerLabel">{t('Navigation', 'التنقل')}</p>
              {primaryRoutes.map(groupLink)}
              <a data-reveal="" href="#contact">
                <span className="magnetText">{t('Contact', 'التواصل')}</span>
                <Icon name="down" sz={20} />
              </a>
            </nav>
            <nav className="drawerLinks exploreLinks" aria-label={t('Explore', 'استكشف')}>
              <p className="drawerLabel">{t('Explore', 'استكشف')}</p>
              {exploreRoutes.map(groupLink)}
            </nav>
            <div className="drawerFoot" data-reveal="">
              <a className="drawerCv" href={asset('cv/' + cvFile)} download={cvFile}>
                <Icon name="down" sz={17} />
                {t('Download CV', 'السيرة بالإنجليزية')}
              </a>
              <a href={'https://wa.me/' + me.phone} target="_blank" rel="noopener noreferrer">
                {t('WhatsApp', 'واتساب')} <Icon name="arrow" sz={15} />
              </a>
              <a href={me.linkedin} rel="noopener noreferrer" target="_blank">
                LinkedIn <Icon name="arrow" sz={15} />
              </a>
              <a href={me.github} rel="noopener noreferrer" target="_blank">
                GitHub <Icon name="arrow" sz={15} />
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
const dateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Baghdad',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function Time({ brief = false }) {
  const { t } = useSite()
  const [clock, set] = useState('')
  useEffect(() => {
    const update = () => set(dateParts.format(new Date()))
    update()
    const id = setInterval(update, 15000)
    return () => clearInterval(id)
  }, [])
  const hour = Number(clock.slice(0, 2)),
    night = hour < 5 || hour >= 21
  const period = night
    ? t('Night', 'ليلًا')
    : hour < 12
      ? t('Morning', 'صباحًا')
      : hour < 17
        ? t('Afternoon', 'بعد الظهر')
        : t('Evening', 'مساءً')
  return (
    <span className="clock">
      {!brief && <Icon name={hour < 6 || hour >= 18 ? 'moon' : 'sun'} sz={17} />}
      <bdi>{t('Baghdad', 'بغداد')}</bdi>
      <time dir="ltr">{clock || '--:--'}</time>
      <span>{clock && period}</span>
    </span>
  )
}
export function Location() {
  const { t } = useSite()
  const [on, set] = useState(false),
    ref = useRef(null)
  useOutside(ref, on, set)
  return (
    <div className="location" ref={ref}>
      <button
        type="button"
        className="world"
        aria-controls="availability"
        aria-expanded={on}
        onClick={() => set(!on)}
      >
        <span className="located">
          <span>{t('Based in', 'أقيم في')}</span>
          <strong>{t('Baghdad, Iraq', 'بغداد، العراق')}</strong>
          <small>{t('Open to remote work', 'متاح عن بُعد')}</small>
        </span>
        <span className="globe">
          <Globe />
        </span>
      </button>
      <div id="availability" hidden={!on}>
        <Time />
        <p>
          {t(
            'Based in Baghdad, Iraq. Open to freelance projects and full-time roles with teams in Iraq, the Gulf and Europe.',
            'أقيم في بغداد وأرحّب بفرص Full-time وFreelance مع فرق في العراق والخليج وأوروبا.',
          )}
        </p>
        <a href="#contact" onClick={() => set(false)}>
          {t('Contact details', 'بيانات التواصل')}
        </a>
      </div>
    </div>
  )
}
function Copy({ value, name }) {
  const { t } = useSite()
  const [state, set] = useState('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => set('idle'), 2400)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('ok')
    } catch {
      const el = document.createElement('textarea')
      el.value = value
      el.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0'
      document.body.append(el)
      el.select()
      try {
        set(document.execCommand('copy') ? 'ok' : 'manual')
      } catch {
        set('manual')
      }
      el.remove()
    }
  }
  return (
    <button className="copy touch" onClick={copy} aria-live="polite">
      <Icon name={state === 'ok' ? 'check' : 'copy'} sz={17} />
      {state === 'ok'
        ? t('Copied', 'تم النسخ')
        : state === 'manual'
          ? t('Select the text to copy', 'حدّد النص لنسخه')
          : name}
    </button>
  )
}
function WA({ children }) {
  return (
    <a
      className="wa touch"
      target="_blank"
      rel="noopener noreferrer"
      href={'https://wa.me/' + me.phone}
    >
      <Icon name="wa" sz={22} />
      {children}
    </a>
  )
}
export function Contact() {
  const { t, asset } = useSite(),
    ref = useRef(null),
    footer = useRef(null)
  const [open, set] = useState(false),
    [near, end] = useState(false)
  useOutside(ref, open, set)
  // Keep WhatsApp out of the way of links, draggable controls and project shots.
  useEffect(() => {
    const box = ref.current
    const contact = footer.current
    const page = contact.closest('.page')
    const rule = contact.querySelector('.contactRule')
    const action = rule.querySelector('.roundAction')
    const bar = page.querySelector('.siteBar')
    const phone = matchMedia('(max-width: 820px)')
    const captions = [...page.querySelectorAll('.bench .caseLink h3')]
    let frame
    function check() {
      frame = 0
      // Use the unmagnetised centre. The header must never intercept a tap
      // on the contact circle, even in a short, zoomed-in browser panel.
      const y = rule.getBoundingClientRect().top
      const barHeight = bar.offsetHeight
      const clearance = action.offsetHeight * 0.73 + barHeight + 6
      // The floating controls sit directly over the outer card in either
      // reading direction. Give the captions room before they reach the bar.
      const overCaption = captions.some((el) => {
        const rect = el.getBoundingClientRect()
        return rect.top < barHeight + 54 && rect.bottom > -8
      })
      page.toggleAttribute('data-clear-shelf', overCaption)
      page.toggleAttribute('data-clear-contact', y < clearance)
      if (box.hidden || !document.elementsFromPoint) return
      if (phone.matches) {
        // Reserve a clear tap zone. On phones hide the floating control while reading.
        const reading = !page.classList.contains('home') || window.scrollY > 24
        box.classList.toggle('inTheWay', (reading || innerHeight < 660) && !open)
        return
      }
      const rect = box.getBoundingClientRect()
      // Sample the edge facing the copy as well as the centre of the button.
      const edge = rect.left < innerWidth / 2 ? rect.right - 5 : rect.left + 5
      const overlaps = [edge, rect.x + rect.width / 2].some((x) =>
        [rect.y - 6, rect.y + rect.height / 2, rect.bottom + 5].some((y) =>
          document
            .elementsFromPoint(x, y)
            .some(
              (el) =>
                !box.contains(el) &&
                el.closest(
                  'main a, main button, main input, main li, main dd, main h3, .detail, .fieldNotes, .studyGlass, main figcaption, main p, main h2, .stageCard, .workList, .screenGrid, .model, .shop, .specimen, .ratingDemo, .caseMedia',
                ),
            ),
        ),
      )
      box.classList.toggle('inTheWay', overlaps && !open)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(check)
    }
    const resize = new ResizeObserver(queue)
    resize.observe(document.body)
    resize.observe(contact)
    window.addEventListener('scroll', queue, { passive: true })
    queue()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      page.removeAttribute('data-clear-contact')
      page.removeAttribute('data-clear-shelf')
      window.removeEventListener('scroll', queue)
    }
  }, [near, open, t])
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      end(e.isIntersecting)
      if (e.isIntersecting) set(false)
    })
    observer.observe(footer.current)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <aside className="floating" ref={ref} hidden={near}>
        <button
          className="whats touch"
          data-quick=""
          aria-label={t('WhatsApp contact options', 'خيارات التواصل عبر واتساب')}
          aria-controls="wabox"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          <Icon name={open ? 'x' : 'wa'} sz={27} />
          <span>{t('WhatsApp', 'واتساب')}</span>
        </button>
        <div id="wabox" hidden={!open}>
          <strong>{t('Contact Aseel', 'تواصل مع أصيل')}</strong>
          <a href={'tel:+' + me.phone} dir="ltr">
            {me.formatted}
          </a>
          <WA>{t('Open WhatsApp', 'فتح واتساب')}</WA>
          <Copy value={'+' + me.phone} name={t('Copy number', 'نسخ الرقم')} />
        </div>
      </aside>
      <footer id="contact" ref={footer} tabIndex={-1}>
        <div className="footerSurface">
          <div className="contactInner">
            <div className="available">
              <i className="status" />{' '}
              {t(
                'Available for freelance projects and full-time roles',
                'متاح لفرص Full-time وFreelance',
              )}
            </div>
            <div className="invitation">
              <h2>
                <a href="#top" className="miniFace" aria-label={t('Back to top', 'أعلى الصفحة')}>
                  <Img file="studio/portrait.png" />
                </a>
                {t('Have a role', 'عندك مشروع')}
                <br />
                {t('or project in mind?', 'أو فرصة عمل؟')}
              </h2>
            </div>
            <div className="contactRule">
              <Icon name="arrow" className="contactPointer" sz={42} />
              <a className="roundAction" href={'mailto:' + me.mail}>
                <span className="magnetText">{t('Get in touch', 'تواصل معي')}</span>
              </a>
            </div>
            <div className="contactMethods">
              <a className="mailPill" href={'mailto:' + me.mail} dir="ltr">
                {me.mail}
              </a>
              <a className="detailsPill" href={'tel:+' + me.phone} dir="ltr">
                {me.formatted}
              </a>
              <WA>WhatsApp</WA>
              <a className="detailsPill footerCv" href={asset('cv/' + cvFile)} download={cvFile}>
                <Icon name="down" sz={16} />
                {t('Download CV', 'السيرة بالإنجليزية')}
              </a>
              <Copy value={me.mail} name={t('Copy email', 'نسخ البريد')} />
            </div>
          </div>
          <div className="siteInfo">
            <div>
              <small>{t('Edition', 'الإصدار')}</small>
              <bdi>© 2026 Aseel Alsalmasi</bdi>
            </div>
            <div>
              <small>{t('Local time', 'التوقيت المحلي')}</small>
              <Time brief />
            </div>
            <div className="previewToggle">
              <GuideControl />
            </div>
            <div className="socials">
              <small>{t('Profiles', 'حساباتي')}</small>
              <div className="socialLinks">
                {['LinkedIn', 'GitHub', 'Behance', 'Dribbble'].map((network) => (
                  <a
                    className={network === 'LinkedIn' ? 'detailsPill linkedin' : undefined}
                    href={me[network.toLowerCase()]}
                    key={network}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="magnetText">{network}</span>
                  </a>
                ))}
              </div>
            </div>
            <a className="topReturn" href="#top" aria-label={t('Back to top', 'أعلى الصفحة')}>
              <Icon name="down" />
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
