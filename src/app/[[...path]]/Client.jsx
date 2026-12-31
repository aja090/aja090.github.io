'use client'
import { useCallback, useRef } from 'react'
import { useRouter, useServerInsertedHTML } from 'next/navigation'
import Portfolio from '../../Portfolio'
import { intentScript } from '../../intent.mjs'
import dynamic from 'next/dynamic'

// Keep the shared shell small. Next still renders the selected screen to HTML.
const screens = {
  work: dynamic(() => import('../../WorkIndex')),
  study: dynamic(() => import('../../Work').then((module) => module.Study)),
  motion: dynamic(() => import('../../Motion')),
  system: dynamic(() => import('../../System')),
}

export default function Client(props) {
  // Capture a tap before hydration only on the initial HTML document.
  // The catch-all layout remounts on soft navigation, when React is already ready.
  const inserted = useRef(false)
  useServerInsertedHTML(() => {
    if (inserted.current) return null
    inserted.current = true
    return <script id="portfolio-intent" dangerouslySetInnerHTML={{ __html: intentScript }} />
  })
  const router = useRouter()
  const prefetch = useCallback(
    (url) => {
      router.prefetch(url)
      // The catch-all route shares its shell, but each feature has a separate bundle.
      const [section, project] = url.replace(/^\/(ar\/)?/, '').split('/')
      const features = {
        work: () => (project ? import('../../Work') : import('../../WorkIndex')),
        motion: () => import('../../Motion'),
        system: () => import('../../System'),
      }
      // A failed speculative download must not block normal link navigation.
      features[section]?.().catch(() => {})
    },
    [router],
  )
  return (
    <Portfolio
      {...props}
      screens={screens}
      prefetch={prefetch}
      navigate={(url) => router.push(url, { scroll: false })}
    />
  )
}
