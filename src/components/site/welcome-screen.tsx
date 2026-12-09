'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '@/i18n/provider'
import { company } from '@/lib/site'

type Stage = 'build' | 'brand' | 'exit'

const BUILD_S = 2.7 // durasi pembangunan menara
const BRAND_AT = 2.35 // logo mulai tampil
const EXIT_AT = 4.6 // tirai mulai tersibak
const EXIT_S = 1.0

/**
 * Welcome screen Home: menara telekomunikasi 3D (Three.js) dibangun dari bawah ke atas,
 * gelombang sinyal memancar dari puncak, lalu logo tampil dan layar tersibak ke atas.
 * Three.js dimuat dinamis sehingga tidak ikut membebani halaman lain.
 */
export function WelcomeScreen({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useLang()
  const canvasHost = useRef<HTMLDivElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('build')
  const [simple, setSimple] = useState(false)
  const exitStarted = useRef(false)
  // Simpan callback di ref agar efek adegan 3D tidak dibuat ulang saat parent re-render.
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
      const v = Math.round(Math.min(1, Math.max(0, p)) * 100)
      if (pctRef.current) pctRef.current.textContent = String(v).padStart(2, '0')
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, p)})`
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
      timers.push(setTimeout(startExit, 1700))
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

    // Bila Three.js lambat dimuat (jaringan lemah), jangan tahan pengunjung: pakai versi ringkas.
    const slow = setTimeout(() => {
      if (!cleanupScene && !disposed) {
        threeAborted = true
        runSimple()
      }
    }, 3500)
    timers.push(slow)

    import('three').then((THREE) => {
      if (disposed || threeAborted || !canvasHost.current) return
      clearTimeout(slow)
      const host = canvasHost.current
      const mobile = window.innerWidth < 768

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(host.clientWidth, host.clientHeight)
      renderer.setClearColor(0x000000, 0)
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      scene.fog = new THREE.Fog(0x041a10, 24, 52)
      const camera = new THREE.PerspectiveCamera(mobile ? 50 : 38, host.clientWidth / host.clientHeight, 0.1, 100)

      const disposables: { dispose: () => void }[] = []
      const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o)

      // ---------- Menara (rangka kisi) ----------
      const H = 10
      const MAST = 1.7
      const TOTAL = H + MAST
      const LEVELS = 12
      const halfW = (y: number) => THREE.MathUtils.lerp(1.75, 0.42, Math.pow(y / H, 0.85))
      const pos: number[] = []
      const build: number[] = []
      const seg = (a: [number, number, number], b: [number, number, number]) => {
        pos.push(...a, ...b)
        build.push(a[1] / TOTAL, b[1] / TOTAL)
      }
      const corners = (y: number): [number, number, number][] => {
        const w = halfW(y)
        return [
          [w, y, w],
          [-w, y, w],
          [-w, y, -w],
          [w, y, -w],
        ]
      }
      for (let i = 0; i < LEVELS; i++) {
        const y0 = (H * i) / LEVELS
        const y1 = (H * (i + 1)) / LEVELS
        const a = corners(y0)
        const b = corners(y1)
        for (let k = 0; k < 4; k++) {
          const n = (k + 1) % 4
          seg(a[k], b[k]) // kaki
          seg(a[k], a[n]) // cincin horizontal
          seg(a[k], b[n]) // bracing X
          seg(a[n], b[k])
        }
        if (i % 3 === 0) {
          seg(a[0], a[2])
          seg(a[1], a[3])
        }
      }
      const top = corners(H)
      for (let k = 0; k < 4; k++) seg(top[k], top[(k + 1) % 4])
      // Platform dan tiang puncak
      const pw = 0.95
      const plat: [number, number, number][] = [
        [pw, H, pw],
        [-pw, H, pw],
        [-pw, H, -pw],
        [pw, H, -pw],
      ]
      for (let k = 0; k < 4; k++) {
        seg(plat[k], plat[(k + 1) % 4])
        seg(top[k], plat[k])
      }
      seg([0, H, 0], [0, TOTAL, 0])
      // Panel antena sektoral (3 sisi)
      for (let s = 0; s < 3; s++) {
        const ang = (s / 3) * Math.PI * 2 + 0.4
        const cx = Math.cos(ang) * 0.78
        const cz = Math.sin(ang) * 0.78
        const tx = -Math.sin(ang) * 0.12
        const tz = Math.cos(ang) * 0.12
        const yb = H + 0.15
        const yt = H + 1.05
        const p1: [number, number, number] = [cx - tx, yb, cz - tz]
        const p2: [number, number, number] = [cx + tx, yb, cz + tz]
        const p3: [number, number, number] = [cx + tx, yt, cz + tz]
        const p4: [number, number, number] = [cx - tx, yt, cz - tz]
        seg(p1, p2)
        seg(p2, p3)
        seg(p3, p4)
        seg(p4, p1)
        seg([cx * 0.4, H + 0.6, cz * 0.4], [cx, H + 0.6, cz])
      }
      // Antena parabola microwave
      const dishY = H - 1.1
      const dishC: [number, number, number] = [0, dishY, halfW(dishY) + 0.12]
      for (let k = 0; k < 20; k++) {
        const a1 = (k / 20) * Math.PI * 2
        const a2 = ((k + 1) / 20) * Math.PI * 2
        seg(
          [dishC[0] + Math.cos(a1) * 0.32, dishY + Math.sin(a1) * 0.32, dishC[2]],
          [dishC[0] + Math.cos(a2) * 0.32, dishY + Math.sin(a2) * 0.32, dishC[2]],
        )
      }

      const towerGeo = track(new THREE.BufferGeometry())
      towerGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      towerGeo.setAttribute('aBuild', new THREE.Float32BufferAttribute(build, 1))
      const towerMat = track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uProgress: { value: 0 },
            uBase: { value: new THREE.Color('#4bae4f') },
            uTop: { value: new THREE.Color('#e9f6ee') },
            uSpark: { value: new THREE.Color('#f7b500') },
          },
          vertexShader: /* glsl */ `
            attribute float aBuild;
            varying float vBuild;
            void main() {
              vBuild = aBuild;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
          fragmentShader: /* glsl */ `
            uniform float uProgress;
            uniform vec3 uBase;
            uniform vec3 uTop;
            uniform vec3 uSpark;
            varying float vBuild;
            void main() {
              if (vBuild > uProgress) discard;
              float front = smoothstep(0.07, 0.0, uProgress - vBuild) * step(uProgress, 0.999);
              vec3 c = mix(uBase, uTop, smoothstep(0.0, 1.0, vBuild));
              c = mix(c, uSpark, front);
              gl_FragColor = vec4(c, 0.78 + 0.22 * front);
            }`,
        }),
      )
      const tower = new THREE.LineSegments(towerGeo, towerMat)
      scene.add(tower)

      // ---------- Lantai blueprint (grid polar) ----------
      const gridPos: number[] = []
      const R = 10
      for (let r = 1.5; r <= R; r += 1.5) {
        for (let k = 0; k < 96; k++) {
          const a1 = (k / 96) * Math.PI * 2
          const a2 = ((k + 1) / 96) * Math.PI * 2
          gridPos.push(Math.cos(a1) * r, 0, Math.sin(a1) * r, Math.cos(a2) * r, 0, Math.sin(a2) * r)
        }
      }
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2
        gridPos.push(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5, Math.cos(a) * R, 0, Math.sin(a) * R)
      }
      const gridGeo = track(new THREE.BufferGeometry())
      gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPos, 3))
      const gridMat = track(new THREE.LineBasicMaterial({ color: 0x2f8a52, transparent: true, opacity: 0, depthWrite: false }))
      scene.add(new THREE.LineSegments(gridGeo, gridMat))

      const circlePts = (r: number, n = 96) => {
        const arr: number[] = []
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2
          arr.push(Math.cos(a) * r, 0, Math.sin(a) * r)
        }
        return new THREE.Float32BufferAttribute(arr, 3)
      }
      const scanGeo = track(new THREE.BufferGeometry())
      scanGeo.setAttribute('position', circlePts(1))
      const scanMat = track(new THREE.LineBasicMaterial({ color: 0xf39a1f, transparent: true, opacity: 0, depthWrite: false }))
      const scan = new THREE.LineLoop(scanGeo, scanMat)
      scene.add(scan)

      // ---------- Partikel debu yang melayang naik ----------
      const N = mobile ? 260 : 520
      const pPos = new Float32Array(N * 3)
      const pSpeed = new Float32Array(N)
      for (let i = 0; i < N; i++) {
        const r = 2 + Math.random() * 9
        const a = Math.random() * Math.PI * 2
        pPos[i * 3] = Math.cos(a) * r
        pPos[i * 3 + 1] = Math.random() * 14
        pPos[i * 3 + 2] = Math.sin(a) * r
        pSpeed[i] = 0.15 + Math.random() * 0.45
      }
      const dustGeo = track(new THREE.BufferGeometry())
      dustGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
      dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpeed, 1))
      const dustMat = track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uAlpha: { value: 0 } },
          vertexShader: /* glsl */ `
            attribute float aSpeed;
            uniform float uTime;
            uniform float uPx;
            varying float vFade;
            void main() {
              vec3 p = position;
              p.y = mod(p.y + uTime * aSpeed, 14.0);
              vFade = smoothstep(0.0, 2.0, p.y) * (1.0 - smoothstep(10.0, 14.0, p.y));
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (1.6 + aSpeed * 2.0) * uPx * (12.0 / -mv.z);
            }`,
          fragmentShader: /* glsl */ `
            uniform float uAlpha;
            varying float vFade;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              if (d > 0.5) discard;
              gl_FragColor = vec4(0.62, 0.86, 0.68, (0.5 - d) * 1.4 * vFade * uAlpha);
            }`,
        }),
      )
      scene.add(new THREE.Points(dustGeo, dustMat))

      // ---------- Percikan las di titik pembangunan ----------
      const S = 90
      const sPos = new Float32Array(S * 3)
      const sparkGeo = track(new THREE.BufferGeometry())
      sparkGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3))
      const sparkMat = track(
        new THREE.PointsMaterial({
          color: 0xffc23a,
          size: mobile ? 0.12 : 0.11,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      const sparks = new THREE.Points(sparkGeo, sparkMat)
      scene.add(sparks)

      // ---------- Lampu puncak dan gelombang sinyal ----------
      const beaconGeo = track(new THREE.BufferGeometry())
      beaconGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, TOTAL, 0], 3))
      const beaconMat = track(
        new THREE.PointsMaterial({ color: 0xff5a2c, size: 0.8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      scene.add(new THREE.Points(beaconGeo, beaconMat))

      const waveColors = [0xf7c600, 0xf39a1f, 0xe8412c]
      const waves = waveColors.map((c) => {
        const g = track(new THREE.BufferGeometry())
        g.setAttribute('position', circlePts(1, 128))
        const m = track(new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
        const l = new THREE.LineLoop(g, m)
        l.position.y = TOTAL - 0.2
        scene.add(l)
        return { line: l, mat: m }
      })

      // ---------- Ukuran layar ----------
      const onResize = () => {
        const w = host.clientWidth
        const h = host.clientHeight
        renderer.setSize(w, h)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      window.addEventListener('resize', onResize)

      const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
      const t0 = performance.now()
      const target = new THREE.Vector3(0, mobile ? 4.6 : 4.4, 0)

      const frame = () => {
        const tsec = (performance.now() - t0) / 1000
        const bp = Math.min(1, tsec / BUILD_S)
        const p = ease(bp)
        towerMat.uniforms.uProgress.value = p
        setProgress(bp)

        // Kamera mengitari menara perlahan sambil naik
        const orbit = -0.9 + tsec * 0.32
        const radius = (mobile ? 24 : 27.5) - Math.min(tsec, 4.5) * 0.4
        const camY = 3.2 + Math.min(1, tsec / 3.2) * 3.6
        camera.position.set(Math.sin(orbit) * radius, camY, Math.cos(orbit) * radius)
        camera.lookAt(target)

        gridMat.opacity = Math.min(0.32, tsec * 0.45)
        dustMat.uniforms.uTime.value = tsec
        dustMat.uniforms.uAlpha.value = Math.min(1, tsec * 0.8)

        // Cincin pemindai menyebar dari dasar menara
        const sc = (tsec * 0.55) % 1
        scan.scale.setScalar(1 + sc * 9)
        scanMat.opacity = (1 - sc) * 0.45 * Math.min(1, tsec * 2)

        // Percikan mengikuti ketinggian pembangunan
        if (bp < 1) {
          const y = p * TOTAL
          const w = y <= H ? halfW(y) : 0.25
          for (let i = 0; i < S; i++) {
            const side = Math.floor(Math.random() * 4)
            const u = Math.random() * 2 - 1
            const jitter = () => (Math.random() - 0.5) * 0.5
            let x = 0
            let z = 0
            if (side === 0) [x, z] = [w, u * w]
            else if (side === 1) [x, z] = [-w, u * w]
            else if (side === 2) [x, z] = [u * w, w]
            else [x, z] = [u * w, -w]
            sPos[i * 3] = x + jitter() * 0.4
            sPos[i * 3 + 1] = y - Math.random() * 0.6 + jitter() * 0.3
            sPos[i * 3 + 2] = z + jitter() * 0.4
          }
          sparkGeo.attributes.position.needsUpdate = true
          sparkMat.opacity = 0.95
        } else {
          sparkMat.opacity = Math.max(0, sparkMat.opacity - 0.05)
        }

        // Setelah menara jadi: lampu puncak berkedip dan gelombang sinyal memancar
        const after = tsec - BUILD_S
        if (after > 0) {
          beaconMat.opacity = 0.55 + 0.45 * Math.sin(after * 9)
          waves.forEach((w, i) => {
            const local = (after - i * 0.32) / 1.5
            if (local < 0) return
            const k = local % 1
            w.line.scale.setScalar(0.3 + k * 6.5)
            w.mat.opacity = (1 - k) * 0.85
          })
        }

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
    }).catch(() => {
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
      style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 38%, #134a2e 0%, #072116 58%, #03120b 100%)' }}
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={stage === 'exit' ? { clipPath: 'inset(0% 0% 100% 0%)' } : { clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: EXIT_S, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => stage === 'exit' && onDoneRef.current()}
      role="dialog"
      aria-label={company.name}
    >
      <motion.div
        ref={canvasHost}
        className="absolute inset-0"
        animate={stage === 'exit' ? { scale: 1.08, opacity: 0.3 } : { scale: 1, opacity: 1 }}
        transition={{ duration: EXIT_S, ease: [0.76, 0, 0.24, 1] }}
        aria-hidden
      />

      {/* Garis blueprint di sudut */}
      <div className="pointer-events-none absolute inset-5 sm:inset-8" aria-hidden>
        {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r'].map((c) => (
          <motion.span
            key={c}
            className={`absolute h-8 w-8 border-white/30 ${c}`}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          />
        ))}
      </div>

      {/* Info atas */}
      <motion.div
        className="absolute left-8 top-8 hidden font-mono text-[10px] uppercase tracking-[0.25em] text-white/45 sm:left-12 sm:top-12 sm:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        aria-hidden
      >
        <div>Lat -6.2635 &nbsp; Lng 106.8439</div>
        <div className="mt-1">Jakarta, Indonesia</div>
      </motion.div>

      <button
        type="button"
        onClick={startExit}
        className="absolute right-6 top-6 z-10 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur transition-colors hover:border-white/50 hover:text-white sm:right-10 sm:top-10"
      >
        {t.welcome.skip}
      </button>

      {/* Merek */}
      <div className={`absolute inset-x-0 flex flex-col items-center px-6 text-center ${simple ? 'top-1/2 -translate-y-1/2' : 'bottom-[17%] sm:bottom-[14%]'}`}>
        <AnimatePresence>
          {brandVisible && (
            <motion.div
              key="brand"
              initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <Image src="/brand/logo-white.png" alt={company.shortName} width={673} height={210} priority className="h-11 w-auto sm:h-14" />
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.6em' }}
                animate={{ opacity: 1, letterSpacing: '0.32em' }}
                transition={{ duration: 1.2, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 text-[11px] font-semibold uppercase text-white/75 sm:text-xs"
              >
                {company.tagline}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progres */}
      <div className="absolute inset-x-8 bottom-8 flex items-end justify-between gap-6 sm:inset-x-12 sm:bottom-12">
        <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/50">{t.welcome.loading}</div>
        <div className="mx-4 hidden h-px flex-1 overflow-hidden bg-white/10 sm:block">
          <div ref={barRef} className="bg-sun-gradient h-full origin-left" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="font-mono text-sm tabular-nums text-white/80">
          <span ref={pctRef}>00</span>
          <span className="text-white/40">%</span>
        </div>
      </div>
    </motion.div>
  )
}
