import { useState } from 'react'
import { Img, useSite } from './ui'

// Deliberately schematic: these are placement alternatives, not historical app screenshots.
export function CartPlacement({ children }) {
  const { t } = useSite()
  const [bottom, setBottom] = useState(true)
  const [flight, setFlight] = useState(0)
  const labels = [t('By notifications', 'بجانب الإشعارات'), t('At the bottom', 'أسفل الشاشة')]
  return (
    <section
      id="decision-3"
      tabIndex={-1}
      className="placement narrow"
      aria-labelledby="placement-title"
    >
      <div className="placementStory">
        <span className="eyebrow">
          {t('03 / Cart placement & motion', '03 / موضع السلّة والحركة')}
        </span>
        <h2 id="placement-title">{t('Where did my item go?', 'أين ذهب المنتج؟')}</h2>
        <p>
          {t(
            'Management wanted the cart next to notifications. I brought evidence to our review and argued for keeping it at the bottom. We agreed to keep it there.',
            'اقترحت الإدارة وضع السلّة بجانب الإشعارات. عرضتُ الأدلة التي دعمت إبقاءها أسفل الشاشة، واتفقنا على بقائها هناك.',
          )}
        </p>
        <p>
          {t(
            'After a tap, the product flies into the box Hareer’s rabbit holds. That motion shows shoppers where to find their cart and continue to checkout.',
            'بقي سؤال بعد الإضافة. كيف تعرف المتسوّقة أين تكمل الشراء؟ حرّكت المنتج من مكانه إلى الصندوق الذي يحمله أرنب حرير، لتتابع بعينها طريقه إلى السلّة.',
          )}
        </p>
        {children}
      </div>
      <div
        className="placementDemo"
        role="group"
        aria-label={t('Cart placement sketch', 'رسم توضيحي لموضع السلّة')}
      >
        <div className="placementCaption">
          {t('Compare the two layouts · Sketch', 'قارن الموضعين · رسم توضيحي')}
        </div>
        <div
          className="placementOptions"
          role="group"
          aria-label={t('Compare cart positions', 'قارن موضعي السلّة')}
        >
          {labels.map((label, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={bottom === Boolean(i)}
              onClick={() => {
                setBottom(Boolean(i))
                setFlight(0)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="placementPhone" data-bottom={bottom} aria-hidden="true">
          <div className="placementHeader">
            <Img file="marks/hareer.webp" />
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 10a7 7 0 0114 0c0 5 2 6 2 7H3c0-1 2-2 2-7M9 20q3 3 6 0" />
            </svg>
          </div>
          <div className="placementItem">
            <Img file="responsive/blush-160.webp" />
            <i />
            <i />
          </div>
          <div className="placementTarget">
            {bottom ? (
              <Img file="parcel-idle.png" />
            ) : (
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4" />
              </svg>
            )}
          </div>
          {bottom && flight > 0 && (
            <div key={flight} className="placementFlight">
              <Img file="responsive/blush-160.webp" />
            </div>
          )}
        </div>
        <div className="placementLegend" aria-live="polite">
          {bottom ? t('Chosen layout', 'الموضع المعتمد') : t('Proposed layout', 'الموضع المقترح')}
          {bottom && (
            <button type="button" onClick={() => setFlight((n) => n + 1)}>
              {t('Try adding', 'جرّب الإضافة')} <span aria-hidden="true">↻</span>
            </button>
          )}
        </div>
        <p className="placementCompare" aria-live="polite">
          {bottom
            ? t(
                'The cart is closer to the thumb but takes up space below. The animation makes the box’s purpose clear.',
                'تقترب السلّة من الإبهام لكنّها تشغل مساحة أسفل الشاشة. توضّح الحركة وظيفة الصندوق عند الإضافة.',
              )
            : t(
                'Beside notifications, the cart shares the header with alerts. After adding an item, a shopper has to look back up to find it.',
                'بجانب الإشعارات، تشترك السلّة مع التنبيهات في أعلى الشاشة. بعد إضافة المنتج على المتسوّقة أن تعود بنظرها إلى الأعلى.',
              )}
        </p>
      </div>
    </section>
  )
}
