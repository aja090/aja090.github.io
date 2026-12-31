import { useRef, useState } from 'react'
import { useSite, Img, Icon, Go } from './ui'
import { catalogue } from './content/gallery.mjs'
import { useVisitState } from './Visit'

// Each perspective pairs the desktop design with the corresponding mobile flow.
const screens = catalogue.testing.flatMap(group=>group.shots)
const example = ['Design previews · Sample data', 'معاينة التصاميم · بيانات تجريبية']

export function Experiment({ Viewer, standalone = false }) {
  const { t } = useSite()
  const [side, choose] = useVisitState('testingSide', 0)
  const [view, show] = useState(null)
  const buttons = useRef([])
  const roles = [t('Product team', 'فريق المنتج'), t('Participants', 'المشاركون')]
  const notes = [
    t('Which test needs attention? I kept the status, votes and leading design in one row so the team can scan open tests before reading comments.',
      'أيّ اختبار يحتاج إلى متابعة؟ جمعتُ الحالة والأصوات والتصميم المتصدّر في صفّ واحد، ليراجع الفريق الاختبارات المفتوحة قبل قراءة الملاحظات.'),
    t('When should we ask for a phone number? Participants can try each checkout flow on their phone before choosing one.',
      'متى نطلب رقم الهاتف؟ يستطيع المشارك تجربة كل مسار للدفع على هاتفه قبل اختيار الأنسب.'),
  ]
  return (
    <section className="experiment contained" id="decision-5" tabIndex={-1} aria-labelledby="testing-title">
      <div className="testingIntro">
        <div>
          <div className="eyebrow">{standalone ? t('Original screens', 'التصاميم الأصلية') : <bdi>05 / Hareer · A/B</bdi>}</div>
          <h2 id="testing-title">{t('One test, two perspectives', 'اختبار واحد من زاويتين')}</h2>
          {standalone ? <p>{t('Switch roles to see my original desktop and mobile designs.', 'بدّل بين الواجهتين لرؤية تصاميمي الأصلية للحاسوب والهاتف.')}</p> : <>
            <p>{t('I designed Hareer’s A/B testing dashboard. I’ll code it myself, too.',
              'صمّمتُ لوحة اختبارات A/B في حرير، وسأتولّى برمجتها أيضًا.')}</p>
            <Go to="work/testing" className="tryTest">{t('Compare designs & vote','قارن التصاميم وصوّت')} <Icon name="arrow" sz={17}/></Go>
          </>}
        </div>
        <div>
          <div className="switchNotes" role="group" aria-label={t('View as', 'اعرض بصفة')}>
            {roles.map((role, i) => <button key={i} data-quick="" aria-pressed={i === side}
              aria-controls="testing-views" onClick={() => choose(i)}>{role}</button>)}
          </div>
          <p aria-live="polite">{notes[side]}</p>
        </div>
      </div>
      <div className="testingBoard" id="testing-views">
        <small>{t(...example)} · {t('Tap to enlarge','اضغط للتكبير')}</small>
        <div className="testingViews">
          {[0, 1].map(slot => {
            const i = side * 2 + slot
            const [file, en, ar] = screens[i]
            return <button key={slot} className="testingShot" ref={el => { buttons.current[slot] = el }}
              data-quick="" aria-haspopup="dialog" onClick={() => show(i)}
              aria-label={t('Enlarge', 'تكبير') + ' · ' + t(en, ar)}>
              <Img key={file} file={file} alt={t(en, ar)} width={slot ? 390 : 1920} height={slot ? 844 : 1080}/>
              <span>{slot ? t('Mobile', 'الهاتف') : t('Desktop', 'الحاسوب')} <Icon name="plus" sz={18}/></span>
            </button>
          })}
        </div>

      </div>
      {view !== null && <Viewer slides={screens} group={example} index={view} start={show} close={() => {
        choose(Math.floor(view / 2))
        show(null)
        buttons.current[view % 2]?.focus({ preventScroll: true })
      }}/>}
    </section>
  )
}
