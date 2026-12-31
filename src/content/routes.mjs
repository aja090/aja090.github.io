export const cvFile = 'Aseel-Alsalmasi-EN.pdf'
export const pages = {
  '': ['Home', 'الرئيسية'],
  work: ['Work', 'الأعمال'],
  process: ['Process', 'منهجي'],
  system: ['Design system', 'نظام التصميم'],
  'system/tokens': ['Design tokens', 'قيم التصميم'],
  'system/components': ['Components', 'المكوّنات'],
  'system/handoff': ['Handoff', 'التسليم للمطوّرين'],
  motion: ['Motion', 'الحركة'],
  about: ['About', 'عنّي'],
}
export const projects = {
  hareer: ['Hareer', 'حرير'],
  baity: ['Baity', 'بيتي'],
  testing: ['Hareer Testing', 'اختبارات حرير'],
  trend: ['Trend', 'ترند'],
  alnomoor: ['Alnomoor', 'النمور'],
  pharmasale: ['PharmaSale', 'فارما سيل'],
  ka: ['Alkawkab Aldori', 'الكوكب الدري'],
  khan: ['Khan Mandi', 'خان مندي'],
  isnad: ['Isnad', 'إسناد'],
  darak: ['Darak', 'دارك'],
  joder: ['JODER', 'جودير'],
  fitness: ['Fitness', 'فيتنس'],
}
for (const [k, label] of Object.entries(projects)) pages['work/' + k] = label
export const allPaths = Object.keys(pages).flatMap((page) => [
  page,
  ['ar', page].filter(Boolean).join('/'),
])
// Search titles can describe a case without making the navigation labels longer.
const titles = {
  '': ['Product Designer & UI/UX Portfolio', 'Product Designer وبورتفوليو UI/UX'],
  work: ['Product Design & UI/UX Portfolio', 'بورتفوليو تصميم المنتجات وتجربة المستخدم'],
  about: ['Product Designer in Baghdad, Iraq', 'Product Designer في بغداد، العراق'],
  'work/hareer': ['Hareer · Shopping & Booking UX', 'حرير · تصميم تجربة التسوق والحجز'],
  'work/testing': ['Hareer · A/B Testing Dashboard', 'حرير · تصميم لوحة اختبارات A/B'],
  'work/baity': ['Baity · Real Estate App Design', 'بيتي · تصميم تطبيق عقاري'],
  process: ['My Product Design Process', 'منهجي في تصميم المنتجات'],
  motion: ['Motion Design for Mobile Apps', 'تصميم الحركة لتطبيقات الموبايل'],
  system: ['Hareer Design System', 'نظام تصميم حرير'],
}

export function getPage(parts = []) {
  const ar = parts[0] === 'ar'
  const page = parts.slice(ar ? 1 : 0).join('/')
  const name = ar ? 'أصيل السلماسي' : 'Aseel Alsalmasi'
  const subject = (titles[page] ?? pages[page])?.[Number(ar)] || ''
  const title = !page || page === 'about' ? name + ' | ' + subject : subject + ' | ' + name
  return { page, ar, title }
}
export const profile = {
  mail: 'aseelforux@gmail.com',
  phone: '9647724206921',
  formatted: '+964 772 420 6921',
  linkedin: 'https://www.linkedin.com/in/aseel-al-salmasi-413a03256/',
  github: 'https://github.com/aja090',
  behance: 'https://www.behance.net/aseelalsalmasi',
  dribbble: 'https://dribbble.com/aja0_',
}
