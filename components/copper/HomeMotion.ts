import { createCopper, drawTech, embers } from './HomeCopper'

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(n, max))

interface StoryControls {
  setScene: (value: number) => void
  setPart: (value: number) => void
  setPlayer: (value: string) => void
  setMotion: (value: string) => void
}

// React owns the chapters and accessible controls. The per-frame clock, canvas
// and continuous scroll position never cause React to re-render on their own.
export function installStory(main: HTMLElement, ui: StoryControls) {
  const controller = new AbortController()
  const { signal } = controller
  const low = matchMedia('(prefers-reduced-motion: reduce)')
  const small = matchMedia('(max-width:760px),(max-aspect-ratio:9/11)')
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => main.querySelector<T>(selector)!
  const chapters = find('#chapters')
  const stage = find('.stage')
  const text = find('.heroText')
  const live = find('.live')
  const closing = find('.endart')
  const glass = find<HTMLImageElement>('.art.block img')
  const wire = find<HTMLCanvasElement>('#wire')
  const dust = find<HTMLCanvasElement>('#dust')
  const diagram = wire.getContext('2d')
  const particles = dust.getContext('2d')
  const points = Array.from({ length: 236 }, () => Array.from({ length: 5 }, () => Math.random()))
  const canvas = document.createElement('canvas')
  canvas.id = 'copper'
  const film = find<HTMLDialogElement>('#film')
  const photo = find('.filmphoto')
  const captions = find('.filmwriting')
  const time = find('#time')
  const slider = find<HTMLInputElement>('#film input')
  const sources = find<HTMLDialogElement>('#example-sources')
  const panel = document.querySelector<HTMLDialogElement>('#panel')

  let scene = 0, position = 0, velocity = 0, progress = 0, range = 1, lastInput = 0
  let stopped = false, dirty = true, visible = true, closingVisible = false, diagramVisible = false
  let targetX = 0, targetY = 0, mx = 0, my = 0
  let frame = 0, resizeFrame = 0, lastFrame = 0, lastDust = -100, clock = 0.63
  let mode = 0, renderSize = 0, renderer: ReturnType<typeof createCopper> = null
  let playing = false, seconds = 0, part = -1, tick = 0

  function scrollStory() {
    const next = clamp(scrollY / range) * 2
    if (next !== progress) lastInput = performance.now()
    progress = next
    const nextScene = Math.round(progress)
    if (scene === nextScene) return
    scene = nextScene
    stage.classList.remove('opening')
    ui.setScene(scene)
    dirty = true
  }

  function step(direction: number) {
    window.scrollTo({ top: range * ((scene + direction + 3) % 3) / 2, behavior: low.matches ? 'instant' : 'smooth' })
  }

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (scrollY > range + 20 || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return
    if (event.target !== document.body && !stage.contains(event.target as Node)) return
    step(event.key === 'ArrowLeft' ? -1 : 1)
  }, { signal })

  let touch: Touch | undefined
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : undefined
  }, { passive: true, signal })
  stage.addEventListener('touchend', event => {
    if (!touch) return
    const dx = event.changedTouches[0].clientX - touch.clientX
    const dy = event.changedTouches[0].clientY - touch.clientY
    if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
    touch = undefined
  }, { passive: true, signal })
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    targetX = event.clientX / innerWidth - 0.5
    targetY = event.clientY / innerHeight - 0.5
  }, { signal })
  stage.addEventListener('pointerleave', () => { targetX = targetY = 0 }, { signal })

  function updateMotion() {
    ui.setMotion(low.matches ? '' : stopped ? 'Resume copper animation' : 'Pause copper animation')
    dirty = true
  }

  function detach() {
    canvas.parentElement?.classList.remove('on')
    canvas.remove()
  }

  // If WebGL is missing or interrupted, use the three static compositions
  // already in the HTML. The carousel, film and source example stay usable.
  function fallback() {
    detach()
    renderer?.dispose()
    renderer = null
  }

  function startCopper() {
    if (low.matches || renderer || !glass.naturalWidth) return
    try {
      renderer = createCopper(canvas, glass)
      renderer?.resize(renderSize)
      dirty = true
    } catch {
      fallback()
    }
  }

  function paint(target: HTMLElement, t: number, k: number, x = 0, y = 0) {
    if (!renderer) return
    if (canvas.parentElement !== target) {
      detach()
      target.appendChild(canvas)
      target.classList.add('on')
    }
    try {
      renderer.draw(t, k, x, y)
    } catch {
      fallback()
    }
  }

  function size() {
    stage.style.setProperty('--words', text.offsetHeight + 'px')
    range = Math.max(1, chapters.offsetHeight - stage.offsetHeight)
    for (const [element, context, dpr] of [[dust, particles, 1], [wire, diagram, Math.min(devicePixelRatio, 1.65)]] as const) {
      const width = Math.round(element.clientWidth * dpr)
      const height = Math.round(element.clientHeight * dpr)
      if (element.width === width && element.height === height) continue
      element.width = width
      element.height = height
      context?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    renderSize = Math.round(clamp(live.clientWidth * 1.26 * clamp(devicePixelRatio, 1.43, 2.35), 600, 1500) / 8) * 8
    try {
      renderer?.resize(renderSize)
    } catch {
      fallback()
    }
    scrollStory()
    dirty = true
    if (low.matches && diagram) drawTech(diagram, 0, mode)
  }

  function resizeSoon() {
    if (resizeFrame || signal.aborted) return
    resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; size() })
  }

  // A critically damped spring keeps its velocity through reversals. Settle to
  // the nearest sculpture after scrolling stops, independently of the heading.
  function follow(dt: number) {
    const since = (performance.now() - lastInput) / 1000
    const snap = clamp((since - 0.16) / 0.36)
    const aim = progress + (Math.round(progress) - progress) * snap * snap * (3 - 2 * snap)
    const delta = position - aim, rate = 10.4
    const decay = Math.exp(-dt * rate), b = velocity + rate * delta
    const next = aim + (delta + b * dt) * decay
    velocity = clamp((velocity - rate * b * dt) * decay, -1.23, 1.23)
    position = clamp(position + clamp(next - position, -1.23 * dt, 1.23 * dt), 0, 2)
    if (Math.abs(position - aim) < 0.00025 && Math.abs(velocity) < 0.004) {
      position = aim
      velocity = 0
    }
  }

  function play(active: boolean) {
    playing = active
    if (active) {
      if (seconds >= 30) seek(0)
      tick = performance.now()
    }
    ui.setPlayer(active ? 'Pause' : seconds >= 30 ? 'Replay' : 'Play')
  }

  function seek(value: number) {
    seconds = clamp(value, 0, 30)
    if (seconds >= 30) play(false)
    const next = Math.min(4, Math.floor(seconds / 6))
    if (part !== next) {
      part = next
      ui.setPart(part)
      if (!low.matches) captions.animate(
        [{ opacity: 0, transform: 'translateY(13px)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, easing: 'ease-out' },
      )
    }
    slider.value = String(seconds)
    const label = '0:' + String(Math.floor(seconds)).padStart(2, '0') + ' / 0:30'
    if (time.textContent !== label) time.textContent = label
    dirty = true
  }

  function animate(ms: number) {
    frame = requestAnimationFrame(animate)
    const dt = lastFrame ? clamp((ms - lastFrame) / 1000, 0, 0.05) : 0
    lastFrame = ms
    if (document.hidden || panel?.open || sources.open) return
    if (film.open) {
      if (playing) {
        seek(seconds + Math.max(0, ms - tick) / 1000)
        tick = ms
      }
      if (!low.matches && dirty) {
        const k = clamp((seconds - 4.2) / 3.2) + clamp((seconds - 16.2) / 3.2) - clamp((seconds - 22.1) / 3.8) * 2
        paint(photo, seconds + 0.62, k)
        dirty = false
      }
      return
    }
    if (low.matches || (stopped && !dirty) || !(visible || diagramVisible || closingVisible)) return
    if (!stopped) clock += dt * 0.88
    if (visible) {
      if (stopped) {
        position = scene
        velocity = 0
      } else follow(dt)
      const ease = 1 - Math.exp(-dt * 5)
      mx += (targetX - mx) * ease
      my += (targetY - my) * ease
      paint(live, clock, position, mx, my)
      if (particles && (ms - lastDust > 32 || dirty)) {
        embers(particles, points, clock, mx, my, small.matches)
        lastDust = ms
      }
    } else if (closingVisible) paint(closing, clock, 1)
    if (diagramVisible && diagram) drawTech(diagram, clock, mode)
    dirty = false
  }

  const visibility = new IntersectionObserver(items => {
    for (const item of items) {
      if (item.target === stage) visible = item.isIntersecting
      else if (item.target === wire) diagramVisible = item.isIntersecting
      else if (item.target === closing) closingVisible = item.isIntersecting
      else if (item.isIntersecting) {
        item.target.classList.add('in')
        visibility.unobserve(item.target)
      }
    }
    dirty = true
  })
  main.classList.add('enhanced')
  for (const el of [stage, wire, closing, ...main.querySelectorAll('.appear')]) visibility.observe(el)
  const layout = new ResizeObserver(resizeSoon)
  for (const el of [stage, text, wire]) layout.observe(el)
  const folds = main.querySelectorAll<HTMLDetailsElement>('.folds details')
  folds.forEach((fold, index) => fold.addEventListener('toggle', () => {
    if (!fold.open) return
    folds.forEach(other => { if (other !== fold) other.open = false })
    mode = index
    if (diagram) drawTech(diagram, low.matches ? 0 : clock, mode)
  }, { signal }))
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fallback() }, { signal })
  canvas.addEventListener('webglcontextrestored', startCopper, { signal })
  glass.addEventListener('load', startCopper, { signal })
  window.addEventListener('resize', resizeSoon, { signal })
  window.addEventListener('scroll', scrollStory, { passive: true, signal })
  document.addEventListener('visibilitychange', () => { if (document.hidden && film.open) play(false) }, { signal })
  low.addEventListener('change', () => {
    if (low.matches) {
      detach()
      particles?.clearRect(0, 0, dust.width, dust.height)
    } else {
      position = progress
      velocity = 0
      startCopper()
    }
    updateMotion()
    size()
  }, { signal })

  size()
  position = progress
  document.fonts.ready.then(resizeSoon)
  updateMotion()
  startCopper()
  frame = requestAnimationFrame(animate)
  const opening = window.setTimeout(() => stage.classList.remove('opening'), 1400)

  return {
    step,
    seek,
    advance() {
      if (scene !== 2) return step(1)
      const section = find('#sabina')
      section.scrollIntoView({ behavior: low.matches ? 'instant' : 'smooth' })
      section.tabIndex = -1
      section.focus({ preventScroll: true })
    },
    toggleMotion() { stopped = !stopped; updateMotion() },
    toggleFilm() { play(!playing) },
    watch() { film.showModal(); part = -1; seek(0); play(true) },
    closeFilm() { play(false); dirty = true },
    dispose() {
      controller.abort()
      visibility.disconnect()
      layout.disconnect()
      clearTimeout(opening)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(resizeFrame)
      main.classList.remove('enhanced')
      fallback()
    },
  }
}
