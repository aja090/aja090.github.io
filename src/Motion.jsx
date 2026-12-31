import { Cart, animateCart } from './Cart'
import Guide from './Guide'
import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { GuideControl } from './Guide'
import { Go, useSite, Icon, Head, Img } from './ui'
import { useVisitState } from './Visit'
import MarkScene from './MarkScene'

function Stage({ kind, rate }) {
  const { t, asset } = useSite(),
    ref = useRef(null),
    timeline = useRef(),
    range = useRef(),
    readout = useRef(),
    resume = useRef(false)
  const auto = useRef(false),
    player = useRef({ frame: 0, view: null })
  const [playing, set] = useState(false),
    [ended, finish] = useState(false)
  useLayoutEffect(() => {
    const node = ref.current
    const $ = (s) => node.querySelector(s),
      all = (s) => node.querySelectorAll(s)
    let observer, direction
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          set(false)
          finish(true)
        },
        onUpdate: () => {
          if (range.current) {
            range.current.value = String(Math.round(tl.progress() * 1000))
            readout.current.textContent = tl.time().toFixed(2) + 's'
            range.current.setAttribute('aria-valuetext', Math.round(tl.progress()*100)+'%')
          }
        },
      })
      timeline.current = tl
      if (kind === 0) {
        const measure = animateCart(tl, $, player)
        observer = new ResizeObserver(measure)
        observer.observe(node)
        direction = new MutationObserver(measure)
        direction.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
      } else if (kind === 1) {
        const sprite = { frame: 0 },
          rabbit = $('.sprite')
        tl.to(sprite, {
          frame: 59,
          duration: 2,
          ease: 'none',
          onUpdate: () => {
            const i = Math.round(sprite.frame)
            rabbit.style.backgroundPosition = ((i % 10) * 100) / 9 + '% ' + Math.floor(i / 10) * 20 + '%'
          },
        })
      } else {
        tl.to($('.heart'), { scale: 0.72, rotation: -9, duration: 0.21, ease: 'power3.in' })
          .to($('.heart'), {
            scale: 1.18,
            rotation: 9,
            duration: 0.26,
            color: '#c32354',
            ease: 'power3.out',
          })
          .to($('.heart'), { scale: 1, rotation: 0, duration: 0.86, ease: 'elastic.out(1,.5)' })
          .to($('.heart svg'), { fill: '#c32354', duration: 0.13 }, 0.2)
        all('.fleck').forEach((dot, i) => {
          const a = (2 * Math.PI * i) / 12,
            d = i % 2 ? 88 : 117
          tl.fromTo(
            dot,
            { x: 0, y: 0, opacity: 0, scale: 0 },
            {
              opacity: 1,
              x: Math.cos(a) * d,
              y: Math.sin(a) * d,
              scale: 1,
              duration: 0.45,
              ease: 'power3.out',
            },
            0.22,
          ).to(dot, { opacity: 0, scale: 0.1, duration: 0.5 }, 0.59)
        })
        tl.fromTo($('.delivered'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.48 }, 0.48)
      }
      tl.timeScale(rate)
    }, node)
    return () => {
      observer?.disconnect()
      direction?.disconnect()
      timeline.current = null
      ctx.revert()
    }
  }, [kind])
  useEffect(() => {
    timeline.current?.timeScale(rate)
  }, [rate])
  function toggle() {
    const tl = timeline.current
    if (!tl) return
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && auto.current) {
      auto.current = false
      finish(false)
      tl.restart()
      set(true)
      return
    }
    if (playing) {
      tl.pause()
      set(false)
      return
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const end = tl.progress() < 1
      tl.pause().progress(end ? 1 : 0)
      finish(end)
      return
    }
    if (tl.progress() > 0.998) tl.restart()
    else tl.play()
    finish(false)
    set(true)
  }
  function seek(e) {
    auto.current = false
    if (!timeline.current) return
    const fraction = e.target.value / 1000
    timeline.current.pause().progress(fraction)
    set(false)
    finish(fraction === 1)
  }
  function end() {
    if (resume.current && timeline.current && timeline.current.progress() < 1) {
      timeline.current.play()
      set(true)
    }
    resume.current = false
  }
  const action = playing
    ? t('Pause', 'إيقاف مؤقت')
    : ended
      ? t('Replay', 'إعادة التشغيل')
      : [
          t('Add to cart', 'إضافة إلى السلّة'),
          t('Animate Ivory', 'تحريك آيفوري'),
          t('Save item', 'حفظ المنتج'),
        ][kind]
  return (
    <div className="stageCard" ref={ref}>
      <Guide
        repeat={0}
        threshold={0.55}
        steps={[
          [
            kind === 0 ? '.cartTap' : kind === 1 ? '.sprite' : '.heart',
            () => {
              const tl = timeline.current
              if (!tl) return
              auto.current = true
              set(true)
              finish(false)
              tl.restart()
            },
            (kind === 0 ? 3100 : kind === 1 ? 2500 : 1800) / rate,
            0.55,
            0.57,
          ],
        ]}
        onStop={() => {
          if (auto.current) {
            timeline.current?.pause()
            set(false)
          }
        }}
        onReset={() => {
          auto.current = false
          timeline.current?.pause(0, false)
          set(false)
          finish(false)
        }}
      />
      <button className={'playStage s' + kind} aria-label={action} onClick={toggle} data-direct="true">
        {kind === 0 ? (
          <Cart player={player} />
        ) : kind === 1 ? (
          <span
            className="sprite"
            style={{ backgroundImage: 'url("' + asset('ivory-hop.webp') + '")' }}
          />
        ) : (
          <>
            <span className="heart">
              <Icon name="heart" sz={84} />
            </span>
            {Array.from({ length: 12 }, (_, i) => (
              <i className="fleck" key={i} />
            ))}
            <span className="delivered">{t('Saved to favourites', 'تم الحفظ في المفضلة')}</span>
          </>
        )}
        {kind !== 0 && <span className="act">{action}</span>}
      </button>
      <div className="transport" dir="ltr">
        <button aria-label={action} onClick={toggle}>
          <Icon name={playing ? 'pause' : ended ? 'back' : 'play'} />
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          defaultValue="0"
          ref={range}
          aria-label={t('Animation progress', 'تقدّم الحركة')}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            resume.current = timeline.current?.isActive() && !auto.current
            timeline.current?.pause()
            set(false)
          }}
          onInput={seek}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
        />
        <output ref={readout}>0.00s</output>
      </div>
    </div>
  )
}

export default function Motion() {
  const { t } = useSite(),
    [kind, select] = useVisitState('motionStudy', 0),
    [rate, setRate] = useState(1)
  useEffect(() => {
    if (window.location.hash === '#ivory') select(1)
  }, [])
  const studies = [
    [
      t('Cart', 'السلّة'),
      t('Into the cart', 'من المنتج إلى السلّة'),
      t(
        'In Hareer, the product lifts off its card. The rabbit opens the box just in time to catch it, and the cart count updates on landing.',
        'في حرير، يرتفع المنتج من بطاقته ويفتح الأرنب الصندوق ليلتقطه. يتغيّر عدد المنتجات في السلّة لحظة وصوله.',
      ),
      t(
        'Try it at 0.25×. The box catches the perfume at 0.70s.',
        'جرّب ربع السرعة. يصل العطر إلى الصندوق عند 0.70 ثانية.',
      ),
    ],
    [
      t('Character', 'الشخصية'),
      t('A small hop', 'قفزة صغيرة'),
      t(
        'I rendered 60 frames of Hareer’s rabbit in Blender. Here the slider selects a frame directly, so you can inspect the takeoff and landing.',
        'صدّرت 60 إطارًا لأرنب حرير من Blender. يختار المؤشّر إطارًا محدّدًا لتفحّص بداية القفزة ولحظة الهبوط.',
      ),
      t('Tap Ivory or drag the timeline.', 'اضغط على آيفوري أو اسحب شريط الحركة.'),
    ],
    [
      t('Favourites', 'المفضلة'),
      t('A press you can feel', 'ضغطة تشعر بها'),
      t(
        'I start with a slight compression, then release the heart and let it settle. The colour keeps the saved state visible after the movement stops.',
        'أبدأ بانضغاط بسيط ثم أحرّر القلب وأتركه يستقر. يبقى اللون ظاهرًا بعد انتهاء الحركة ليؤكّد الحفظ.',
      ),
      t('Tap the heart. Try it at quarter speed.', 'اضغط على القلب وجرّب ربع السرعة.'),
    ],
  ]
  const [, title, note, instruction] = studies[kind]
  return (
    <>
      <Head
        kicker={t('Motion design', 'تصميم الحركة')}
        heading={t('Motion you can try', 'جرّب الحركة بنفسك')}
      />
      <section className="wrap motionLab">
        <div className="rowHead">
          <div className="choices">
            {studies.map(([name], i) => (
              <button key={i} aria-pressed={kind === i} onClick={() => select(i)}>
                {name}
              </button>
            ))}
          </div>
          <GuideControl />
        </div>
        <div className="split">
          <Stage key={kind} kind={kind} rate={rate} />
          <div className="motionText" aria-live="polite">
            <div className="motionHint">
              <span className="pointerTip">{t('Hover to pause the preview. Click to try it.', 'مرّر المؤشّر لإيقاف العرض، واضغط للتجربة.')}</span>
              <span className="touchTip">{t('Tap to try it. Drag the timeline to inspect each frame.', 'المس العنصر للتجربة، واسحب شريط الوقت لمعاينة كل لقطة.')}</span>
            </div>
            <h2>{title}</h2>
            <p>{note}</p>
            <strong>{instruction}</strong>
            <div className="choices" dir="ltr">
              {[0.25, 0.5, 1].map((v) => (
                <button key={v} aria-pressed={rate === v} onClick={() => setRate(v)}>
                  {v}×
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="markLab">
        <div className="wrap split">
          <div>
            <div className="kicker">Three.js</div>
            <h2>{t('My mark in 3D', 'شعاري بالأبعاد الثلاثة')}</h2>
            <p>
              {t(
                'The A is my initial. The space inside it forms a selection cursor, a tool I use every day. Drag to rotate the mark and see how the light moves across its edges.',
                'حرف A هو بداية اسمي، والفراغ داخله يرسم مؤشّر التحديد الذي أستخدمه يوميًا. اسحب لتدوير الشعار ومشاهدة الضوء على حوافه.',
              )}
            </p>
          </div>
          <MarkScene />
        </div>
      </section>
      <section className="wrap breakdown">
        <h2>{t('How I time an interaction', 'كيف أضبط توقيت الحركة')}</h2>
        <div>
          {[
            [
              t('3D and Lottie','المجسّمات وحركة Lottie'),
              t('I explore shape and materials with Blender and AI tools. I refine the lighting and key poses in Blender, then check the timing in the interface. For Lottie, I define the trigger, playback and final state for the developer.',
              'أستكشف الشكل والخامات بمساعدة Blender وأدوات الذكاء الاصطناعي. أضبط الإضاءة والوضعيات في Blender وأراجع التوقيت داخل الواجهة. وفي حركات Lottie أوثّق للمطوّر متى تبدأ الحركة وكيف تعمل وأين تتوقّف.'),
            ],
            [
              t('Define the state', 'تحديد الحالة'),
              t(
                'In Figma I start with what the user sees before and after the tap. In the cart, the count must match the item that arrived.',
                'أحدّد في Figma ما يراه المستخدم قبل الضغط وبعده. في السلّة، يجب أن يتوافق العدّاد مع وصول المنتج.',
              ),
            ],
            [
              t('Choreograph the response', 'تسلسل الاستجابة'),
              t(
                'I separate the press, travel and confirmation in a GSAP timeline. I can move one event without retiming the others.',
                'أفصل الضغطة والانتقال والتأكيد على خط زمني في GSAP، وأعدّل توقيت كل جزء على حدة.',
              ),
            ],
            [
              t('Review at different speeds', 'المراجعة بسرعات مختلفة'),
              t(
                'Slow playback reveals a jump or a late confirmation. I also check the final state with reduced motion enabled.',
                'تكشف السرعة البطيئة القفزات أو تأخّر التأكيد. وأراجع النتيجة مع تفعيل تقليل الحركة.',
              ),
            ],
          ].map(([h, p]) => (
            <article key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
