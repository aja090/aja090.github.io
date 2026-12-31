import Guide from './Guide'
import { whenNear } from './loading'
import { useRef, useState, useEffect } from 'react'
import { Mark, useSite, Icon } from './ui'
import { gsap } from 'gsap'

export default function MarkScene() {
  const el = useRef(null),
    { t } = useSite(),
    [ready, setReady] = useState(false)
  const target = useRef({ x: -0.12, y: 0.27 }),
    origin = useRef(null),
    [turn, setTurn] = useState(0)
  useEffect(() => {
    let cancelled = false,
      dispose = () => {}
    async function mount() {
      const THREE = await import('three')
      if (cancelled || !el.current) return
      const frame = el.current
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.18
      const scene = new THREE.Scene(),
        camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60)
      const group = new THREE.Group()
      scene.add(group)
      const path = new THREE.Shape()
      path.moveTo(5, 78)
      path.quadraticCurveTo(0.4, 78, 2.7, 73.6)
      path.lineTo(39, 9)
      path.quadraticCurveTo(43, 2, 51, 2)
      path.lineTo(66, 2)
      path.quadraticCurveTo(71, 2, 72.6, 7)
      path.lineTo(98, 74)
      path.quadraticCurveTo(99.6, 78, 95, 78)
      for (const [x, y] of [
        [65.5, 78],
        [58, 54.5],
        [74, 58],
        [45.8, 23],
        [32, 66],
        [46, 58],
        [51.8, 78],
        [5, 78],
      ])
        path.lineTo(x, y)
      const body = new THREE.ExtrudeGeometry(path, {
        depth: 12,
        bevelEnabled: true,
        bevelSegments: 6,
        bevelThickness: 1.15,
        bevelSize: 1.1,
        curveSegments: 18,
      })
      body.center()
      body.scale(0.029, -0.029, -0.029)
      const material = new THREE.MeshPhysicalMaterial({
        color: 0x56d7b0,
        roughness: 0.27,
        metalness: 0.38,
        clearcoat: 1,
      })
      const edge = new THREE.MeshPhysicalMaterial({
        color: 0x087965,
        roughness: 0.21,
        metalness: 0.45,
        clearcoat: 0.9,
      })
      group.add(new THREE.Mesh(body, [material, edge]))
      scene.add(new THREE.HemisphereLight(0xfffdfa, 0x598795, 1.75))
      for (const [c, p, x, y, z] of [
        [0xffffff, 3, -5, 7, 3],
        [0xb9fff4, 4, 4, 3, -2],
        [0xffd5bd, 2, 4, -2, 2],
      ]) {
        const l = new THREE.DirectionalLight(c, p)
        l.position.set(x, y, z)
        scene.add(l)
      }
      let visible = true,
        raf = 0
      function render() {
        if (cancelled || !visible) return
        const a = target.current,
          g = group.rotation
        g.y += (a.y - g.y) * 0.14
        g.x += (a.x - g.x) * 0.14
        renderer.render(scene, camera)
        if (Math.abs(a.y - g.y) + Math.abs(a.x - g.x) > 0.0002) raf = requestAnimationFrame(render)
        else raf = 0
      }
      function wake() {
        if (!raf && visible) raf = requestAnimationFrame(render)
      }
      frame.wake = wake
      frame.freeze = () => {
        target.current = { x: group.rotation.x, y: group.rotation.y }
      }
      const resize = () => {
        const w = frame.clientWidth,
          h = frame.clientHeight
        if (!w || !h) return
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.position.z = Math.max(6.4, 7.2 / camera.aspect)
        camera.updateProjectionMatrix()
        wake()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(frame)
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) wake()
        else {
          cancelAnimationFrame(raf)
          raf = 0
        }
      })
      io.observe(frame)
      frame.appendChild(renderer.domElement)
      resize()
      setReady(true)
      dispose = () => {
        ro.disconnect()
        io.disconnect()
        cancelAnimationFrame(raf)
        delete frame.wake
        body.dispose()
        material.dispose()
        edge.dispose()
        renderer.domElement.remove()
        renderer.dispose()
      }
    }
    const stop = whenNear(el.current, () => mount().catch(() => {
      if (!cancelled) setReady(false)
    }))
    return () => {
      stop()
      cancelled = true
      dispose()
    }
  }, [])
  function rotate(x, y) {
    target.current = { x, y }
    setTurn(y)
    el.current?.wake?.()
  }
  function spin() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rotate(0, 0)
      return
    }
    const a = target.current
    rotate(-0.15, a.y + Math.PI * 2)
  }
  return (
    <div className="threeBox">
      <Guide
        steps={[['.model', spin, 2200, 0.53, 0.51]]}
        onStop={() => {
          if (el.current?.freeze) el.current.freeze()
        }}
      />
      <button
        className="model"
        data-direct="true"
        aria-label={t(
          'Drag to turn the logo. Use the left and right keys to rotate.',
          'اسحب لتدوير الشعار، أو استخدم سهمي اليمين واليسار.',
        )}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          origin.current = {
            x: e.clientX,
            y: e.clientY,
            ax: target.current.x,
            ay: target.current.y,
            moved: false,
          }
        }}
        onPointerMove={(e) => {
          const s = origin.current
          if (!s) return
          const dx = e.clientX - s.x,
            dy = e.clientY - s.y
          if (Math.abs(dx) + Math.abs(dy) > 4) s.moved = true
          if (s.moved) rotate(gsap.utils.clamp(-1, 1, s.ax + dy * 0.009), s.ay + dx * 0.017)
        }}
        onPointerUp={() => {
          if (!origin.current?.moved) spin()
          origin.current = null
        }}
        onPointerCancel={() => (origin.current = null)}
        onClick={(e) => {
          if (!e.detail) spin()
        }}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            rotate(target.current.x, target.current.y + (e.key === 'ArrowRight' ? 0.3 : -0.3))
          }
        }}
      >
        <span ref={el} className="canvasMount" />
        {!ready && (
          <span
            className="mockMark"
            style={{ transform: 'perspective(800px) rotateY(' + turn + 'rad)' }}
          >
            <Mark />
          </span>
        )}
      </button>
      <button className="restore" onClick={() => rotate(-0.12, 0.27)}>
        <Icon name="back" sz={18} />
        {t('Reset view', 'إعادة الضبط')}
      </button>
    </div>
  )
}
