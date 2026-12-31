// Project-specific destinations. Leave unavailable platforms out of the interface.
const launch = (web, app, android) => ({
  ...(web ? {web} : {}),
  ios: 'https://apps.apple.com/iq/app/' + app,
  android: 'https://play.google.com/store/apps/details?id=' + android,
})
export const published = {
  hareer: launch(
    'https://www.hareer.app/',
    'hareer-%D8%AD%D8%B1%D9%8A%D8%B1/id6757403280',
    'iq.hareer.app',
  ),
  baity: launch(
    'https://ibaity.com/?searchCountry=IQ&currency=IQD',
    'baity-real-estate-marketing/id1603581621',
    'com.baity.android',
  ),
  trend: launch('https://trendmiq.com/', 'trend-store/id6758253583', 'com.trend.iq'),
  alnomoor: {
    ...launch('https://alnomoor.com/', 'alnomoor/id6754199280', 'com.alnomoor.store'),
    dribbble: 'https://dribbble.com/shots/26193826-Alnomoor-Modern-Ecommerce-UI',
  },
  pharmasale: launch(
    null,
    'pharmasale/id6770045937',
    'com.pharmasale.pharmasale_app',
  ),
  khan: {
    web: 'https://khanmandi.com/',
    dribbble: 'https://dribbble.com/shots/25723095-Case-study-Khan-Mandi',
  },
  darak: { dribbble: 'https://dribbble.com/shots/26058766-' },
}
