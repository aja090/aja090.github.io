import { CartPlacement } from './CartPlacement'
import { useLayoutEffect, useRef, useState } from 'react'
import { useSite, Go, Icon, Img } from './ui'
import { catalogue } from './content/gallery.mjs'
import { published } from './content/published.mjs'
import { useVisitState } from './Visit'

import { BrandDecision, ProjectTeam, OwnerNote } from './Practice'
import { Experiment } from './Experiment'
import { decisions } from './content/decisions.mjs'
export const story = (id, t) => decisions(id, t, catalogue)

export function CaseIndex({ content }) {
  const { t } = useSite()
  return (
    <nav className="projectScope narrow" aria-label={t('Case study chapters', 'فصول المشروع')}>
      <p className="eyebrow">{t('My contribution', 'دوري في المشروع')}</p>
      <div className="decisionLinks">
        {content.chapters.map((title, i) => (
          <a href={'#decision-' + (i + 1)} key={i}>
            <bdi>0{i + 1}</bdi>
            <span>{title}</span>
            <Icon name="down" sz={18} />
          </a>
        ))}
      </div>
    </nav>
  )
}

function Detail({ content, Viewer, listing }) {
  const { t } = useSite()
  const [saved, select] = useVisitState('decisionStep', 0)
  const current = content.steps[saved] ? saved : 0
  const [view, open] = useState(null)
  const zoom = useRef(null)
  const [[file, en, ar], title] = content.steps[current]
  return (
    <section
      id={listing ? 'listing-steps' : 'decision-2'}
      className="detail contained"
      tabIndex={-1}
      aria-labelledby="detail-title"
    >
      <div className="detailIntro">
        <div className="eyebrow">
          {!listing && (
            <>
              <bdi>02</bdi> /{' '}
            </>
          )}
          {content.persona}
        </div>
        <h2 id="detail-title">{content.question}</h2>
        <p>{content.problem}</p>
      </div>
      <div className="detailControl" role="group" aria-label={content.question}>
        {content.steps.map(([, step], i) => (
          <button
            key={i}
            data-quick=""
            aria-controls="decision-example"
            aria-pressed={i === current}
            onClick={() => select(i)}
            aria-label={step}
          >
            <bdi>0{i + 1}</bdi>
            <span>{step}</span>
          </button>
        ))}
      </div>
      <div className="detailCaption" aria-live="polite" aria-atomic="true">
        <h3>{title}</h3>
        <p>{content.steps[current][2]}</p>
      </div>
      <button
        id="decision-example"
        ref={zoom}
        data-quick=""
        className="detailZoom"
        aria-label={t('Enlarge ', 'تكبير ') + t(en, ar)}
        onClick={() => open(current)}
      >
        <Img key={file} file={file} alt={t(en, ar)} />
        <i>
          <Icon name="plus" />
        </i>
      </button>
      {view !== null && (
        <Viewer
          slides={content.steps.map((x) => x[0])}
          index={view}
          start={open}
          close={() => {
            select(view)
            open(null)
            requestAnimationFrame(() => zoom.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </section>
  )
}

function Complex({ content, Viewer }) {
  const { t } = useSite()
  const [show, setShow] = useState(false)
  const trigger = useRef(null)
  const slides = catalogue.baity[2].shots.slice(0, 2)
  const [index, start] = useState(0)
  return (
    <section className="craftBand narrow" id="decision-3" tabIndex={-1} data-enter>
      <div>
        <div className="eyebrow">03 / {content.chapters[2]}</div>
        <h2>{t('Which complex do you mean?', 'أيّ مجمّع تقصد؟')}</h2>
        <p>
          {t(
            'When names look alike, the neighbourhood gives the answer. I put it beside the name in search results.',
            'قد يتشابه اسما مجمّعين. وضعتُ المنطقة بجانب الاسم لتعرف أيّهما تقصد من نتائج البحث.',
          )}
        </p>
      </div>
      <button
        className="detailZoom"
        ref={trigger}
        onClick={() => {
          start(0)
          setShow(true)
        }}
        aria-label={t('Explore complex search and details', 'استعرض البحث عن المجمّعات وتفاصيلها')}
      >
        <Img file={content.complex[0]} alt={t(...content.complex.slice(1))} />
        <i>
          <Icon name="plus" />
        </i>
      </button>
      {show && (
        <Viewer
          slides={slides}
          index={index}
          start={start}
          close={() => {
            setShow(false)
            requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </section>
  )
}

// The two local HTML plates are inert exports of the actual checkout prototype.
// Keep them at the original design width. Only the surrounding button gets input.
export function Plate({ file, alt, eager = false }) {
  const { asset } = useSite()
  const box = useRef(null)
  const html = file.endsWith('.html')
  useLayoutEffect(() => {
    if (!html) return
    const el = box.current
    const size = () => {
      if (!el.clientWidth) return
      el.style.setProperty('--zoom', String(el.clientWidth / 390))
      el.firstElementChild.style.opacity = '1'
    }
    const observer = new ResizeObserver(size)
    observer.observe(el)
    size()
    return () => observer.disconnect()
  }, [html, file])
  if (!html) return <Img file={file} alt={alt} loading={eager ? 'eager' : 'lazy'} />
  return (
    <span ref={box} className="studyPlate" dir="ltr" inert={true}>
      <iframe
        title={alt}
        tabIndex={-1}
        loading={eager ? 'eager' : 'lazy'}
        src={asset(file)}
        style={{ opacity: 0 }}
        width="390"
        height="914"
      />
    </span>
  )
}

export function Walkthrough({ id, content, Viewer }) {
  const { t } = useSite()
  const [index, open] = useState(null)
  const trigger = useRef(null)
  const screens = content.screens
  return (
    <>
      <section className="questions narrow" id="decision-1" tabIndex={-1} data-enter>
        <div>
          <div className="eyebrow">01 / {content.persona}</div>
          <h2>{content.question}</h2>
        </div>
        <div>
          <p>{content.problem}</p>
          <div className="eyebrow">{t('My design decisions', 'قراراتي في التصميم')}</div>
          <p>{content.choice}</p>
        </div>
      </section>
      <section className="walk contained" aria-labelledby="stepsTitle">
        <div className="screenTitle">
          <h2 id="stepsTitle">{content.title}</h2>
          <p>{t('Select any screen to enlarge it.', 'اختر أي شاشة لتكبيرها.')}</p>
        </div>
        <div className="triptych">
          {screens.map(([[file, en, ar], title, copy], i) => (
            <figure key={file} data-enter>
              <button
                data-quick=""
                className="studyShot"
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  open(i)
                }}
                aria-label={t('Enlarge ', 'تكبير ') + t(en, ar)}
              >
                <span className="studyGlass">
                  <Plate file={file} alt={t(en, ar)} />
                </span>
                <i>
                  <Icon name="plus" sz={21} />
                </i>
              </button>
              <figcaption>
                <h3>
                  <bdi>0{i + 1}</bdi>
                  {title}
                </h3>
                <p>{copy}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        {index !== null && (
          <Viewer
            slides={screens.map((x) => x[0])}
            index={index}
            start={open}
            close={() => {
              open(null)
              requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
            }}
          />
        )}
      </section>
      {id === 'baity' && <OwnerNote />}
      <Detail content={content.second} Viewer={Viewer} listing={id === 'baity'} />
      {id === 'baity' && <Complex content={content} Viewer={Viewer} />}
      {id === 'hareer' && (
        <CartPlacement>
          <details className="decisionMore">
            <summary>
              {t('How motion and the cart count work', 'كيف ترتبط الحركة بعدّاد السلّة؟')}
              <Icon name="plus" sz={18} />
            </summary>
            <p>
              {t(
                'The count changes when the item lands. With reduced motion, the count updates immediately.',
                'يزيد العدّاد لحظة وصول المنتج. عند تفعيل تقليل الحركة، يتحدّث العدّاد فورًا.',
              )}
            </p>
            <p>
              {t(
                'I reused the same colour and spacing tokens in quick view and product details. I documented the pressed, disabled and success states together for developers.',
                'وحّدتُ قيم اللون والمسافات بين العرض السريع وصفحة المنتج، وجمعتُ حالات الضغط والتعطيل والنجاح في مرجع واحد للمطوّرين.',
              )}
            </p>
            <p>
              {t(
                'I use Blender and AI tools to explore 3D forms, then work on pose, lighting and timing. I also design Lottie animations for in-app feedback.',
                'أستخدم Blender وأدوات الذكاء الاصطناعي لاستكشاف الأشكال ثلاثية الأبعاد، ثم أضبط الوضعية والإضاءة والتوقيت. وأصمّم حركات Lottie لتوضيح استجابة الواجهة.',
              )}
            </p>
          </details>
          <div className="craftLinks">
            <Go className="textAction" to="system">
              {t('Design system', 'نظام التصميم')}
            </Go>
            <Go className="textAction" to="motion">
              {t('Try the motion', 'جرّب الحركة')}
            </Go>
          </div>
        </CartPlacement>
      )}
      {id === 'hareer' && <BrandDecision Viewer={Viewer} />}
      {id === 'hareer' && <Experiment Viewer={Viewer} />}
    </>
  )
}
export function Outcome({ id, content }) {
  const { t } = useSite()
  const links = published[id]
  return (
    <>
      {id === 'hareer' && <ProjectTeam />}
      <section className="result narrow" data-enter>
        <h2>{t('What changed', 'ما الذي تغيّر؟')}</h2>
        <div>
          <p>{content.result}</p>
          <details className="decisionMore">
            <summary>
              {t('What I would test next', 'ما الذي سأختبره لاحقًا؟')}
              <Icon name="plus" sz={18} />
            </summary>
            <p>{content.check}</p>
          </details>
          <div className="launchLinks">
            {[
              ['web', t('Live site', 'الموقع')],
              ['ios', 'App Store'],
              ['android', 'Google Play'],
            ].map(([k, name]) => (
              <a
                className="textAction"
                key={k}
                href={links[k]}
                rel="noopener noreferrer"
                target="_blank"
              >
                {name}
                <Icon name="arrow" sz={16} />
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
export function GalleryDisclosure({ id, children }) {
  const { t } = useSite()
  const [shown, show] = useVisitState('gallery', false)
  const total = catalogue[id].reduce((n, group) => n + group.shots.length, 0)
  return (
    <section className="archiveWrap contained">
      <button
        data-quick=""
        className="archiveControl"
        aria-expanded={shown}
        aria-controls="moreScreens"
        onClick={() => show(!shown)}
      >
        <span>
          {shown
            ? t('Hide gallery', 'إخفاء المعرض')
            : t('Explore all ' + total + ' screens', 'استعرض جميع الشاشات (' + total + ')')}
        </span>
        <Icon name={shown ? 'minus' : 'plus'} sz={30} />
      </button>
      <div hidden={!shown} id="moreScreens">
        {shown && children}
      </div>
    </section>
  )
}
