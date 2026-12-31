import '../../styles/site.css'
import '../../styles/pages.css'
import '../../styles/motion.css'
import '../../styles/journey.css'
import '../../styles/reading.css'
import '../../styles/refine.css'
import '../../styles/theme.css'
import '../../styles/portfolio.css'
import { getPage } from '../../content/routes.mjs'
export default async function RootLayout({ children, params }) {
  const { ar } = getPage((await params).path)
  return (
    <html lang={ar ? 'ar' : 'en'} dir={ar ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff" href="/media/Regular.woff" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
