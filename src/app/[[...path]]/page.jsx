import Portfolio from './Client'
import { siteConfig, pageLinks, profileData } from '../../seo.mjs'
import { getPage, allPaths, projects } from '../../content/routes.mjs'
import { contributions } from '../../content/contributions.mjs'
export const dynamicParams = false
export function generateStaticParams() {
  return allPaths.map((path) => ({ path: path ? path.split('/') : [] }))
}

const descriptions = {
  '': [
    'Explore Aseel Alsalmasi’s product design and UI/UX portfolio. Discover bilingual apps, websites, dashboards, design systems and interactive prototypes.',
    'استكشف بورتفوليو أصيل السلماسي، Product Designer متخصّص بتصميم المنتجات وتجربة المستخدم UI/UX في بغداد. تصفّح تطبيقات ومواقع ولوحات تحكّم وأنظمة تصميم ونماذج تفاعلية.',
  ],
  work: [
    'Browse Aseel Alsalmasi’s UI/UX design projects for mobile apps, websites and dashboards. Explore Hareer, Baity and an interactive A/B testing demo.',
    'تصفّح أعمال أصيل السلماسي في تصميم واجهات المستخدم وتجربة الاستخدام للتطبيقات والمواقع ولوحات التحكم، من حرير وبيتي إلى تجربة اختبارات A/B التفاعلية.',
  ],
  'work/hareer': [
    'How I grouped a multi-store cart around a single delivery fee and helped clients choose a salon specialist at Hareer.',
    'كيف صمّمتُ سلّة تجمع متاجر متعدّدة بأجور توصيل واحدة ومسارًا لاختيار المختصّة في صالونات حرير.',
  ],
  'work/testing': [
    'Try four Hareer checkout flows in Aseel’s A/B testing demo. Compare when each asks for a phone number, then vote and explore sample results.',
    'جرّب أربعة مسارات للدفع في حرير وقارن توقيت طلب رقم الهاتف، ثم صوّت وشاهد النتائج التجريبية في لوحة الفريق.',
  ],
  'work/baity': [
    'A closer look at how families compare farm stays and how owners publish properties in five steps at Baity.',
    'كيف تقارن العائلات بين المزارع في بيتي، وكيف ينشر المالك عقاره في خمس خطوات.',
  ],
  about: [
    'Meet Aseel Alsalmasi, a product and UI/UX designer based in Baghdad, Iraq. Explore his experience, download his CV or get in touch about a role or freelance project.',
    'تعرّف على أصيل السلماسي، Product Designer في بغداد، العراق. استعرض خبراته وحمّل سيرته الذاتية بالإنجليزية أو تواصل معه للعمل على مشروع.',
  ],
  process: [
    'Try a search flow that restores products without clearing a shopper’s search term.',
    'جرّب استعادة النتائج بعد مسح التصفية مع الاحتفاظ بكلمة البحث.',
  ],
  motion: [
    'Try the Hareer cart, character and favourites interactions and inspect their timing frame by frame.',
    'جرّب حركة السلّة والشخصية والمفضّلة وتصفّح تفاصيل التوقيت لقطة بلقطة.',
  ],
  system: [
    'Explore how I translate shared values into components and handoff rules at Hareer.',
    'استكشف كيف أحوّل قيم التصميم في حرير إلى مكوّنات وقواعد لتسليمها إلى المطوّرين.',
  ],
  'system/tokens': [
    'Compare colour, spacing and radius tokens across sizes and themes.',
    'قارن قيم اللون والمسافات واستدارة الزوايا باختلاف الأحجام والمظهر.',
  ],
  'system/components': [
    'Try the states of a bilingual add-to-cart button.',
    'جرّب حالات زر الإضافة إلى السلّة باللغتين.',
  ],
  'system/handoff': [
    'Test a rating component that remembers your selection across reading directions.',
    'جرّب مكوّن التقييم الذي يحتفظ باختيارك عند تغيير اتجاه القراءة.',
  ],
}

function describe(page, ar) {
  const id = page.split('/')[1]
  const index = Number(ar)
  return (
    descriptions[page]?.[index] ||
    [projects[id]?.[index], contributions[id]?.[0]?.[1]?.[index]].filter(Boolean).join(' · ')
  )
}

export async function generateMetadata({ params }) {
  const { title, ar, page } = getPage((await params).path)
  const id = page.split('/')[1]
  const lang = ar ? 'ar' : 'en'
  const description = describe(page, ar)
  const author = ar ? 'أصيل السلماسي' : 'Aseel Alsalmasi'
  const { base, publish, configured } = siteConfig()
  const alternates = pageLinks(page, ar, base)
  const image = new URL(
    '/media/share/' + (['hareer', 'baity'].includes(id) ? id : 'portfolio') + '-' + lang + '.jpg',
    base,
  ).href
  return {
    title,
    description,
    metadataBase: base,
    authors: [{ name: author }],
    creator: author,
    icons: { icon: '/media/aseel.svg' },
    robots: { index: publish, follow: publish },
    ...(configured && { alternates }),
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: author,
      url: alternates.canonical,
      locale: ar ? 'ar_IQ' : 'en_GB',
      alternateLocale: ar ? 'en_GB' : 'ar_IQ',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
export default async function Page({ params }) {
  const info = getPage((await params).path)
  const schema = profileData(info, siteConfig())
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}
      <Portfolio
        key={info.title}
        {...info}
        descriptions={[describe(info.page, false), describe(info.page, true)]}
      />
    </>
  )
}
