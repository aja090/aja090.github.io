import { cases } from './content/cases.mjs'
import { projectMark, workOrder } from './content/work.mjs'
import { contributions } from './content/contributions.mjs'
import { story, CaseIndex, Walkthrough, Outcome, GalleryDisclosure, Plate } from './CaseStory'
import { useVisitState, ReturnLink } from './Visit'
import { useLayoutEffect, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useSite, Go, Img, Icon } from './ui'
import { Cover, CaseLink } from './Covers'
import { TestingCase } from './TestingCase'
import { published } from './content/published.mjs'
import { catalogue } from './content/gallery.mjs'

function Contribution({ id }) {
  const { t } = useSite()
  const rows = contributions[id]
  return (
    <section className="projectScope narrow" aria-labelledby="scope-heading">
      <h2 id="scope-heading" tabIndex={-1}>
        {t('My contribution', 'دوري في المشروع')}
      </h2>
      <div className="scopeRows">
        {rows.map(([title, body], i) => (
          <details className="scopeItem" key={title[0]} open={i === 0 ? true : undefined}>
            <summary>
              {t(...title)}
              <Icon name="plus" sz={18} />
            </summary>
            <p>{t(...body)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
const tourWidth = '(max-width: 720px)'
function watchTourWidth(update) {
  const query = window.matchMedia(tourWidth)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}
function QuickTour({ id, content }) {
  const { t } = useSite()
  const [index, open] = useState(null)
  const trigger = useRef(null)
  // Changing orientation keeps the current slide, using the artwork for its new width.
  const mobile = useSyncExternalStore(
    watchTourWidth,
    () => window.matchMedia(tourWidth).matches,
    () => false,
  )
  const slides =
    id === 'hareer'
      ? [
          [
            'checkout/cart.html',
            'A subtotal per store, one delivery fee',
            'مجموع لكل متجر وتوصيل واحد',
          ],
          [
            'studio/hNew4.webp',
            'Choose a specialist by their work',
            'اختيار المختصّة من صور أعمالها',
          ],
          [
            mobile ? 'testing/team-mobile.png' : 'testing/team.png',
            'Test results · Sample data',
            'نتائج الاختبار · بيانات تجريبية',
          ],
        ]
      : id === 'pharmasale'
        ? [2, 3, 5].map((i) => catalogue.pharmasale[0].shots[i])
        : [
            [content.screens[0][0][0], 'Compare farm stays', 'مقارنة المزارع'],
            [
              content.screens[1][0][0],
              'Request sent · Waiting for the owner',
              'أُرسل الطلب بانتظار ردّ المالك',
            ],
            [
              content.screens[2][0][0],
              'Stay confirmed · Dates and contact',
              'تأكيد الحجز وبيانات التواصل',
            ],
          ]
  return (
    <>
      <button
        type="button"
        className="quickTour"
        data-quick=""
        ref={trigger}
        aria-haspopup="dialog"
        onClick={() => open(0)}
      >
        <span className="tourPlay">
          <Icon name="play" sz={16} />
          {t('Tour in 3 screens', 'جولة في ٣ شاشات')}
        </span>
      </button>
      {index !== null && (
        <FullScreen
          slides={slides}
          tour={id}
          index={index}
          start={open}
          close={() => {
            open(null)
            requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </>
  )
}

function FullScreen({ slides, index, start, close, group, tour }) {
  const { t, ar } = useSite()
  const dialog = useRef(null),
    paper = useRef(null)
  const touch = useRef(null)
  const [expanded, zoom] = useState(false)
  const [name, en, arabic] = slides[index]
  const atEnd = tour && index === slides.length - 1
  const lastAction = useRef(null)
  const advance = (n) => {
    const target = index + n
    if (tour && (target < 0 || target >= slides.length)) return
    start((target + slides.length) % slides.length)
  }
  function continueStudy() {
    close()
    requestAnimationFrame(() => {
      const target = document.getElementById(tour === 'baity' ? 'decision-2' : 'scope-heading')
      if (!target) return
      target.scrollIntoView?.({ block: 'start', behavior: 'instant' })
      target.focus({ preventScroll: true })
    })
  }
  useEffect(() => {
    const d = dialog.current
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    d.showModal()
    return () => {
      document.body.style.overflow = prev
      d.close()
    }
  }, [])
  useEffect(() => {
    paper.current.scrollTop = 0
    paper.current.scrollLeft = 0
    zoom(false)
    if (atEnd) lastAction.current?.focus({ preventScroll: true })
  }, [index, atEnd, name])
  return (
    <dialog
      ref={dialog}
      aria-label={t(en, arabic)}
      className="viewer"
      data-tour-end={Boolean(atEnd)}
      onCancel={close}
      onKeyDown={(event) => {
        if (expanded || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        advance((event.key === 'ArrowRight' ? 1 : -1) * (ar ? -1 : 1))
      }}
    >
      <div className="viewerNav">
        <span aria-live="polite">
          {group && <small>{t(...group)}</small>}
          {t(en, arabic)}{' '}
          <bdi dir="ltr">
            {index + 1} / {slides.length}
          </bdi>
        </span>
        <button
          disabled={Boolean(tour) && index === 0}
          aria-label={t('Previous screen', 'الشاشة السابقة')}
          onClick={() => advance(-1)}
        >
          <Icon name="down" />
        </button>
        <button
          disabled={Boolean(atEnd)}
          aria-label={t('Next screen', 'الشاشة التالية')}
          onClick={() => advance(1)}
        >
          <Icon name="down" />
        </button>
        <button aria-label={t('Close', 'إغلاق')} onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div
        ref={paper}
        onTouchStart={(e) => {
          touch.current = !expanded && e.touches.length === 1 ? e.touches[0] : null
        }}
        onTouchCancel={() => {
          touch.current = null
        }}
        onTouchEnd={(e) => {
          const from = touch.current
          touch.current = null
          if (!from || expanded || e.touches.length) return
          const dx = e.changedTouches[0].clientX - from.clientX
          const dy = e.changedTouches[0].clientY - from.clientY
          if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6)
            advance((ar ? 1 : -1) * Math.sign(dx))
        }}
        className={'viewerCanvas ' + (expanded ? 'magnified' : '')}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <button
          onClick={() => zoom(!expanded)}
          aria-label={expanded ? t('Fit image', 'ملاءمة الشاشة') : t('Zoom in', 'تكبير')}
        >
          <Plate key={name} file={name} alt={t(en, arabic)} eager />
        </button>
      </div>
      {atEnd && (
        <div
          className="tourEnd"
          role="group"
          aria-label={t('End of tour', 'نهاية الجولة')}
          ref={lastAction}
          tabIndex={-1}
        >
          <button onClick={() => start(0)}>{t('Replay tour', 'إعادة الجولة')}</button>
          {tour === 'hareer' ? (
            <Go
              to="work/testing"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) dialog.current?.close()
              }}
            >
              {t('Try the A/B demo', 'جرّب مقارنة A/B')} <Icon name="arrow" sz={17} />
            </Go>
          ) : (
            <button onClick={continueStudy}>
              {tour === 'baity'
                ? t('Explore property listing', 'استكشف نشر العقار')
                : t('Read the case', 'تابع المشروع')}
              <Icon name="down" sz={17} />
            </button>
          )}
        </div>
      )}
    </dialog>
  )
}
function ScreenLibrary({ id }) {
  const { t } = useSite()
  const [savedSection, select] = useVisitState('chapter', 0),
    [index, open] = useState(null)
  const rail = useRef(null)
  const chapters = catalogue[id]
  const section = chapters[savedSection] ? savedSection : 0
  const all = chapters.flatMap((x) => x.shots)
  const shots = chapters[section].shots
  const offset = all.indexOf(shots[0])
  const currentGroup = chapters.findIndex((g) => g.shots.includes(all[index]))
  const focused = useRef(null)
  useLayoutEffect(() => {
    const line = rail.current
    const tab = line?.querySelectorAll('button')[section]
    if (tab && line.scrollWidth > line.clientWidth) {
      const box = tab.getBoundingClientRect(),
        rect = line.getBoundingClientRect()
      line.scrollLeft += box.left - rect.left + (box.width - rect.width) / 2
    }
  }, [section, t])
  function closeView() {
    const moved = section !== currentGroup
    select(currentGroup)
    open(null)
    requestAnimationFrame(() => {
      const item =
        focused.current?.querySelectorAll('button')[
          chapters[currentGroup].shots.indexOf(all[index])
        ]
      item?.focus({ preventScroll: true })
      if (moved || item?.getBoundingClientRect().top > innerHeight - 60)
        item?.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
  }
  return (
    <section className="screenLibrary contained">
      <div className="screenTitle">
        <h2>
          {t('Inside the design', 'من داخل التصميم')}
          <sup>{all.length}</sup>
        </h2>
        <p>{t('Select a screen to see it in full.', 'اضغط على أي شاشة لعرضها كاملة.')}</p>
      </div>
      {chapters.length > 1 && (
        <div className="chapterTabs" ref={rail}>
          {chapters.map(({ title }, i) => (
            <button key={i} onClick={() => select(i)} aria-pressed={section === i}>
              {t(...title)}
            </button>
          ))}
        </div>
      )}
      <div
        ref={focused}
        className={'screenGrid ' + (shots.length === 2 ? 'two' : '')}
        key={section}
        aria-live="polite"
      >
        {shots.map(([file, en, ar], i) => (
          <button
            className="specScreen"
            data-quick=""
            key={file}
            onClick={() => open(offset + i)}
            aria-label={t('Open ', 'عرض ') + t(en, ar)}
          >
            <span
              className={
                'shotFrame ' +
                (/-board\.webp|cases\/ka-|Baity-Listing|khWire|khWeb|khMap|login|isnad|nTrack|modes|rating|Trend.jpg|Hareer.jpg|Alnomoor.jpg|pharmacy|stars/.test(
                  file,
                )
                  ? 'horizontal'
                  : '')
              }
            >
              <Img file={file} alt={t(en, ar)} />
              <i>
                <Icon name="plus" />
              </i>
            </span>
            <span>
              <bdi>{String(offset + i + 1).padStart(2, '0')}</bdi>
              {t(en, ar)}
            </span>
          </button>
        ))}
      </div>
      {index !== null && (
        <FullScreen
          slides={all}
          index={index}
          group={chapters[currentGroup].title}
          start={open}
          close={closeView}
        />
      )}{' '}
    </section>
  )
}
function CaseDigest({ id }) {
  const { t } = useSite()
  const rows =
    id === 'hareer'
      ? [
          t('Multiple stores made the total hard to read.', 'تعدّد المتاجر جعل المجموع محيّرًا.'),
          t(
            'I grouped items by store and showed delivery once.',
            'فصلتُ المنتجات حسب المتجر وعرضتُ أجرة التوصيل مرّة واحدة.',
          ),
          t(
            'Shoppers see one delivery fee and one amount due.',
            'تظهر أجرة توصيل واحدة ومبلغ واحد للدفع.',
          ),
        ]
      : [
          t(
            'Families had to open listings to compare farms.',
            'احتاجت العائلة إلى فتح كل إعلان لمقارنة المزارع.',
          ),
          t(
            'I put price, location and amenities on each card.',
            'ثبّتُ مكان السعر والموقع والمرافق في كل بطاقة.',
          ),
          t(
            'Families can compare farms in the search results.',
            'تستطيع العائلة المقارنة من نتائج البحث مباشرةً.',
          ),
        ]
  const labels = [t('Problem', 'المشكلة'), t('My decision', 'قراري'), t('Result', 'النتيجة')]
  return (
    <dl className="caseDigest" aria-label={t('Case at a glance', 'المشروع باختصار')}>
      {rows.map((body, index) => (
        <div key={index}>
          <dt>{labels[index]}</dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Study({ id }) {
  const { t, ar, label } = useSite(),
    projects = cases(t)
  const [field, client, lead] = projects[id]
  const content = story(id, t)
  const ids = workOrder
  const next = ids[ids.indexOf(id) + 1] || 'hareer'
  const role = id === 'hareer' || id === 'baity' ? 'Product Designer' : 'UI/UX Designer'
  const links = published[id] || {}
  const name = label('work/' + id)
  const nextPanel = (
    <section className="nextPanel">
      <CaseLink mode="next" id={next}>
        <span className="eyebrow">{t('Next case', 'المشروع التالي')}</span>
        <strong>
          {label('work/' + next)} <Icon name="arrow" sz={50} />
        </strong>
      </CaseLink>
      <Go to="work" className="moreProjects">
        <span className="magnetText">{t('All work', 'كل الأعمال')}</span>
        <sup>{Object.keys(projects).length}</sup>
      </Go>
    </section>
  )
  if (id === 'testing') return <TestingCase Viewer={FullScreen}>{nextPanel}</TestingCase>
  const networkNames = {
    web: t('Live site', 'الموقع'),
    ios: 'App Store',
    android: 'Google Play',
    dribbble: 'Dribbble',
  }
  return (
    <article className={'casePage project-' + id}>
      <header className="caseIntro narrow">
        <ReturnLink to="work">
          <Icon name="down" sz={18} />
          {t('Work', 'الأعمال')}
        </ReturnLink>
        {content ? (
          <div className="studyLead">
            <div className="studyIntro">
              <div className="caseIdentity">
                <Img className="caseMark" file={projectMark('work/' + id)} loading="eager" />
                <h1>{name}</h1>
              </div>
              <p>{content.summary}</p>
            </div>
            <div className="studyCover">
              <QuickTour id={id} content={content} />
              <div className="caseMedia contained">
                <Cover id={id} priority />
              </div>
            </div>
            <div className="studyRole">
              <bdi lang="en">Product Designer</bdi>
              {id === 'hareer' && (
                <Go to="work/testing">
                  {t('Try the A/B demo', 'جرّب مقارنة A/B')} <Icon name="arrow" sz={16} />
                </Go>
              )}
            </div>
          </div>
        ) : (
          <div className="introPair">
            <div className="caseIdentity">
              <Img className="caseMark" file={projectMark('work/' + id)} loading="eager" />
              <h1>{name}</h1>
            </div>
            <p>{lead}</p>
          </div>
        )}
        {content && <CaseDigest id={id} />}
        <dl className="caseMeta">
          {[
            ...(id === 'hareer'
              ? [
                  [
                    t('I designed', 'مسؤوليتي'),
                    t('UX, UI, systems & motion', 'التجربة والواجهات والنظام والحركة'),
                  ],
                  [t('Team', 'تعاونت مع'), t('Management & engineers', 'الإدارة والمطوّرين')],
                  [t('Platforms', 'المنصّات'), t('Mobile & web', 'تطبيق وموقع')],
                ]
              : [
                  ...(content
                    ? [
                        [
                          t('I designed', 'مسؤوليتي'),
                          t('Search, booking & listings', 'البحث والحجز والنشر'),
                        ],
                      ]
                    : [[t('My role', 'دوري'), role]]),
                  [t('Scope', 'نطاق العمل'), field],
                ]),
            content
              ? [t('Timeline', 'الفترة'), content.date]
              : [t('Engagement', 'جهة العمل'), client],
          ].map(([key, value]) => (
            <div key={key}>
              <dt className="eyebrow">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {Object.keys(links).length > 0 && (
          <div className="outlets">
            {id === 'pharmasale' && <QuickTour id={id} content={content} />}
            {Object.entries(links)

              .map(([k, url]) => (
                <a
                  key={k}
                  href={id === 'khan' && k === 'web' ? url + (ar ? 'ar' : 'en') : url}
                  className="projectOutlet"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {networkNames[k]}
                  <Icon name="arrow" sz={18} />
                </a>
              ))}
          </div>
        )}
      </header>
      {content && <CaseIndex content={content} />}
      {!content && (
        <div className="caseMedia contained">
          <Cover id={id} priority />
        </div>
      )}
      {id === 'fitness' && (
        <section className="fitnessIdentity narrow">
          <div className="fitnessArtwork">
            <Img
              file="marks/fitness.webp"
              alt={t('A red F with a black lightning bolt', 'حرف F أحمر مع صاعقة سوداء')}
            />
          </div>
          <div>
            <h2>{t('Drawing the mark', 'تصميم الشعار')}</h2>
            <p>
              {t(
                'I drew the F with a forward slant. A narrow white gap separates the black bolt from the red letter, keeping both shapes distinct at the size of an app icon.',
                'رسمت حرف F بميلٍ للأمام، وتركت مسافة بيضاء رفيعة بين الصاعقة السوداء والحرف الأحمر حتى يبقى كل شكل واضحًا بحجم أيقونة التطبيق.',
              )}
            </p>
          </div>
        </section>
      )}
      {!content && <Contribution id={id} />}
      {content ? (
        <>
          <Walkthrough content={content} id={id} Viewer={FullScreen} />
          <GalleryDisclosure id={id}>
            <ScreenLibrary id={id} />
          </GalleryDisclosure>
          <Outcome id={id} content={content} />
        </>
      ) : (
        <ScreenLibrary id={id} />
      )}
      {id === 'hareer' && (
        <div className="connected narrow">
          {['process', 'system', 'motion'].map((route) => (
            <Go className="projectOutlet" to={route} key={route}>
              {label(route)}
              <Icon name="arrow" sz={18} />
            </Go>
          ))}
        </div>
      )}
      {nextPanel}
    </article>
  )
}
