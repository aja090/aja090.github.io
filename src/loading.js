// Network Information is optional. Always keep the visible controls usable.
export function limitedConnection() {
  const network = typeof navigator !== 'undefined' && navigator.connection
  return !!network && (network.saveData || ['slow-2g', '2g', '3g'].includes(network.effectiveType))
}

// Start expensive media once, just before it scrolls into view.
export function whenNear(element, load) {
  if (typeof IntersectionObserver === 'undefined') {
    load()
    return () => {}
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      load()
    },
    { rootMargin: limitedConnection() ? '0px' : '280px 0px' },
  )
  observer.observe(element)
  return () => observer.disconnect()
}
