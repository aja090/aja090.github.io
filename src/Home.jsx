import { profile, cvFile } from './content/routes.mjs'
import { useVisitState } from './Visit'
import { AdditionalWork } from './Covers'
import Guide from './Guide'
import { TeamStory } from './Practice'
import StudioCards from './StudioCards'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Go, Img, Icon, Mark, useSite } from './ui'
import Portrait from './Portrait'
import { Feature, useHomeScroll } from './Showcase'
import { Location } from './Shell'

function Hero() {
  const host = useRef(null),
    rail = useRef(null),
    { ar, t, asset } = useSite()
  const name = t('Aseel Alsalmasi', 'أصيل السلماسي')
  useEffect(() => {
    const row = rail.current,
      frame = host.current,
      mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let width = 0
      let base = 0
      let shift = 0
      let pace = 0
      let disposed = false
      const page = frame.closest('.page')
      const initial = ar ? 1 : -1
      let direction = initial
      let previousY = window.scrollY
      let velocity = 0

      function draw() {
        row.style.transform = 'translate3d(' + (base + shift) + 'px,0,0)'
      }
      function measure() {
        if (disposed) return
        const viewport = frame.clientWidth
        const unit = row.children[0]
        const nameWidth = unit.querySelector('span').getBoundingClientRect().width
        const phase = width ? shift / width : 0
        width = unit.getBoundingClientRect().width
        shift = phase * width
        // Start with the given name in view, including on narrow RTL screens.
        const edge = viewport * 0.055
        const center = (viewport - nameWidth) / 2
        base = (center >= edge ? center : ar ? 2 * center - edge : edge) - width
        pace = Math.max(34, Math.min(80, viewport * 0.046))
        draw()
      }
      function animate(time, delta) {
        const y = Math.max(0, window.scrollY)
        const distance = y - previousY
        previousY = y
        if (!width || document.hidden || page?.dataset.intro) return
        const dt = Math.min(52, Math.max(1, delta))
        // Keep the direction of the last deliberate scroll after inertia settles.
        if (Math.abs(distance) > 0.35) direction = distance > 0 ? -initial : initial
        const boost = 235 * Math.tanh((Math.abs(distance) * 1000) / (1400 * dt))
        velocity += (direction * (pace + boost) - velocity) * (1 - Math.exp(-dt / 155))
        shift += (velocity * dt) / 1000
        if (Math.abs(shift) >= width * 0.5) shift -= Math.sign(shift) * width
        draw()
      }
      measure()
      const ro = new ResizeObserver(measure)
      ro.observe(frame)
      ro.observe(row.children[0])
      document.fonts.ready.then(measure)
      const view = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(animate)
        if (!entry.isIntersecting || disposed) return
        previousY = window.scrollY
        gsap.ticker.add(animate)
      })
      view.observe(frame)
      return () => {
        disposed = true
        gsap.ticker.remove(animate)
        ro.disconnect()
        view.disconnect()
        row.style.transform = ''
      }
    })
    return () => mm.revert()
  }, [ar])
  return (
    <section className="hero" ref={host}>
      <div className="heroCanvas">
        <Portrait />
        <div className="vignette" />
        <div className="heroCopy">
          <div className="marquee" aria-hidden dir="ltr">
            <div ref={rail}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <span dir="auto">{name}</span>
                  <i>
                    <Mark />
                  </i>
                </div>
              ))}
            </div>
          </div>
          <Location />
          <div className="profession">
            <h1 className="roleTitle">
              <span className="heroSignature">{name}</span> <bdi lang="en">Product Designer</bdi>
            </h1>
            <span className="introLine">
              {t(
                'I design products, build design systems and code prototypes to test ideas.',
                'أصمّم منتجات رقمية، وأبني أنظمة تصميم، وأبرمج نماذج لاختبار الأفكار.',
              )}
            </span>
            <small>
              {t(
                '3+ years · Apps, websites & dashboards',
                'أكثر من ٣ سنوات في التطبيقات والمواقع ولوحات التحكّم',
              )}
            </small>
            <div className="heroLinks">
              <a href="#featured" className="workJump">
                <span className="magnetText">{t('Selected work', 'أعمال مختارة')}</span>{' '}
                <Icon name="down" sz={19} />
              </a>
              <a
                className="heroResume"
                href={asset('cv/' + cvFile)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t(
                  'View CV in English (PDF, new tab)',
                  'السيرة الذاتية بالإنجليزية (PDF، تبويب جديد)',
                )}
              >
                {t('View CV', 'السيرة')} <Icon name="arrow" sz={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Each print opens the work it shows, even when the prints overlap.
const profileSamples = [
  {
    to: 'work/baity',
    kind: 'mobile',
    image: 'responsive/farm-320.webp',
    caption: ['Mobile UI', 'واجهات'],
    label: ['Baity · Farm search', 'بيتي · البحث عن مزرعة'],
  },
  {
    to: 'motion',
    kind: 'motion',
    image: 'parcel-idle.png',
    caption: ['Motion', 'الحركة'],
    label: ['Hareer animations', 'تجارب حرير'],
  },
  {
    to: 'work/testing',
    kind: 'dashboard',
    image: 'responsive/testing-team-320.webp',
    caption: ['A/B test', 'اختبار A/B'],
    label: ['Hareer dashboard', 'لوحة تحكّم حرير'],
  },
]

function AboutIntro() {
  const { t, asset } = useSite()
  return (
    <section className="aboutIntro" aria-labelledby="about-intro-title">
      <div className="wrap" data-enter="">
        <div className="profileSummary">
          <h2 id="about-intro-title">{t('About me', 'عنّي')}</h2>
          <p className="profileNow">
            {t('A designer', 'أصمّم الفكرة')} <strong>{t('who builds.', 'وأبرمجها.')}</strong>
          </p>
          <p className="profilePast">
            {t(
              'At Hareer, even the cart’s position was a design decision. I made the case for keeping it low and used motion to show shoppers where their items went.',
              'في حرير، ناقشتُ مع الإدارة أين نضع السلّة. أوضحتُ لماذا فضّلتها في الأسفل، وصمّمت حركة تُري المتسوّق أين ذهب المنتج بعد إضافته.',
            )}
          </p>
        </div>
        <div className="profilePrints">
          {profileSamples.map(({ to, kind, image, caption, label }) => (
            <Go
              key={to}
              to={to}
              className="profilePrint"
              data-print={kind}
              aria-label={t(...caption) + ' · ' + t(...label)}
            >
              <span className="printArt">
                <Img file={image} />
              </span>
              <span className="printCaption">
                {t(...caption)}
                <Icon name="arrow" sz={15} />
              </span>
            </Go>
          ))}
        </div>
        <div className="profileActions">
          <Go to="about" hash="#experience" className="profileLink">
            <span className="magnetText">{t('My experience', 'مسيرتي المهنية')}</span>
            <Icon name="arrow" sz={18} />
          </Go>
          <a
            className="profileCV"
            href={asset('cv/' + cvFile)}
            target="_blank"
            rel="noopener noreferrer"
            type="application/pdf"
          >
            {t('View CV', 'السيرة بالإنجليزية')} <bdi>PDF</bdi>
          </a>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  const { t } = useSite()
  const bench = useRef(null)
  useHomeScroll(bench)
  return (
    <>
      <Hero />
      <AboutIntro />
      <Feature id="hareer" />
      <Feature id="baity" />
      <AdditionalWork />
      <section className="bench" ref={bench}>
        <div className="wrap">
          <h2>{t('Behind the interface', 'خلف الواجهة')}</h2>
          <StudioCards />
        </div>
      </section>
    </>
  )
}
export function About() {
  const { t, ar, asset } = useSite()
  const [expanded, expand] = useVisitState('job', null)
  const product = 'Product Designer',
    ux = 'UI/UX Designer',
    fr = 'Freelance'
  const jobs = [
    [
      t('Hareer', 'حرير'),
      product,
      t('Mar 2026 – Present', 'آذار 2026 – الآن'),
      t(
        'I designed multi-store checkout and specialist selection. I document tokens and component states in Figma and use Blender to explore how motion can confirm an action.',
        'صمّمتُ الشراء من متاجر متعدّدة واختيار المختصّة. أوثّق قيم التصميم وحالات المكوّنات في Figma وأستخدم Blender لتوضيح نتيجة الإجراء بالحركة.',
      ),
      'hareer',
    ],
    [
      t('Baity', 'بيتي'),
      product,
      t('Jan 2025 – Mar 2026', 'كانون الثاني 2025 – آذار 2026'),
      t(
        'Farm rentals, residential complexes and a new property publishing flow.',
        'تأجير المزارع والمجمعات السكنية وإعادة تصميم خطوات نشر العقار.',
      ),
      'baity',
    ],
    [
      'Hub200',
      ux + ' · ' + fr,
      t('Aug – Oct 2025', 'آب – تشرين الأول 2025'),
      t(
        'In three months at Hub200, I designed purchasing flows for pharmacies and warehouses.',
        'صمّمت مسارات شراء الأدوية للصيدليات والمذاخر ضمن ثلاثة أشهر مع Hub200.',
      ),
      'pharmasale',
    ],
    [
      'MEM Group',
      ux + ' · ' + fr,
      t('Nov 2024 – Jan 2025', 'تشرين الثاني 2024 – كانون الثاني 2025'),
      t(
        'Khan Mandi’s website and guest survey, and an Arabic dashboard for Isnad.',
        'موقع خان مندي واستبيان الزوّار، ولوحة تحكّم إسناد بالعربية.',
      ),
      'khan',
    ],
    [
      t('Alkawkab Aldori', 'الكوكب الدري'),
      ux,
      t('Feb 2023 – Jul 2024', 'شباط 2023 – تموز 2024'),
      t(
        'Darak for residents and a residential management dashboard for staff.',
        'تطبيق دارك للسكّان ولوحة لإدارة المجمّعات السكنية.',
      ),
      'darak',
    ],
    [
      fr,
      ux,
      '',
      t('Trend, Alnomoor and five pages for JODER.', 'ترند والنمور وخمس صفحات من منصّة جودير.'),
      'alnomoor',
    ],
  ]
  return (
    <>
      <section className="bio wrap">
        <div className="bioPortrait">
          <Portrait />
        </div>
        <div>
          <div className="kicker">
            <bdi lang="en">Product Designer</bdi> · {t('Baghdad, Iraq', 'بغداد، العراق')}
          </div>
          <h1>{t('I’m Aseel.', 'أنا أصيل.')}</h1>
          <p>
            {t(
              'I’ve spent over three years designing digital products, from finding a weekend farm at Baity to checking out across stores at Hareer.',
              'منذ أكثر من ثلاث سنوات أصمّم منتجات رقمية، من البحث عن مزرعة لعطلة نهاية الأسبوع في بيتي إلى الشراء من عدّة متاجر في حرير.',
            )}
          </p>
          <p className="availableFor">
            {ar ? (
              <>
                متاح لفرص <bdi lang="en">Full-time</bdi> و<bdi lang="en">Freelance</bdi> في العراق
                والخليج وأوروبا.
              </>
            ) : (
              'Open to full-time and freelance work in Iraq, the Gulf and Europe.'
            )}
          </p>
          <div className="hire">
            <a className="resumeLink" href={asset('cv/' + cvFile)} download={cvFile}>
              <span className="magnetText">{t('Download CV', 'السيرة بالإنجليزية')}</span>
              <bdi>PDF</bdi>
              <Icon name="down" sz={18} />
            </a>
            <a
              className="textAction"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <Icon name="arrow" sz={16} />
            </a>
            <a
              className="textAction"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <Icon name="arrow" sz={16} />
            </a>
            <a className="textAction" href={'mailto:' + profile.mail}>
              {t('Email', 'البريد')} <Icon name="mail" sz={17} />
            </a>
          </div>
        </div>
      </section>
      <section
        id="experience"
        className="experience wrap"
        tabIndex={-1}
        aria-labelledby="experience-title"
      >
        <div className="xpName">
          <Mark />
          <h2 id="experience-title">{t('Experience', 'الخبرة العملية')}</h2>
        </div>
        <div className="jobRows">
          <Guide steps={[['summary', null, 700, ar ? 0.06 : 0.94, 0.52]]} repeat={0} />
          {jobs.map(([company, role, date, note, id]) => (
            <details
              name="positions"
              key={id}
              open={expanded === id}
              onToggle={(e) => {
                if (e.currentTarget.open) expand(id)
                else if (expanded === id) expand(null)
              }}
            >
              <summary>
                <span>
                  <strong>
                    {company}
                    {id === 'hareer' && (
                      <span className="currentRole">{t('Current', 'حاليًا')}</span>
                    )}
                  </strong>
                  <small dir="ltr">{role}</small>
                </span>
                {date ? <time>{date}</time> : <span />}
                <Icon name="plus" />
              </summary>
              <p>{note}</p>
              <Go to={'work/' + id} />
              {id === 'hareer' && <Go to="work/testing" />}
              {id === 'darak' && <Go to="work/ka" />}
              {id === 'khan' && <Go to="work/isnad" />}
              {id === 'alnomoor' && (
                <>
                  <Go to="work/trend" />
                  <Go to="work/joder" />
                </>
              )}
            </details>
          ))}
        </div>
      </section>
      <TeamStory />
      <ProfilePractice />
    </>
  )
}

function ProfilePractice() {
  const { t } = useSite()
  const examples = [
    [
      'system',
      t('Design systems', 'أنظمة التصميم'),
      t('Define reusable components in Figma', 'أحدّد المكوّنات القابلة لإعادة الاستخدام في Figma'),
    ],
    [
      'motion',
      t('3D & animation', 'المجسّمات والحركة'),
      t(
        'Show what changes after a tap with Blender and Lottie',
        'أوضّح نتيجة الضغطة بحركة أصمّمها في Blender وLottie',
      ),
    ],
    [
      'work/testing',
      t('Interactive prototypes', 'النماذج التفاعلية'),
      t('Compare checkout flows in a working demo', 'أقارن مسارات الدفع في تجربة قابلة للتفاعل'),
    ],
  ]
  return (
    <section className="practiceTools wrap" aria-labelledby="practice-tools">
      <h2 id="practice-tools">
        {t('How I take a design into production', 'من التصميم إلى التنفيذ')}
      </h2>
      <div>
        {examples.map(([route, title, tools], i) => (
          <Go key={route} to={route}>
            <Img
              className="practicePreview"
              file={['buttons.webp', 'parcel-idle.png', 'testing/compare.png'][i]}
              width="120"
              height="90"
            />
            <span>
              {title}
              <small>{tools}</small>
            </span>
            <Icon name="arrow" sz={19} />
          </Go>
        ))}
      </div>
      <Go className="sideProject" to="work/fitness">
        <Img file="marks/fitness.webp" width="58" height="58" />
        <span>
          <small>{t('A personal project', 'مشروع شخصي')}</small>
          {t(
            'I designed a fitness app for my own gym routine, right down to the logo.',
            'صمّمت تطبيق لياقة يناسب روتيني في النادي، حتى الشعار رسمته بنفسي.',
          )}
        </span>
        <Icon name="arrow" sz={22} />
      </Go>
    </section>
  )
}
