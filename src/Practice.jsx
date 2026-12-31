import { useState, useRef } from 'react'
import { useVisitState } from './Visit'
import { useSite, Go, Img, Icon } from './ui'

export function TeamStory() {
  const { t } = useSite()
  const notes = [
    [
      t('A coupon with two dates?', 'هل يحتاج الكوبون إلى تاريخين؟'),
      t(
        'Management and I discussed adding a start time to an active coupon. Once it’s usable, the question is “How much time do I have left?” I kept just the expiry date and time on the card and in the details.',
        'ناقشت مع الإدارة إضافة وقت البدء لكوبون مفعّل. ما دام الكوبون جاهزًا للاستخدام، فالسؤال الأهم هو «كم بقي لي لاستخدامه؟» أبقيت تاريخ الانتهاء ووقته فقط على البطاقة وفي التفاصيل.',
      ),
    ],
    [
      t('From feedback to handoff', 'من الملاحظات إلى التسليم'),
      t(
        'When opinions differ, I show management the step that changes for the user. I check constraints with the Tech Lead, then hand the approved screens and interaction states to the developers.',
        'إذا اختلفنا، أعرض على الإدارة الخطوة التي سيتغيّر فيها سلوك الواجهة. أناقش القيود مع الـTech Lead، وبعد اعتماد التصميم أسلّم الشاشات وحالاتها للمطوّرين.',
      ),
    ],
    [
      t('When I reach for code', 'متى أستخدم البرمجة؟'),
      t(
        'A static screen can’t show how it feels to interrupt checkout. I use my front-end experience and AI to build working prototypes. I designed Hareer’s testing dashboard and will build its production front end.',
        'صورة واحدة ما توضّح أثر مقاطعة الشراء لطلب رقم الهاتف. أستخدم خبرتي ببرمجة الواجهات وأستعين بالذكاء الاصطناعي لبناء نماذج تفاعلية. صمّمت لوحة اختبارات حرير وسأتولّى برمجة واجهتها.',
      ),
      <Go className="textAction" to="work/testing">
        {t('Try the checkout flows', 'جرّب مسارات الشراء')} <Icon name="arrow" sz={16} />
      </Go>,
    ],
  ]
  return (
    <section className="fieldNotes teamwork wrap collaboration" aria-labelledby="teamHeading">
      <div>
        <h2 id="teamHeading">{t('Working with me', 'كيف أعمل مع الفريق؟')}</h2>
        <Go to="process" className="textAction">
          {t('My design process', 'منهجي في التصميم')} <Icon name="arrow" sz={18} />
        </Go>
      </div>
      <div className="teamLines">
        {notes.map(([title, body, link], i) => (
          <details key={i} open={i === 0 ? true : undefined}>
            <summary>
              {title}
              <Icon name="plus" sz={20} />
            </summary>
            <p>{body}</p>
            {link}
          </details>
        ))}
      </div>
    </section>
  )
}

export function ProjectTeam() {
  const { t } = useSite()
  return (
    <section
      className="fieldNotes teamwork narrow"
      aria-label={t('Working at Hareer', 'العمل في حرير')}
    >
      <div>
        <span className="eyebrow">{t('My responsibility', 'مسؤوليتي')}</span>
        <h2>{t('Who decides what?', 'كيف نتّخذ القرار؟')}</h2>
      </div>
      <div className="teamLines">
        <p>
          {t(
            'Management sets the business priorities. I map out each flow, present alternatives and flag edge cases before handoff.',
            'تحدّد الإدارة أولويات العمل. أحوّلها إلى مسارات للمستخدم، وأعرض البدائل وأحدّد الحالات الاستثنائية قبل التسليم.',
          )}
        </p>
        <details>
          <summary>
            {t('Review, handoff and follow-up', 'المراجعة والتسليم والمتابعة')}
            <Icon name="plus" sz={19} />
          </summary>
          <p>
            {t(
              'I review technical constraints with the Tech Lead. Once management approves the design, I share it with the developers and follow up on gaps they find during implementation.',
              'أناقش قيود التنفيذ مع الـTech Lead وأسلّم التصميم بعد موافقة الإدارة، ثم أراجع الحالات التي تظهر أثناء التنفيذ.',
            )}
          </p>
          <p>
            {t(
              'After release, management and I review internal performance trends to decide what to revisit. Those figures stay within the company.',
              'بعد الإطلاق، أراجع مع الإدارة اتجاه مؤشّرات الأداء لنحدّد ما يحتاج إلى تعديل. تبقى بيانات الأداء داخل الشركة.',
            )}
          </p>
        </details>
      </div>
    </section>
  )
}

export function BrandDecision({ Viewer }) {
  const { t } = useSite()
  const [index, select] = useVisitState('brandStep', 0)
  const [split, move] = useVisitState('brandSplit', 42)
  const drag = useRef(null)
  function slide(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const position = Math.max(
      0,
      Math.min(100, Math.round((100 * (e.clientX - rect.left)) / rect.width)),
    )
    move(100 - position)
  }
  const [expanded, show] = useState(null)
  const trigger = useRef(null)
  const shots = [
    ['brand/brand.webp', 'Choose a store', 'اختيار المتجر'],
    ['brand/stores.webp', 'Compare stores', 'مقارنة المتاجر'],
    ['brand/single.webp', 'Go straight to one store', 'الانتقال مباشرة إلى المتجر'],
    ['brand/v2.png', 'Earlier brand page · V2', 'صفحة العلامة السابقة · V2'],
  ]
  const examples = [
    [
      t('Several stores', 'عدّة متاجر'),
      t(
        'The new row names the action and shows the number of sellers. A shopper can open the list without leaving the brand page.',
        'يعرض الصف الجديد الإجراء وعدد المتاجر. يمكن للمتسوّقة فتح القائمة من صفحة العلامة نفسها.',
      ),
    ],
    [
      t('Store list', 'قائمة المتاجر'),
      t(
        'Names and ratings help shoppers choose a seller. Closing the sheet keeps the category and products in view.',
        'تساعد الأسماء والتقييمات في اختيار البائع. عند إغلاق القائمة تبقى المتسوّقة في مكانها بين المنتجات.',
      ),
    ],
    [
      t('One store', 'متجر واحد'),
      t(
        'A list with one option would ask for a second tap. I show the seller’s name in the row and link directly to that store.',
        'قائمة بخيار وحيد تتطلّب ضغطة إضافية. لذلك أظهرتُ اسم المتجر في الصف وجعلتُ الضغط ينقل المتسوّقة إليه مباشرة.',
      ),
    ],
  ]
  return (
    <section className="versionNote contained" tabIndex={-1} id="decision-4">
      <div className="versionCopy">
        <div className="eyebrow">
          <bdi>04 / V2 → V3</bdi> · {t('Brand page', 'صفحة العلامة التجارية')}
        </div>
        <h2>{t('When does a store list help?', 'متى نحتاج إلى قائمة متاجر؟')}</h2>
        <p>
          {t(
            'In V2, the header showed the brand and its rating. In V3, I added a way to choose a seller before browsing. Slide to compare.',
            'عرضت ترويسة V2 العلامة وتقييمها. في V3 أضفتُ اختيار المتجر قبل تصفّح المنتجات. حرّك المؤشر للمقارنة.',
          )}
        </p>
        <div
          className="switchNotes"
          role="group"
          aria-label={t('V3 store selection', 'اختيار المتجر في V3')}
        >
          {examples.map(([name], i) => (
            <button
              key={i}
              data-quick=""
              aria-pressed={index === i}
              onClick={() => {
                select(i)
                move(0)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <p className="versionWhy" aria-live="polite">
          {examples[index][1]}
        </p>
        <Go className="textAction" to="process">
          {t('Try search and filter recovery', 'جرّب استرجاع نتائج البحث')}{' '}
          <Icon name="arrow" sz={16} />
        </Go>
      </div>
      <div className="versionCompare">
        <button
          data-quick=""
          className="versionShot"
          ref={trigger}
          onPointerDown={(e) => {
            if (e.button === 0 && e.isPrimary) drag.current = { x: e.clientX, active: false }
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.isPrimary || !(e.buttons & 1)) return
            if (!drag.current.active && Math.abs(drag.current.x - e.clientX) < 7) return
            drag.current.active = true
            if (!e.currentTarget.hasPointerCapture(e.pointerId))
              e.currentTarget.setPointerCapture(e.pointerId)
            slide(e)
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onDragStart={(e) => e.preventDefault()}
          onClick={(e) => {
            if (!drag.current?.active || e.detail === 0) show(split > 50 ? 3 : index)
            drag.current = null
          }}
          aria-label={t('Enlarge', 'تكبير') + ' · ' + t(...shots[split > 50 ? 3 : index].slice(1))}
        >
          <Img
            width={390}
            height={844}
            key={shots[index][0]}
            file={shots[index][0]}
            alt={t(...shots[index].slice(1))}
          />
          <span className="shotFocus" data-list={index === 1} />
          <span
            className="previousShot"
            style={{ clipPath: 'inset(0 0 0 ' + (100 - split) + '%)' }}
          >
            <Img file="brand/v2.png" width={390} height={844} alt={t(...shots[3].slice(1))} />
          </span>
          {split > 0 && split < 100 && (
            <span className="splitLine" style={{ left: 100 - split + '%' }}>
              <span>↔</span>
            </span>
          )}
          <i>
            <Icon name="plus" />
          </i>
        </button>
        <div className="versionControl" dir="ltr">
          <button data-quick="" aria-pressed={split === 100} onClick={() => move(100)}>
            V2
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={100 - split}
            onChange={(e) => move(100 - Number(e.target.value))}
            aria-label={t('Compare V2 and V3', 'قارن بين V2 وV3')}
            aria-valuetext={'V2 ' + split + '%, V3 ' + (100 - split) + '%'}
          />
          <button data-quick="" aria-pressed={split === 0} onClick={() => move(0)}>
            V3
          </button>
        </div>
      </div>
      {expanded !== null && (
        <Viewer
          slides={shots}
          index={expanded}
          start={show}
          close={() => {
            if (expanded !== 3) {
              select(expanded)
              move(0)
            } else move(100)
            show(null)
            trigger.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </section>
  )
}

export function OwnerNote() {
  const { t } = useSite()
  return (
    <section className="fieldNotes teamwork narrow decisionRationale" id="decision-2" tabIndex={-1}>
      <div>
        <span className="eyebrow">
          <bdi>02</bdi> / {t('Property listing redesign', 'إعادة تصميم نشر العقار')}
        </span>
        <h2>{t('Wrong pin. Now what?', 'وضعتَ الدبوس في المكان الخطأ؟')}</h2>
      </div>
      <div className="teamLines">
        <p>
          {t(
            'I separated property details, location, amenities, pricing and media. A wrong pin now has a clear place to fix it.',
            'قسّمت النشر إلى نوع العقار والموقع والمواصفات والسعر والصور. إذا لاحظ المالك خطأ الدبوس أثناء رفع الصور، يعرف إلى أي خطوة يرجع لتعديله.',
          )}
        </p>
        <details>
          <summary>
            {t('Why split the form?', 'لماذا قسّمتُ النموذج؟')}
            <Icon name="plus" sz={19} />
          </summary>
          <p>
            {t(
              'A long form puts every field on one page. Shorter steps keep related questions together but add navigation. I kept progress and the back action visible to make that trade-off work.',
              'النموذج الطويل يجمع كل الحقول في صفحة واحدة. تقسيمه يجمع الأسئلة المتشابهة لكنّه يضيف تنقّلًا بين الخطوات، لذلك أبقيتُ مؤشّر التقدّم وزر الرجوع ظاهرين.',
            )}
          </p>
        </details>
      </div>
    </section>
  )
}
