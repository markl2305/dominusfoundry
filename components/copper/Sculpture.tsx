'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { isCopper } from './routes'

// Each path winds a different shape. Reuse the same profile when navigating back.
function profile(path: string) {
  return [...path.slice(1)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 167, 0)
}

const { sin, cos, PI } = Math
const tau = 2 * PI
const stops = [
  [0, '#783114'], [.16, '#ffb76a'], [.31, '#c34c1a'], [.45, '#731f08'],
  [.59, '#f88235'], [.68, '#ffd9aa'], [.78, '#db6224'], [1, '#7a2909']
] as const

function copper(canvas: HTMLCanvasElement, seed: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const family = seed % 6, turns = 2 + seed % 4
  const dust = Array.from({ length: 172 }, () => [Math.random() - .5, Math.random() - .5, Math.random(), Math.random()])
  let visible = false, paused = false, last = 0, raf = 0, clock = seed
  let px = 0, py = 0, cx = 0, cy = 0

  function draw() {
    const side = canvas.width, t = clock
    const c = .57 + .16 * cos(t * .33) + py * .2
    const rz = .31 * sin(t * .26) + seed * .17 + px * .14
    const cr = cos(rz), sr = sin(rz), cc = cos(c), sc = sin(c)

    // A family of parametric ribbons, projected with a small perspective offset.
    function point(u: number, v: number) {
      const a = tau * u
      const b = v * 1.6 + sin(a * turns + seed * .3 + t * .6) * .35 + t * .43
      const th = a + v * .14 + .11 * sin(a * 2 + t * .5)
      const wave = sin(turns * a + seed * .14 + t * .44)
      let x: number, y: number, z: number
      switch (family) {
        case 0:
          x = (.247 + .094 * cos(b + 1.5 * a)) * cos(th)
          y = (.25 + .088 * cos(b + 1.5 * a)) * sin(th)
          z = .11 * sin(b + 1.5 * a) + .065 * wave
          break
        case 1:
          x = .265 * cos(a) + .116 * cos(2 * a + b)
          y = .22 * sin(a) - .106 * sin(2 * a + b)
          z = .133 * sin(3 * a + b * .9)
          break
        case 2:
          x = .31 * cos(a + v * .58) + .018 * wave
          y = .196 * sin(2 * a + v * .3)
          z = .22 * sin(a + b * .44)
          break
        case 3:
          x = (.245 + .095 * cos(b + 3 * a)) * cos(th)
          y = (.24 + .095 * cos(b + 3 * a)) * sin(th)
          z = .154 * sin(a * 2 + v * 1.5 + t * .43)
          break
        case 4:
          x = (.21 + .114 * sin(a * 3 + b)) * cos(a * 2)
          y = (.21 + .114 * sin(a * 3 + b)) * sin(a * 2)
          z = .16 * cos(3 * a + b)
          break
        default:
          x = .18 * sin(a * 2 + .36 * v) + .158 * cos(a + v * .5)
          y = .23 * sin(a + v * .56) + .061 * cos(3 * a + b * .48)
          z = .13 * cos(2 * a + b * .69)
      }
      const xx = x * cc - z * sc, zz = z * cc + x * sc
      const yy = y * cos(.45) - zz * sin(.45)
      const d = 1 / (1 - .35 * (zz * cos(.45) + y * sin(.45)))
      return [(xx * cr - yy * sr) * d, (xx * sr + yy * cr) * d]
    }

    ctx.setTransform(side, 0, 0, side, side / 2, side / 2)
    ctx.clearRect(-.5, -.5, 1, 1)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = .66
    for (const [x, y, k, j] of dust) {
      const r = .5 - Math.hypot(x, y)
      if (r < 0) continue
      ctx.beginPath()
      ctx.arc(x + sin(t * .18 + k * 32) * .009, y + cos(t * .22 + j * 83) * .008, .0004 + .0014 * k, 0, tau)
      ctx.fillStyle = `rgba(255,189,129,${r * (.5 + sin(t * .7 + j * 36) * .32)})`
      ctx.fill()
    }
    for (let l = 0; l < 98; l++) {
      const f = l / 97, v = f * 2 - 1, bright = l % 19 === 0 || l === 97
      const offset = .07 * sin(t * .58 + f * 3)
      const g = ctx.createLinearGradient(-.36, -.1 + offset, .34, .22 - offset)
      for (const [pos, color] of stops) g.addColorStop(pos, color)
      ctx.strokeStyle = g
      ctx.globalAlpha = bright ? .76 : .19 + .17 * cos(f * 16 + t * .53) ** 2
      ctx.lineWidth = bright ? .0017 : .00076
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let n = 0; n <= 176; n++) {
        const [x, y] = point(n / 176, v)
        if (n) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      ctx.stroke()
      if (bright) {
        ctx.globalAlpha = .088
        ctx.lineWidth = .009
        ctx.stroke()
        const [x, y] = point((t * .04 + f * 2.1) % 1, v)
        const shine = ctx.createRadialGradient(x, y, 0, x, y, .036)
        shine.addColorStop(0, '#ffefcc')
        shine.addColorStop(.09, '#ffa36088')
        shine.addColorStop(.45, '#ff643321')
        shine.addColorStop(1, '#ff643300')
        ctx.fillStyle = shine
        ctx.globalAlpha = .92
        ctx.fillRect(x - .036, y - .036, .072, .072)
      }
    }
  }

  function loop(now: number) {
    if (now - last > 22) {
      clock += Math.min(57, now - last) * .00059
      last = now
      px += (cx - px) * .08
      py += (cy - py) * .08
      draw()
    }
    raf = requestAnimationFrame(loop)
  }
  function sync() {
    if (paused || !visible || motion.matches || document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }
  function fit() {
    const width = Math.min(1600, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
    if (width > 0 && (width !== canvas.width || width !== canvas.height)) {
      canvas.width = canvas.height = width
      draw()
    }
  }
  function aim(e: PointerEvent) {
    if (!raf || e.pointerType !== 'mouse') return
    cx = e.clientX / innerWidth - .5
    cy = e.clientY / innerHeight - .5
  }
  const resize = new ResizeObserver(fit)
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  fit()
  resize.observe(canvas)
  view.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener('change', sync)
  window.addEventListener('pointermove', aim, { passive: true })
  return {
    pause(value: boolean) { paused = value; sync() },
    dispose() {
      resize.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      window.removeEventListener('pointermove', aim)
      cancelAnimationFrame(raf)
    }
  }
}

function Ribbon({ seed }: { seed: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const animation = useRef<ReturnType<typeof copper>>()
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const art = copper(canvas.current!, seed)
    animation.current = art
    return () => art?.dispose()
  }, [seed])
  useEffect(() => { animation.current?.pause(paused) }, [paused, seed])
  return <>
    <div className="sculpture" aria-hidden="true"><canvas data-form={seed} ref={canvas} /></div>
    <button className="sculpture-control" type="button" onClick={() => setPaused(!paused)}
      aria-label={paused ? 'Play animation' : 'Pause animation'}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d={paused ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zm8 0h4v16h-4z'} />
      </svg>
    </button>
  </>
}

export default function Sculpture() {
  const path = usePathname()
  if (!path || !isCopper(path)) return null
  if (path === '/company') {
    return <div className="sculpture portrait">
      <img src="/copper/founders-hdr.webp" alt="Brianna Lord, CEO, and Mark Lord, CTO, of Dominus Foundry." />
    </div>
  }
  return <Ribbon seed={profile(path)} />
}
