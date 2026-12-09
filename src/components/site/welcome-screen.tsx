'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/i18n/provider'
import { company } from '@/lib/site'

type Stage = 'build' | 'brand' | 'exit'

const BUILD_S = 2.4 // durasi menggambar menara
const BRAND_AT = 2.1 // logo mulai tampil
const EXIT_AT = 3.9 // layar mulai tersibak
const EXIT_S = 0.9
const BG = '#08251a'

// Pola sarang lebah (hexagon) bergaris tipis untuk latar; satu ubin = satu heksagon + garis penghubung.
const HEX_TILE = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="55.43" height="96" viewBox="0 0 55.43 96">' +
    '<path d="M27.71 0L55.43 16v32L27.71 64 0 48V16zM27.71 64v32" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/>' +
    '</svg>',
)

/**
 * Welcome screen Home bergaya gambar teknik: rangka menara telekomunikasi digambar dengan garis tipis
 * dari bawah ke atas, lampu penanda di puncak berkedip, logo tampil, lalu layar tersibak ke atas.
 * Sengaja tanpa glow, partikel, atau ornamen HUD. Three.js dimuat dinamis hanya di sini.
 */
export function WelcomeScreen({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useLang()
  const canvasHost = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('build')
  const [simple, setSimple] = useState(false)
  const exitStarted = useRef(false)
  // Callback disimpan di ref agar adegan 3D tidak dibuat ulang saat parent re-render.
  const onRevealRef = useRef(onReveal)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onRevealRef.current = onReveal
    onDoneRef.current = onDone
  })

  const startExit = useCallback(() => {
    if (exitStarted.current) return
    exitStarted.current = true
    setStage('exit')
    onRevealRef.current()
  }, [])

  // Kunci scroll selama intro.
  useEffect(() => {
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') startExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [startExit])

  useEffect(() => {
    let disposed = false
    let threeAborted = false
    let raf = 0
    const timers: ReturnType<typeof setTimeout>[] = []
    let cleanupScene: (() => void) | null = null

    const setProgress = (p: number) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`
    }

    const runSimple = () => {
      setSimple(true)
      setStage('brand')
      const t0 = performance.now()
      const tick = () => {
        const p = (performance.now() - t0) / 1200
        setProgress(p)
        if (p < 1 && !disposed) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      timers.push(setTimeout(startExit, 1600))
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const probe = document.createElement('canvas')
    const hasGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'))
    if (reduced || !hasGL) {
      runSimple()
      return () => {
        disposed = true
        cancelAnimationFrame(raf)
        timers.forEach(clearTimeout)
      }
    }

    // Bila Three.js lambat dimuat, jangan tahan pengunjung: pakai versi ringkas.
    const slow = setTimeout(() => {
      if (!cleanupScene && !disposed) {
        threeAborted = true
        runSimple()
      }
    }, 3000)
    timers.push(slow)

    import('three')
      .then((THREE) => {
        if (disposed || threeAborted || !canvasHost.current) return
        clearTimeout(slow)
        const host = canvasHost.current
        const mobile = window.innerWidth < 768

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.setSize(host.clientWidth, host.clientHeight)
        renderer.setClearColor(0x000000, 0)
        host.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(mobile ? 46 : 34, host.clientWidth / host.clientHeight, 0.1, 100)
        const disposables: { dispose: () => void }[] = []
        const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o)

        // ---------- Rangka menara ----------
        const H = 10
        const MAST = 1.4
        const TOTAL = H + MAST
        const LEVELS = 12
        const halfW = (y: number) => THREE.MathUtils.lerp(1.7, 0.42, Math.pow(y / H, 0.85))
        const pos: number[] = []
        const build: number[] = []
        type V = [number, number, number]
        const seg = (a: V, b: V) => {
          pos.push(...a, ...b)
          build.push(a[1] / TOTAL, b[1] / TOTAL)
        }
        const corners = (y: number): V[] => {
          const w = halfW(y)
          return [
            [w, y, w],
            [-w, y, w],
            [-w, y, -w],
            [w, y, -w],
          ]
        }
        for (let i = 0; i < LEVELS; i++) {
          const a = corners((H * i) / LEVELS)
          const b = corners((H * (i + 1)) / LEVELS)
          for (let k = 0; k < 4; k++) {
            const n = (k + 1) % 4
            seg(a[k], b[k])
            seg(a[k], a[n])
            seg(a[k], b[n])
            seg(a[n], b[k])
          }
        }
        const top = corners(H)
        const pw = 0.9
        const plat: V[] = [
          [pw, H, pw],
          [-pw, H, pw],
          [-pw, H, -pw],
          [pw, H, -pw],
        ]
        for (let k = 0; k < 4; k++) {
          seg(top[k], top[(k + 1) % 4])
          seg(plat[k], plat[(k + 1) % 4])
          seg(top[k], plat[k])
        }
        seg([0, H, 0], [0, TOTAL, 0])
        for (let s = 0; s < 3; s++) {
          const ang = (s / 3) * Math.PI * 2 + 0.4
          const cx = Math.cos(ang) * 0.72
          const cz = Math.sin(ang) * 0.72
          const tx = -Math.sin(ang) * 0.11
          const tz = Math.cos(ang) * 0.11
          const yb = H + 0.12
          const yt = H + 0.95
          seg([cx - tx, yb, cz - tz], [cx + tx, yb, cz + tz])
          seg([cx + tx, yb, cz + tz], [cx + tx, yt, cz + tz])
          seg([cx + tx, yt, cz + tz], [cx - tx, yt, cz - tz])
          seg([cx - tx, yt, cz - tz], [cx - tx, yb, cz - tz])
        }

        const towerGeo = track(new THREE.BufferGeometry())
        towerGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
        towerGeo.setAttribute('aBuild', new THREE.Float32BufferAttribute(build, 1))
        const towerMat = track(
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            uniforms: { uProgress: { value: 0 }, uColor: { value: new THREE.Color('#f3f1ea') } },
            vertexShader: /* glsl */ `
              attribute float aBuild;
              varying float vBuild;
              void main() {
                vBuild = aBuild;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }`,
            fragmentShader: /* glsl */ `
              uniform float uProgress;
              uniform vec3 uColor;
              varying float vBuild;
              void main() {
                if (vBuild > uProgress) discard;
                gl_FragColor = vec4(uColor, 0.8);
              }`,
          }),
        )
        scene.add(new THREE.LineSegments(towerGeo, towerMat))

        // ---------- Dasar: tapak fondasi dan garis sumbu, seperti denah ----------
        const base: number[] = []
        const fw = 2.3
        const sq: V[] = [
          [fw, 0, fw],
          [-fw, 0, fw],
          [-fw, 0, -fw],
          [fw, 0, -fw],
        ]
        for (let k = 0; k < 4; k++) base.push(...sq[k], ...sq[(k + 1) % 4])
        base.push(-6, 0, 0, 6, 0, 0, 0, 0, -6, 0, 0, 6)
        const baseGeo = track(new THREE.BufferGeometry())
        baseGeo.setAttribute('position', new THREE.Float32BufferAttribute(base, 3))
        const baseMat = track(new THREE.LineBasicMaterial({ color: 0xf3f1ea, transparent: true, opacity: 0 }))
        scene.add(new THREE.LineSegments(baseGeo, baseMat))

        // ---------- Lampu penanda di puncak ----------
        const beaconGeo = track(new THREE.BufferGeometry())
        beaconGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, TOTAL, 0], 3))
        const beaconMat = track(new THREE.PointsMaterial({ color: 0xe8412c, size: mobile ? 5 : 6, sizeAttenuation: false, transparent: true, opacity: 0 }))
        scene.add(new THREE.Points(beaconGeo, beaconMat))

        const onResize = () => {
          const w = host.clientWidth
          const h = host.clientHeight
          renderer.setSize(w, h)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
        }
        window.addEventListener('resize', onResize)

        const ease = (x: number) => 1 - Math.pow(1 - x, 3)
        const target = new THREE.Vector3(0, 5.6, 0)
        const radius = mobile ? 21 : 23
        const t0 = performance.now()

        const frame = () => {
          const tsec = (performance.now() - t0) / 1000
          const bp = Math.min(1, tsec / BUILD_S)
          towerMat.uniforms.uProgress.value = ease(bp)
          setProgress(tsec / EXIT_AT)

          // Putaran kamera sangat pelan, ketinggian tetap
          const orbit = -0.35 + tsec * 0.07
          camera.position.set(Math.sin(orbit) * radius, 6.4, Math.cos(orbit) * radius)
          camera.lookAt(target)

          baseMat.opacity = Math.min(0.18, tsec * 0.3)
          const after = tsec - BUILD_S
          // Kedip lampu penanda: menyala singkat sekitar sekali per detik
          beaconMat.opacity = after > 0 ? (after % 1.1 < 0.45 ? 1 : 0.15) : 0

          renderer.render(scene, camera)
          if (!disposed) raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)

        timers.push(setTimeout(() => setStage((s) => (s === 'build' ? 'brand' : s)), BRAND_AT * 1000))
        timers.push(setTimeout(startExit, EXIT_AT * 1000))

        cleanupScene = () => {
          window.removeEventListener('resize', onResize)
          disposables.forEach((d) => d.dispose())
          renderer.dispose()
          renderer.domElement.remove()
        }
      })
      .catch(() => {
        if (!disposed && !threeAborted) {
          threeAborted = true
          runSimple()
        }
      })

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      cleanupScene?.()
    }
  }, [startExit])

  const brandVisible = stage !== 'build'

  return (
    <motion.div
      className="fixed inset-0 z-[90] overflow-hidden text-white"
      style={{ backgroundColor: BG }}
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={stage === 'exit' ? { clipPath: 'inset(0% 0% 100% 0%)' } : { clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: EXIT_S, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => stage === 'exit' && onDoneRef.current()}
      role="dialog"
      aria-label={company.name}
    >
      {/* Latar: pola hexagon halus dengan vignette, sedikit lebih terang di tengah */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${HEX_TILE}")`,
          backgroundSize: '55.43px 96px',
          backgroundPosition: 'center',
          maskImage: 'radial-gradient(ellipse 70% 65% at 50% 42%, #000 0%, rgba(0,0,0,0.55) 55%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 65% at 50% 42%, #000 0%, rgba(0,0,0,0.55) 55%, transparent 100%)',
        }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 40%, rgba(47,138,82,0.18) 0%, transparent 70%)' }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-sun-gradient opacity-80" aria-hidden />

      <div ref={canvasHost} className="absolute inset-x-0 top-0 bottom-[22%] sm:bottom-[20%]" aria-hidden />

      <button
        type="button"
        onClick={startExit}
        className="absolute right-6 top-6 z-10 text-sm text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline sm:right-10 sm:top-9"
      >
        {t.welcome.skip}
      </button>

      <div
        className={`absolute inset-x-0 flex flex-col items-center px-6 text-center ${simple ? 'top-1/2 -translate-y-1/2' : 'bottom-[9%] sm:bottom-[8%]'}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={brandVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <Image src="/brand/logo-white.png" alt={company.shortName} width={673} height={210} priority className="h-9 w-auto sm:h-11" />
          <p className="mt-4 text-sm text-white/60">{company.tagline}</p>
        </motion.div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" aria-hidden>
        <div ref={barRef} className="h-full origin-left bg-white/50" style={{ transform: 'scaleX(0)' }} />
      </div>
    </motion.div>
  )
}
