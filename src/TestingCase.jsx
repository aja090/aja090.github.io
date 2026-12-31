import { useRef } from 'react'
import { useSite, Go, Img, Icon } from './ui'
import { ReturnLink, useVisitState } from './Visit'
import { Experiment } from './Experiment'
import { projectMark } from './content/work.mjs'
import { contributions } from './content/contributions.mjs'

// An isolated preference exercise. Only this browser history entry owns a vote.
const paths = {
  A: ['cart', 'checkout', 'phone', 'place', 'done'],
  B: ['cart', 'phone', 'checkout', 'place', 'done'],
  C: ['cart', 'checkout', 'saved', 'phone', 'done'],
  D: ['cart', 'inline', 'confirm', 'place', 'done'],
}
const sample = { A: 8, B: 4, C: 5, D: 8 }
const variants = Object.keys(paths)
const initial = { option: 'A', step: 0, vote: null, results: false, tried: [], progress: {} }
// Count a flow only when its phone prompt is visible. C first asks on hold.
const prompts = new Set(['phone', 'inline', 'saved'])

function Checkout({ option, step, update, canVote }) {
  const { t } = useSite()
  const flow = paths[option]
  const stage = flow[step]
  const copy = {
    cart: [
      t('Your bag', 'سلّتك'),
      t('One item · Guest checkout', 'منتج واحد · شراء كضيف'),
      t('Checkout', 'متابعة الشراء'),
    ],
    checkout: [
      t('Review order', 'مراجعة الطلب'),
      t('Home delivery · Baghdad', 'توصيل إلى المنزل · بغداد'),
      option === 'C' ? t('Save order', 'حفظ الطلب') : t('Continue to payment', 'متابعة الدفع'),
    ],
    phone: [
      t('Verify phone', 'تأكيد الهاتف'),
      t('Use a sample number to continue.', 'تابع برقم تجريبي.'),
      t('Verify sample number', 'تأكيد الرقم التجريبي'),
    ],
    saved: [
      t('Order on hold', 'الطلب معلّق'),
      t('Preparation starts after phone verification.', 'يبدأ تجهيز الطلب بعد تأكيد الهاتف.'),
      t('Verify phone', 'تأكيد الهاتف'),
    ],
    inline: [
      t('Review order', 'مراجعة الطلب'),
      t('Phone number · Sample', 'رقم الهاتف · تجريبي'),
      t('Continue with this number', 'المتابعة بهذا الرقم'),
    ],
    confirm: [
      t('Confirm number', 'تأكيد الرقم'),
      t('Confirm without leaving checkout.', 'أكّد الرقم من داخل صفحة الدفع.'),
      t('Confirm', 'تأكيد'),
    ],
    place: [
      t('Ready to order', 'جاهز للطلب'),
      t('Verified · Cash on delivery', 'تم تأكيد الرقم · الدفع عند الاستلام'),
      t('Place demo order', 'إرسال طلب تجريبي'),
    ],
    done: [
      t('Order confirmed', 'تم تأكيد الطلب'),
      canVote
        ? t('You can now vote for your preferred flow.', 'يمكنك الآن التصويت للمسار الذي تفضّله.')
        : t('Try a second flow to compare.', 'جرّب مسارًا ثانيًا للمقارنة.'),
      t('Replay', 'إعادة التجربة'),
    ],
  }
  const [title, hint, action] = copy[stage]
  const number = ['inline', 'phone', 'confirm'].includes(stage)
  return (
    <div className="trialPhone">
      <div className="trialProgress">
        <Img file="marks/hareer.webp" alt={t('Hareer', 'حرير')} width={30} height={30} />
        <bdi dir="ltr">
          {option} · {step + 1} / {flow.length}
        </bdi>
        <button data-quick="" disabled={!step} onClick={() => update({ step: 0 })}>
          {t('Restart ', 'أعد مسار ')}
          <bdi>{option}</bdi>
        </button>
      </div>
      <div className="trialScreen" key={option + stage} aria-live="polite">
        <h3>{title}</h3>
        <div className="trialProduct">
          <Img file="blush.png" preview="60px" alt="" width={60} height={60} loading="eager" />
          <div>
            {t('Powder blush', 'أحمر خدود بودرة')}
            <strong>{t('IQD 21,000', '٢١٬٠٠٠ د.ع.')}</strong>
          </div>
        </div>
        {['checkout', 'inline', 'place'].includes(stage) && (
          <div className="trialTotal">
            <span>{t('Total with delivery', 'المجموع مع التوصيل')}</span>
            <strong>{t('IQD 26,000', '٢٦٬٠٠٠ د.ع.')}</strong>
          </div>
        )}
        <p>{hint}</p>
        {number && (
          <bdi className="trialNumber" dir="ltr">
            +964 7•• ••• ••42
          </bdi>
        )}
      </div>
      <button
        data-quick=""
        className="advanceTrial"
        onClick={() => update({ step: stage === 'done' ? 0 : step + 1 })}
      >
        {action}
      </button>
    </div>
  )
}

function PreferenceDemo() {
  const { t } = useSite()
  const [state, save] = useVisitState('preferenceDemo', initial)
  const { option, vote, step, results, tried = [], progress = {} } = state
  const modeButtons = useRef([])
  const options = useRef(null)
  const update = (patch) => save({ ...state, ...patch })
  // Voting is independent of which prototype is currently on screen.
  const eligible = variants.filter((id) => tried.includes(id))
  const canVote = eligible.length >= 2
  function advance({ step }) {
    const reached = prompts.has(paths[option][step])
    update({
      step,
      progress: { ...progress, [option]: step },
      tried: reached && !tried.includes(option) ? [...tried, option] : tried,
    })
  }
  function compare() {
    const firstUntried = options.current.querySelector('button[data-tried="false"]')
    firstUntried?.focus({ preventScroll: true })
    options.current.dispatchEvent(new CustomEvent('journey:reveal', { bubbles: true }))
  }
  const switchView = (show, patch = {}) => {
    update({ ...patch, results: show })
    const button = modeButtons.current[Number(show)]
    button?.focus({ preventScroll: true })
    if (show !== results || patch === initial)
      requestAnimationFrame(() => {
        button
          ?.closest('.trial')
          ?.dispatchEvent(new CustomEvent('journey:reveal', { bubbles: true }))
      })
  }
  const choices = {
    A: t('After reviewing the total', 'بعد مراجعة المجموع'),
    B: t('Right after the bag', 'بعد السلّة مباشرةً'),
    C: t('After saving the order', 'بعد حفظ الطلب'),
    D: t('Inside checkout', 'داخل صفحة الدفع'),
  }
  const labels = {
    A: t('After review', 'بعد المراجعة'),
    B: t('After cart', 'بعد السلّة'),
    C: t('After saving', 'بعد الحفظ'),
    D: t('In checkout', 'أثناء الدفع'),
  }
  const tradeoffs = {
    A: t('Review the total, then verify before paying.', 'راجع المجموع ثم أكّد رقمك قبل الدفع.'),
    B: t('Verify before you see delivery costs.', 'تؤكّد رقمك مبكرًا، قبل أن ترى تكلفة التوصيل.'),
    C: t(
      'The saved order waits for verification.',
      'تحفظ طلبك أولًا، ويبقى معلّقًا حتى تؤكّد رقمك.',
    ),
    D: t(
      'Enter your number beside the order total.',
      'يبقى الرقم بجانب المجموع، مع حقل إضافي في صفحة الدفع.',
    ),
  }
  const counts = variants.map((id) => sample[id] + Number(id === vote))
  const total = counts.reduce((n, k) => n + k, 0)
  const ranked = variants
    .map((id, i) => ({ id, count: counts[i] }))
    .sort((a, b) => b.count - a.count)
  const leaders = ranked.filter((row) => row.count === ranked[0].count).map((row) => row.id)
  const tied = leaders.length > 1
  const gap = ranked[0].count - ranked[1].count
  return (
    <section className="trial contained" aria-labelledby="trialQuestion">
      <div className="trialBar">
        <div role="group" aria-label={t('Demo view', 'واجهة التجربة')}>
          {[t('Participant', 'المشارك'), t('Team results', 'نتائج الفريق')].map((name, i) => (
            <button
              key={i}
              data-quick=""
              ref={(el) => {
                modeButtons.current[i] = el
              }}
              aria-pressed={results === !!i}
              onClick={() => switchView(!!i)}
            >
              {name}
            </button>
          ))}
        </div>
        <button className="resetTrial" data-quick="" onClick={() => switchView(false, initial)}>
          {t('Clear all', 'مسح الكل')}
        </button>
      </div>
      <div className="trialStage" data-results={results}>
        <div className="trialCopy">
          <span>
            {results
              ? t('Preference test · Sample data', 'اختبار تفضيل · بيانات تجريبية')
              : t('Try two flows, then vote', 'جرّب مسارين ثم صوّت')}
          </span>
          <h2 id="trialQuestion">
            {results
              ? t('How close was the vote?', 'ما الفارق في التصويت؟')
              : t('When should we ask for your number?', 'متى نطلب رقم الهاتف؟')}
          </h2>
          {results ? (
            <>
              <p role="status">
                {vote ? (
                  <>
                    {t('Your vote', 'صوتك')} <bdi>{vote}</bdi> · {choices[vote]}
                  </>
                ) : (
                  t('No vote yet. These are sample results.', 'لم تصوّت بعد. هذه نتائج تجريبية.')
                )}
              </p>
              <p className="voteFinding">
                {tied ? (
                  t(
                    'Both options have the same number of votes. I’d ask shoppers what made verification feel easier.',
                    'تساوى الخياران. سأسأل المتسوّقين متى شعروا أن تأكيد الهاتف كان أسهل ولماذا.',
                  )
                ) : (
                  <>
                    {gap === 1
                      ? t('One vote ahead of', 'الفارق صوت واحد عن')
                      : t(gap + ' votes ahead of', 'الفارق ' + gap + ' أصوات عن')}{' '}
                    <bdi>{ranked[1].id}</bdi>.{' '}
                    {t(
                      'I’d test both flows with real orders before deciding.',
                      'سأختبر المسارين مع طلبات فعلية قبل اتخاذ القرار.',
                    )}
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <div
                className="trialOptions"
                ref={options}
                role="group"
                aria-label={t('Checkout timing', 'توقيت تأكيد الهاتف')}
              >
                {variants.map((id) => (
                  <button
                    data-quick=""
                    key={id}
                    data-tried={tried.includes(id)}
                    aria-pressed={option === id}
                    aria-label={
                      id +
                      ' · ' +
                      labels[id] +
                      (tried.includes(id) ? t(' · Tried', ' · جرّبته') : '')
                    }
                    onClick={() => {
                      if (option !== id) update({ option: id, step: progress[id] ?? 0 })
                    }}
                  >
                    <bdi dir="ltr">
                      <span>{id}</span>
                    </bdi>
                    <span>{labels[id]}</span>
                  </button>
                ))}
              </div>
              <p className="trialHint" aria-live="polite">
                {tradeoffs[option]}
              </p>
            </>
          )}
        </div>
        <div className="trialPreview">
          {results ? (
            <div className="trialResults">
              <span>
                {t('Sample votes', 'أصوات تجريبية')} · {total}
              </span>
              <h3>
                {tied ? t('Tied', 'تعادل') : t('Leading', 'المتصدّر')} ·{' '}
                <bdi dir="ltr">{leaders.join(' + ')}</bdi>
              </h3>
              {variants.map((id, i) => (
                <div key={id} className="trialRow" data-voted={vote === id}>
                  <div>
                    <bdi>{id}</bdi>
                    <span>{choices[id]}</span>
                    <strong>{counts[i]}</strong>
                  </div>
                  <div className="trialRail">
                    <i style={{ width: (counts[i] / total) * 100 + '%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Checkout option={option} step={step} update={advance} canVote={canVote} />
          )}
        </div>
        {results ? (
          <button data-quick="" className="voteTrial" onClick={() => switchView(false)}>
            {vote
              ? t('Review my choice', 'مراجعة اختياري')
              : t('Try the designs', 'تجربة التصاميم')}
          </button>
        ) : canVote ? (
          <div className="trialBallot" role="group" aria-labelledby="vote-question">
            <strong id="vote-question" aria-live="polite">
              {t('Which felt easier?', 'أيّ مسار كان أسهل؟')}
            </strong>
            <div>
              {eligible.map((id) => (
                <button
                  type="button"
                  data-quick=""
                  key={id}
                  data-choice={id}
                  data-voted={vote === id}
                  onClick={() => switchView(true, { vote: id })}
                >
                  <span>
                    {vote === id ? t('Your vote', 'صوتك') : t('Vote for', 'أصوّت لـ')}{' '}
                    <bdi>{id}</bdi>
                  </span>
                  <small>{labels[id]}</small>
                </button>
              ))}
            </div>
          </div>
        ) : tried.includes(option) ? (
          <button data-quick="" className="voteTrial compareTrial" onClick={compare}>
            {t('Choose another flow', 'اختر مسارًا آخر')} <Icon name="down" sz={17} />
          </button>
        ) : (
          <p className="trialGuide" role="status">
            {tried.length
              ? t(
                  'Continue to the phone prompt to vote.',
                  'تابع حتى يُطلب رقم الهاتف لتتمكّن من التصويت.',
                )
              : t(
                  'Reach the phone prompt in two flows to vote.',
                  'جرّب مسارين حتى يُطلب رقم الهاتف في كلّ منهما، ثم صوّت.',
                )}
          </p>
        )}
      </div>
      <p className="trialPrivacy">
        {t(
          'Sample data · Your vote stays on this device.',
          'بيانات تجريبية · يبقى صوتك على جهازك.',
        )}
      </p>
    </section>
  )
}

export function TestingCase({ Viewer, children }) {
  const { t, label } = useSite()
  return (
    <article className="casePage project-testing">
      <header className="caseIntro narrow">
        <ReturnLink to="work">
          <Icon name="down" sz={18} />
          {t('Work', 'الأعمال')}
        </ReturnLink>
        <div className="trialHeading">
          <div className="caseIdentity">
            <Img className="caseMark" file={projectMark('work/testing')} loading="eager" />
            <h1>{t('Experimentation dashboard', 'لوحة التجارب')}</h1>
            <span className="studyKind">
              {t(
                'A/B Testing · Design preference · Demo data',
                'اختبار A/B · تفضيل التصميم · بيانات تجريبية',
              )}
            </span>
          </div>
          <div>
            <Go className="trialParent" to="work/hareer">
              {label('work/hareer')} <Icon name="arrow" sz={16} />
            </Go>
            <p>
              {t(
                'I designed the vote and dashboard. I’ll code the front end.',
                'صمّمت التصويت ولوحة الفريق وسأتولّى برمجة الواجهة.',
              )}
            </p>
          </div>
        </div>
      </header>
      <PreferenceDemo />
      <section className="projectScope narrow">
        {contributions.testing.map(([title, body]) => (
          <div key={title[0]}>
            <h2>{t(...title)}</h2>
            <p>{t(...body)}</p>
          </div>
        ))}
      </section>
      <Experiment Viewer={Viewer} standalone />
      {children}
    </article>
  )
}
