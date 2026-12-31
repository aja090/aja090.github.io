import { FieldKit } from './Examples'
import { useVisitState, visit } from './Visit'
import Guide from './Guide'
import { useEffect, useState } from 'react'
import { useSite, Img, Icon, Head } from './ui'
const chapters = ['system/tokens', 'system/components', 'system/handoff']
function Specimen({ components = false }) {
  const { ar, t } = useSite(),
    [night, toggle] = useState(false),
    [arabic, localize] = useState(ar),
    [size, set] = useState(1),
    [state, change] = useState(0)
  useEffect(() => {
    localize(ar)
  }, [ar])
  const local = (en, arab) => (arabic ? arab : en)
  const preview = components
    ? ['Default', 'Pressed', 'Disabled', 'Success']
    : ['Compact', 'Regular', 'Large']
  const translated = components ? ['عادي', 'مضغوط', 'معطّل', 'نجاح'] : ['صغير', 'متوسط', 'كبير']
  const [radius, pad] = [
    [10, 12],
    [12, 16],
    [16, 20],
  ][size]
  return (
    <div className="specimen" data-states={components ? 4 : 3}>
      <Guide
        steps={[
          ['.specFoot button', () => localize(!ar), 1500],
          ['.toggleDark', () => toggle(true), 1500],
          ['.liveDemo', () => (components ? change(3) : set(2)), 2100],
        ]}
        onReset={() => {
          toggle(false)
          localize(ar)
          change(0)
          set(1)
        }}
      />
      <div className="specTop">
        <div className="choices">
          {preview.map((v, i) => (
            <button
              key={i}
              aria-pressed={i === (components ? state : size)}
              onClick={() => (components ? change(i) : set(i))}
            >
              {t(v, translated[i])}
            </button>
          ))}
        </div>
        <button
          className="toggleDark"
          aria-label={t('Dark theme', 'المظهر الداكن')}
          aria-pressed={night}
          onClick={() => toggle(!night)}
        >
          <Icon name={night ? 'sun' : 'moon'} />
        </button>
      </div>
      <div
        className={'demoCanvas ' + (night ? 'night' : '')}
        style={{
          '--token': night ? '#ECD9FF' : '#3E205A',
          '--inset': pad + 'px',
          '--radius': radius + 'px',
        }}
      >
        <div className="measure">
          <span>
            {t('Radius', 'الاستدارة')} {radius}px
          </span>
          <span>
            {t('Padding', 'التباعد')} {pad}px
          </span>
        </div>
        <button
          className={'liveDemo demo' + state}
          dir={arabic ? 'rtl' : 'ltr'}
          lang={arabic ? 'ar' : 'en'}
          disabled={state === 2}
          onClick={() => (components ? change(state === 3 ? 0 : 3) : set((size + 1) % 3))}
        >
          <Icon name={state === 3 ? 'check' : 'bag'} sz={24} />
          {state === 3 ? local('Added', 'تمّت الإضافة') : local('Add to cart', 'إضافة إلى السلّة')}
        </button>
        <div className="tokenValue" dir="ltr">
          action.primary · {night ? '#ECD9FF' : '#3E205A'}
        </div>
      </div>
      <div className="specFoot">
        <span>
          {components
            ? t('Try a state or press the button.', 'اختر حالة أو اضغط على الزر.')
            : t('Switch sizes to compare the spacing.', 'بدّل الحجم لمقارنة التباعد.')}
        </span>
        <button
          lang={arabic ? 'en' : 'ar'}
          className="textAction"
          onClick={() => localize(!arabic)}
        >
          {arabic ? 'English' : 'العربية'}
        </button>
      </div>
    </div>
  )
}
function Handoff() {
  const { t, ar } = useSite()
  const [rating, setRating] = useState(0)
  const [preview, setPreview] = useState(0)
  const visible = preview || rating
  const value = (n) => (n ? t(n + ' of 5', n + ' من 5') : t('No rating', 'بدون تقييم'))
  return (
    <div className="ratingDemo">
      <div className="ratingCanvas">
        <p>{t('How was your visit?', 'كيف كانت زيارتكِ؟')}</p>
        <div
          role="radiogroup"
          aria-label={t('Rate your visit', 'تقييم الزيارة')}
          onPointerLeave={() => setPreview(0)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              role="radio"
              aria-label={value(n)}
              aria-checked={rating === n}
              tabIndex={n === (rating || 1) ? 0 : -1}
              data-lit={n <= visible}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setPreview(n)
              }}
              onBlur={() => setPreview(0)}
              onClick={() => {
                setRating(n)
                setPreview(0)
              }}
              onKeyDown={(e) => {
                const delta = {
                  ArrowRight: ar ? -1 : 1,
                  ArrowLeft: ar ? 1 : -1,
                  ArrowUp: 1,
                  ArrowDown: -1,
                }
                if (!(e.key in delta) && !['Home', 'End'].includes(e.key)) return
                e.preventDefault()
                const target =
                  e.key === 'Home' ? 1 : e.key === 'End' ? 5 : ((n - 1 + delta[e.key] + 5) % 5) + 1
                e.currentTarget.parentElement.children[target - 1].focus()
                setPreview(0)
                setRating(target)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2 15 8.4 22 9.4 17 14.4 18.2 21.6 12 18.1 5.8 21.6 7 14.4 2 9.4 9 8.4Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
        <button
          className="textAction"
          disabled={!rating}
          onClick={() => {
            setRating(0)
            setPreview(0)
          }}
        >
          {t('Clear rating', 'مسح التقييم')}
        </button>
      </div>
      <dl aria-live="polite">
        {[
          [t('Selected', 'القيمة المختارة'), value(rating)],
          [t('Preview', 'المعاينة'), preview ? value(preview) : '—'],
          [t('Reading direction', 'اتجاه القراءة'), ar ? 'RTL' : 'LTR'],
          [t('On clear', 'عند المسح'), t('Return to empty', 'العودة لحالة فارغة')],
        ].map(([name, val]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SystemOverview({ onExplore }) {
  const { t, label } = useSite()
  const examples = [
    [
      <span className="tonePair">
        <i>Aa</i>
        <i>Aa</i>
      </span>,
      t(
        'How does one action stay recognisable in light and dark mode?',
        'كيف يحافظ الزر على هويته في المظهرين الفاتح والداكن؟',
      ),
      t('Switch themes', 'جرّب المظهرين'),
    ],
    [
      <span className="statePair">
        <i>{t('Add to cart', 'أضف للسلّة')}</i>
        <i>✓ {t('Added', 'تمت الإضافة')}</i>
      </span>,
      t(
        'What should shoppers see after they tap “Add to cart”?',
        'ماذا يرى المتسوّق بعد الضغط على «أضف للسلّة»؟',
      ),
      t('Try button states', 'جرّب حالات الزر'),
    ],
    [
      <span className="ratingPair">
        ★★★★<i>☆</i>
      </span>,
      t(
        'Which star comes first in Arabic, and what happens when a rating is cleared?',
        'من أي جهة يبدأ التقييم بالعربية؟ وماذا يحدث عند مسحه؟',
      ),
      t('Test the rating', 'جرّب التقييم'),
    ],
  ]
  return (
    <div className="systemOverview">
      {examples.map(([sample, question, action], i) => (
        <button type="button" key={chapters[i]} onClick={() => onExplore(i)}>
          <span className="systemSample" aria-hidden="true">
            {sample}
          </span>
          <strong>{label(chapters[i])}</strong>
          <span>{question}</span>
          <span className="trySample">
            {action}
            <Icon name="arrow" sz={18} />
          </span>
        </button>
      ))}
    </div>
  )
}

export default function System({ id }) {
  const { t, ar, label, root } = useSite()
  const [active, setActive] = useVisitState('systemTab', chapters.indexOf('system/' + id))
  function select(i) {
    if (active === i) return
    setActive(i)
    // No navigation or new history entry. Existing links still open this tab directly.
    if (root === '/' && location.protocol !== 'file:') {
      const route = chapters[i] || 'system'
      const path = (ar ? '/ar/' : '/') + route + '/'
      history.replaceState(
        { ...history.state, portfolioVisit: { ...visit(), path, systemTab: i } },
        '',
        path,
      )
      document.title = label(route) + ' · ' + (ar ? 'أصيل السلماسي' : 'Aseel Alsalmasi')
    }
  }
  const content = [
    [
      t('Colour and spacing', 'اللون والمسافات'),
      t(
        'I give an action one colour name, then assign a value for each theme. Switch themes to see the colour change. Switch sizes to see how padding and corner radius work together.',
        'أسمّي لون الإجراء بحسب وظيفته وأحدّد له قيمة في كل مظهر. بدّل المظهر لمقارنة اللون، ثم بدّل الحجم لترى كيف تتغيّر المسافات الداخلية واستدارة الزوايا معًا.',
      ),
      'modes.webp',
      t('Appearance variants', 'تنويعات المظهر'),
    ],
    [
      t('One button, four states', 'زر واحد بأربع حالات'),
      t(
        'I designed the cart button around a single question. Can I add this item now? A press gives immediate feedback. After the item is added, a check replaces the bag and the label confirms the action.',
        'صمّمت زر السلّة ليوضّح متى يمكن إضافة المنتج. يتفاعل الزر مع الضغط، وعند نجاح الإضافة تظهر علامة صحّ مكان الحقيبة ويتغيّر النص لتأكيد الإجراء.',
      ),
      'buttons.webp',
      t('Button variants', 'أنواع الأزرار'),
    ],
    [
      t('How a rating behaves', 'كيف يعمل التقييم؟'),
      t(
        'I pair each component with the rules a developer needs. Choose a star to set a rating. You can change it or clear it. Switching languages changes where the first star sits and keeps the same score.',
        'أوثّق سلوك المكوّن للمطوّر. اختر نجمة لتثبيت التقييم. يمكنك تغييره أو مسحه. وعند تبديل اللغة يتغيّر مكان النجمة الأولى وتبقى قيمة التقييم نفسها.',
      ),
      'rating.webp',
      t('Rating states', 'حالات التقييم'),
    ],
  ]
  const [title, copy, source, caption] = content[active] || []
  return (
    <>
      <Head
        kicker={t('Hareer · Product design', 'حرير · تصميم المنتج')}
        heading={t('Design system', 'نظام التصميم')}
      >
        {t(
          'At Hareer I define shared colours and spacing, design how components respond and document those decisions for developers.',
          'في حرير أحدّد الألوان والمسافات المشتركة، وأصمّم استجابة المكوّنات لكل تفاعل، ثم أوثّق سلوكها للمطوّرين.',
        )}
      </Head>
      <section className="wrap systemLab">
        <div role="tablist" aria-label={t('Design system', 'نظام التصميم')} className="systemTabs">
          {['system', ...chapters].map((path, pos, views) => {
            const i = pos - 1
            return (
              <button
                type="button"
                data-quick=""
                key={path}
                id={'system-tab-' + i}
                role="tab"
                aria-selected={i === active}
                data-overview={i === -1 ? '' : undefined}
                aria-controls="system-panel"
                tabIndex={active === i ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  const direction = ar ? -1 : 1
                  const count = views.length
                  const target = {
                    Home: 0,
                    End: count - 1,
                    ArrowLeft: (pos + count - direction) % count,
                    ArrowRight: (pos + count + direction) % count,
                  }[e.key]
                  if (target === undefined) return
                  e.preventDefault()
                  select(target - 1)
                  e.currentTarget.parentElement.children[target].focus({ preventScroll: true })
                }}
              >
                {i === -1 ? t('Overview', 'نظرة عامة') : label(path)}
              </button>
            )
          })}
        </div>
        <div
          role="tabpanel"
          tabIndex={0}
          id="system-panel"
          aria-labelledby={'system-tab-' + active}
        >
          {active === -1 ? (
            <SystemOverview
              onExplore={(i) => {
                select(i)
                document.getElementById('system-tab-' + i)?.focus({ preventScroll: true })
                document.querySelector('.systemTabs')?.scrollIntoView({ block: 'nearest' })
              }}
            />
          ) : (
            <>
              <div className="labIntro">
                <h2>{title}</h2>
                <p>{copy}</p>
              </div>
              {active === 2 ? <Handoff /> : <Specimen key={active} components={active === 1} />}
              <FieldKit active={active} />
              <div className="sourceHead">
                <h2>{caption}</h2>
                <span>{t('Hareer · Figma source', 'حرير · التصميم الأصلي في Figma')}</span>
              </div>
              <figure className="sheet">
                <Img key={source} file={source} alt={caption} />
              </figure>
            </>
          )}
        </div>
      </section>
    </>
  )
}
