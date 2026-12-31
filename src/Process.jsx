import Guide from './Guide'
import { useState } from 'react'
import { Icon, Img, Head, Go, useSite } from './ui'

export const products = [
  ['Rose', 'الورد', 60000, true, 'results.png', 288, 358],
  ['Amber', 'العنبر', 38000, false, 'results.png', 101, 358],
  ['Honey', 'العسل', 42000, true, 'results.png', 284, 613],
  ['Musk', 'المسك', 72000, true, 'results.png', 102, 600],
  ['Jasmine', 'الياسمين', 64000, true, 'sale.png', 102, 357],
]
export function ProductPhoto({ file, x, y, size = 120 }) {
  return (
    <div className="bottle" role="presentation">
      <Img
        alt=""
        file={file}
        style={{
          width: 39000 / size + '%',
          maxWidth: 'none',
          left: 50 - x * 100 / size + '%',
          top: 50 - y * 100 / size + '%',
        }}
      />
    </div>
  )
}
function Filters() {
  const { t } = useSite()
  const [sale, onSale] = useState(false),
    [budget, under] = useState(false),
    [q, query] = useState(t('Perfume', 'عطر'))
  const term = q.trim().toLowerCase(),
    all = products.filter((p) => ('perfume ' + p[0].toLowerCase() + ' عطر ' + p[1]).includes(term))
  const items = all.filter(([, , price, offer]) => (!sale || offer) && (!budget || price < 25000))
  const a = sale || budget
  function reset() {
    onSale(false)
    under(false)
  }
  function restore() {
    reset()
    query(t('Perfume', 'عطر'))
  }
  return (
    <div className="lab split">
      <div className="lesson">
        <div className="kicker">{t('Interactive study · Hareer', 'تجربة تفاعلية · حرير')}</div>
        <h2>{t('Keep the search. Clear the filters.', 'احتفظ بالبحث، وامسح التصفية.')}</h2>
        <p>
          {t(
            'Try filtering for discounts, then set a limit of 25,000 IQD. You can bring the results back without typing your search again.',
            'فعّل الخصومات، ثم اختر سعرًا أقل من 25 ألف دينار. يمكنك استعادة النتائج دون إعادة كتابة ما تبحث عنه.',
          )}
        </p>
        <div className="current" aria-live="polite">
          <strong>
            {!all.length
              ? t('No matching name', 'لا يوجد اسم مطابق')
              : !items.length
                ? t('The filters hid every result', 'التصفية أخفت كل النتائج')
                : a
                  ? t('Filters applied', 'التصفية مفعّلة')
                  : t('Search results', 'نتائج البحث')}
          </strong>
          <p>
            {!all.length
              ? t(
                  'Try a different term. Changing the filters won’t help here.',
                  'جرّب كلمة أخرى. تغيير التصفية لن يفيد هنا.',
                )
              : !items.length
                ? t(
                    'The search itself still works. Only the two filter controls need to reset.',
                    'كلمة البحث صحيحة. يكفي إعادة خيارات التصفية إلى حالتها الأولى.',
                  )
                : t(
                    'Showing ' +
                      items.length +
                      ' of ' +
                      all.length +
                      '. The search stays editable at every step.',
                    'المعروض ' + items.length + ' من ' + all.length + '. يمكنك تعديل البحث في أي خطوة.',
                  )}
          </p>
        </div>
        <button className="textAction" onClick={restore}>
          {t('Reset example', 'إعادة التجربة')}
        </button>
      </div>
      <div className="shop">
        <Guide
          steps={[
            ['.choices button:first-child', () => onSale(true), 1750],
            ['.choices button:last-child', () => under(true), 2400],
            ['.empty button', reset, 2200],
          ]}
          onReset={reset}
        />
        <div className="searchField">
          <Icon name="search" />
          <input
            type="search"
            value={q}
            aria-label={t('Search perfumes', 'ابحث عن عطر')}
            onChange={(e) => query(e.target.value)}
            placeholder={t('Search perfumes', 'ابحث عن عطر')}
          />
        </div>
        <div className="choices">
          <button aria-pressed={sale} onClick={() => onSale(!sale)}>
            {t('On sale', 'خصومات')}
          </button>
          <button aria-pressed={budget} onClick={() => under(!budget)}>
            {t('Under 25,000 IQD', 'أقل من 25 ألف د.ع')}
          </button>
        </div>
        <div
          className="shelfScroll"
          role="region"
          tabIndex={0}
          aria-label={t('Filtered results', 'نتائج التصفية')}
        >
          {items.length ? (
            <div className="products">
              {items.map(([en, ar, price, offer, file, x, y]) => (
                <div key={en} className="sku">
                  <ProductPhoto {...{ file, x, y }} />
                  <span>{t(en + ' perfume', 'عطر ' + ar)}</span>
                  <strong>
                    {price.toLocaleString('en-US')} {t('IQD', 'د.ع')}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <Icon name="search" sz={42} />
              <h3>
                {!all.length
                  ? t('Try another name', 'جرّب اسمًا آخر')
                  : t('No matches with these filters', 'لا توجد منتجات تطابق التصفية')}
              </h3>
              <p>
                {!all.length
                  ? t('Search for rose or musk.', 'ابحث عن الورد أو المسك.')
                  : t(
                      'Your search still has ' + all.length + ' results.',
                      'ما زال للبحث ' + all.length + ' نتائج.',
                    )}
              </p>
              <button className="cta" onClick={all.length ? reset : restore}>
                {all.length
                  ? t('Clear filters', 'مسح التصفية')
                  : t('Show all perfumes', 'عرض كل العطور')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default function Process() {
  const { t } = useSite()
  return (
    <>
      <Head
        kicker={t('Design process', 'منهجي في التصميم')}
        heading={t('When search comes up empty', 'عندما تختفي نتائج البحث')}
      >
        {t(
          'An empty screen can mean two things. The words didn’t match a product, or a filter ruled out every match. Each needs a different way back.',
          'قد لا تتطابق كلمة البحث مع أي منتج، أو قد تستبعد التصفية كل المنتجات المطابقة. لكل حالة طريقة مختلفة للعودة.',
        )}
      </Head>
      <div className="wrap">
        <Filters />
      </div>
      <section className="wrap breakdown">
        <h2>{t('How I test a flow', 'كيف أختبر المسار')}</h2>
        <div>
          {[
            [
              t('Map the decision', 'تحديد القرار'),
              t(
                'I trace what someone entered, what they changed and which parts they expect to keep. Here the search and filters are separate decisions.',
                'أتتبّع ما كتبه المستخدم وما غيّره وما يتوقّع الاحتفاظ به. هنا أفصل بين كلمة البحث وخيارات التصفية.',
              ),
            ],
            [
              t('Question the edge cases', 'مراجعة الحالات الاستثنائية'),
              t(
                'I use ChatGPT to suggest cases I might miss, then check each one against product rules. What if a shopper removes the last filter, or edits the search while a filter is active?',
                'أستعين بـ ChatGPT لاقتراح حالات قد تفوتني، ثم أراجعها وفق قواعد المنتج. ماذا يحدث عند إزالة آخر فلتر، أو تعديل البحث أثناء التصفية؟',
              ),
            ],
            [
              t('Prototype the recovery', 'تجربة استعادة النتائج'),
              t(
                'I prototype the button, its pressed state and the results returning. The example above uses a small sample catalogue so the behaviour is easy to test.',
                'أجرّب الزر وحالة الضغط وعودة النتائج. النموذج أعلاه يستخدم مجموعة منتجات تجريبية صغيرة لتوضيح السلوك.',
              ),
            ],
          ].map(([h, p]) => (
            <article key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
          <Go className="cta" to="system/components">
            {t('Explore the components', 'استكشف المكوّنات')}
          </Go>
        </div>
      </section>
      <div className="wrap flowShots">
        {['results', 'sale', 'empty'].map((v) => (
          <Img key={v} file={v + '.png'} alt={t('Original Hareer screen', 'واجهة حرير الأصلية')} />
        ))}
      </div>
    </>
  )
}
