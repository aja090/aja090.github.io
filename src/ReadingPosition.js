// A screen coordinate alone points at a different paragraph once columns stack.
// Keep the nearest visible heading or interactive unit, including in the RTL layout.
const landmarks = [
  'main h1',
  'main h2',
  'main h3',
  'main section',
  'main article > header',
  'main [data-project]',
  'main details[open]',
  'main [role="tabpanel"]',
  'main .trialOptions',
  'main .trialPhone',
  'main .trialBallot',
  'main .trialResults',
  'main .detailControl',
  'main .studyCover',
  'footer',
].join(',')

function limit() {
  return Math.max(0, document.documentElement.scrollHeight - innerHeight)
}

export function readPosition(root) {
  if (scrollY <= 2) return { edge: 'start' }
  if (scrollY >= limit() - 2) return { edge: 'end' }
  const guide = Math.min(128, innerHeight * 0.17)
  let best = null
  let score = Infinity
  for (const node of root.querySelectorAll(landmarks)) {
    const { top, bottom, height, width } = node.getBoundingClientRect()
    if (!width || !height || bottom < guide || top > innerHeight * 0.68) continue
    // Prefer what the visitor is already reading over the following chapter.
    const distance = Math.abs(top - guide) + (top > guide + 60 ? 175 : 0)
    if (distance >= score) continue
    best = { node, top, height }
    score = distance
  }
  return best
}

export function targetY(point) {
  if (!point) return scrollY
  if (point.edge === 'start') return 0
  const max = limit()
  if (point.edge === 'end') return max
  if (!point.node.isConnected) return Math.min(scrollY, max)
  const { top, height } = point.node.getBoundingClientRect()
  if (!height) return Math.min(scrollY, max)
  // Preserve the fraction read inside a long section. Preserve a visible title's
  // actual offset, including its clearance below the sticky header.
  const offset =
    point.top < -80 ? (point.top * height) / point.height : Math.min(point.top, innerHeight * 0.62)
  return Math.max(0, Math.min(max, scrollY + top - offset))
}

// Layout reads happen at rest, never on every frame of the scroll animation.
// The drawer can outlive a rotation and several intermediate window widths.
export function trackReading(root, move) {
  let width = innerWidth
  let point = null
  let pinned = false
  let pending = 0
  let settle = 0
  const leaving = () => !root.isConnected || root.hasAttribute('data-leaving')
  function remember() {
    clearTimeout(settle)
    if (!pinned && !leaving() && width === innerWidth) point = readPosition(root)
  }
  function rest() {
    if (pinned || pending || leaving()) return
    clearTimeout(settle)
    settle = setTimeout(remember, 120)
  }
  function align() {
    pending = 0
    // A jump link or a fresh scroll can beat the first frame after a resize.
    // Do not send the reader back to an old, already abandoned page top.
    const leftStart = !pinned && point?.edge === 'start' && scrollY > 2
    if (point && !leaving() && !leftStart) move(targetY(point))
    rest()
  }
  function resize() {
    // Mobile browser chrome and the keyboard can change height on every scroll.
    if (innerWidth === width || leaving()) return
    width = innerWidth
    clearTimeout(settle)
    if (!pending) pending = requestAnimationFrame(align)
  }
  function pin() {
    clearTimeout(settle)
    if (!pending || !point) point = readPosition(root)
    pinned = true
  }
  function release() {
    cancelAnimationFrame(pending)
    pending = 0
    pinned = false
    if (!leaving()) align()
  }
  function reset() {
    cancelAnimationFrame(pending)
    pending = 0
    point = null
    rest()
  }
  function abandon() {
    if (!pinned && (point || pending)) reset()
  }
  const events = [
    [window, 'resize', resize],
    [window, 'scroll', rest],
    [window, 'wheel', abandon],
    [window, 'touchmove', abandon],
    [root, 'journey:pin', pin],
    [root, 'journey:release', release],
  ]
  for (const [el, type, fn] of events) el.addEventListener(type, fn, { passive: true })
  rest()
  function afterJump() {
    // A hash link can settle a frame after an early menu tap. Capture the
    // resulting chapter, not the position from before the jump.
    reset()
    if (pinned && !leaving()) point = readPosition(root)
  }
  function dispose() {
    clearTimeout(settle)
    cancelAnimationFrame(pending)
    for (const [el, type, fn] of events) el.removeEventListener(type, fn)
  }
  return { afterJump, dispose }
}
