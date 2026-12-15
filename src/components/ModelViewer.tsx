// Interactive 3D model (GLB) built on Google's <model-viewer>.
//
// - Shows a static poster until it's needed; the 3D library loads only when the
//   viewer scrolls into view (or, for the home hero, once the page is idle).
// - Orbit / zoom / pan, auto-rotate until you touch it, auto-framed whatever the
//   units (SolidWorks exports in mm), neutral studio lighting and a soft shadow on a
//   transparent background, so it sits well in both themes.
// - If the GLB has an animation (a SolidWorks exploded view), shows
//   "Play exploded view" with play / pause / scrub.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadModelViewer, resolveModelSrc, type ModelViewerEl } from '../lib/modelViewer'
import { CubeIcon, ExitFullscreenIcon, FullscreenIcon, PauseIcon, PlayIcon, ResetIcon } from './Icons'

type Phase = 'idle' | 'loading' | 'ready' | 'error' | 'no-webgl'

export interface ModelViewerProps {
  src: string
  alt: string
  poster?: string
  /** 'hero' loads as soon as the page is idle; 'inline' waits until it scrolls into view. */
  load?: 'idle' | 'visible'
  /** Size and framing of the stage (e.g. an aspect ratio). */
  stageClassName?: string
  /** Visual style: a framed card (build log), or a soft borderless stage (home hero). */
  variant?: 'card' | 'stage'
  /** Extra content shown in the stage's top-left corner (e.g. a part name). */
  corner?: ReactNode
  cameraOrbit?: string
}

export const DEFAULT_ORBIT = '-38deg 70deg 94%'
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const saveData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
const fmt = (s: number) => s.toFixed(1) + 's'
let webgl: boolean | undefined
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const c = document.createElement('canvas')
      webgl = !!(c.getContext('webgl2') ?? c.getContext('webgl'))
    } catch {
      webgl = false
    }
  }
  return webgl
}

export function ModelViewer({
  src, alt, poster, load = 'visible', stageClassName = 'aspect-[4/3]', variant = 'card', corner, cameraOrbit = DEFAULT_ORBIT,
}: ModelViewerProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const mv = useRef<ModelViewerEl | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [wanted, setWanted] = useState(false)
  const [libReady, setLibReady] = useState(false)
  const [modelSrc, setModelSrc] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [rotating, setRotating] = useState(() => !reducedMotion())
  const [full, setFull] = useState(false)
  const [pseudoFull, setPseudoFull] = useState(false)
  const [anim, setAnim] = useState<{ duration: number } | null>(null)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const raf = useRef(0)
  const tRef = useRef(0)

  // 1. Decide when to load.
  useEffect(() => {
    if (wanted) return
    if (load === 'idle') {
      if (saveData()) return // wait for a tap
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300))
      const cancel = window.cancelIdleCallback ?? window.clearTimeout
      const id = ric(() => setWanted(true))
      return () => cancel(id)
    }
    const el = wrap.current
    if (!el || typeof IntersectionObserver === 'undefined') { setWanted(true); return }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setWanted(true); io.disconnect() }
    }, { rootMargin: '300px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [load, wanted])

  // 2. Load the library.
  useEffect(() => {
    if (!wanted || libReady) return
    // No WebGL (old device, blocked by the browser): keep the poster, don't download the viewer.
    if (!hasWebGL()) { setPhase('no-webgl'); return }
    let live = true
    setPhase('loading')
    Promise.all([loadModelViewer(), resolveModelSrc(src)]).then(
      ([, url]) => { if (live) { setModelSrc(url); setLibReady(true) } },
      () => live && setPhase('error'),
    )
    return () => { live = false }
  }, [wanted, libReady, src])

  // 3. Wire up the element's events once it exists.
  const attach = useCallback((el: HTMLElement | null) => {
    mv.current = el as ModelViewerEl | null
  }, [])

  useEffect(() => {
    const el = mv.current
    if (!libReady || !el) return
    const onProgress = (e: Event) => setProgress((e as CustomEvent<{ totalProgress: number }>).detail.totalProgress)
    const onLoad = () => {
      setPhase('ready')
      requestAnimationFrame(() => requestAnimationFrame(() => setRevealed(true)))
      const names = el.availableAnimations ?? []
      if (names.length) {
        el.animationName = names.find((n) => /explod/i.test(n)) ?? names[0]
        // Start the clip so its pose can be driven, then hold it at the assembled state.
        el.play()
        el.pause()
        el.currentTime = 0
        tRef.current = 0
        setT(0)
        setAnim({ duration: el.duration })
      }
    }
    const onError = () => setPhase('error')
    const onCamera = (e: Event) => {
      if ((e as CustomEvent<{ source: string }>).detail.source === 'user-interaction') setRotating(false)
    }
    el.addEventListener('progress', onProgress)
    el.addEventListener('load', onLoad)
    el.addEventListener('error', onError)
    el.addEventListener('camera-change', onCamera)
    if (el.loaded) onLoad()
    return () => {
      el.removeEventListener('progress', onProgress)
      el.removeEventListener('load', onLoad)
      el.removeEventListener('error', onError)
      el.removeEventListener('camera-change', onCamera)
    }
  }, [libReady, src])

  // Exploded view: drive the clip's time ourselves so play, pause, reverse and scrub all agree.
  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    setPlaying(false)
  }, [])

  const seek = useCallback((time: number) => {
    const el = mv.current
    if (!el || !anim) return
    const v = Math.min(anim.duration, Math.max(0, time))
    tRef.current = v
    // The clip loops, so time === duration wraps back to the assembled pose: stop just short.
    el.currentTime = Math.min(v, anim.duration - 0.001)
    setT(v)
  }, [anim])

  // Pull the camera back while exploded so the spread-out parts stay in frame.
  const zoomFor = useCallback((dir: 1 | -1) => {
    const el = mv.current
    if (!el) return
    const o = el.getCameraOrbit()
    const r = (cameraOrbit.trim().split(/\s+/)[2] ?? '94%')
    el.cameraOrbit = `${o.theta}rad ${o.phi}rad ${dir === 1 ? '128%' : r}`
  }, [cameraOrbit])

  const run = useCallback((dir: 1 | -1) => {
    if (!anim) return
    zoomFor(dir)
    cancelAnimationFrame(raf.current)
    setPlaying(true)
    setRotating(false)
    if (reducedMotion()) { seek(dir === 1 ? anim.duration : 0); setPlaying(false); return }
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const next = tRef.current + dt * dir
      seek(next)
      if ((dir === 1 && next >= anim.duration) || (dir === -1 && next <= 0)) { setPlaying(false); return }
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [anim, seek, zoomFor])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const atEnd = anim !== null && t >= anim.duration - 0.001
  const animLabel = playing ? 'Pause' : atEnd ? 'Reassemble' : t > 0 ? 'Resume' : 'Play exploded view'
  const onAnimButton = () => {
    if (playing) stop()
    else run(atEnd ? -1 : 1)
  }

  // Fullscreen: the real API where it exists, a fixed overlay where it doesn't (iPhone Safari).
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === wrap.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  useEffect(() => {
    if (!pseudoFull) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPseudoFull(false) }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [pseudoFull])
  const isFull = full || pseudoFull
  const toggleFull = () => {
    if (isFull) {
      if (document.fullscreenElement) void document.exitFullscreen()
      setPseudoFull(false)
    } else if (document.fullscreenEnabled && wrap.current?.requestFullscreen) {
      wrap.current.requestFullscreen().catch(() => setPseudoFull(true))
    } else setPseudoFull(true)
  }

  const resetView = () => {
    const el = mv.current
    if (!el) return
    el.cameraTarget = 'auto auto auto'
    el.fieldOfView = 'auto'
    el.cameraOrbit = cameraOrbit
  }

  const shell =
    variant === 'card'
      ? 'rounded-xl border border-line bg-surface'
      : 'rounded-3xl bg-surface'
  const btn =
    'inline-flex size-9 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm transition-colors duration-150 hover:border-line-strong disabled:opacity-40'

  return (
    <div
      ref={wrap}
      className={`relative overflow-hidden ${isFull ? 'bg-bg' : shell} ${pseudoFull ? 'fixed inset-0 z-[60] rounded-none border-0' : ''}`}
    >
      <div className={`relative ${isFull ? 'h-full min-h-dvh' : stageClassName}`}>
        {/* Poster: shown until the live model has rendered. */}
        {poster ? (
          <img
            src={poster}
            alt={phase === 'ready' ? '' : alt}
            aria-hidden={phase === 'ready' ? true : undefined}
            decoding="async"
            loading={load === 'idle' ? 'eager' : 'lazy'}
            className={`pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-200 ${revealed ? 'opacity-0' : 'opacity-100'}`}
          />
        ) : (
          !revealed && (
            <div className="absolute inset-0 flex items-center justify-center text-muted" role="img" aria-label={alt}>
              <CubeIcon width={32} height={32} />
            </div>
          )
        )}

        {libReady && (
          <model-viewer
            ref={attach}
            src={modelSrc ?? undefined}
            alt={alt}
            camera-controls=""
            touch-action="pan-y"
            interaction-prompt="none"
            camera-orbit={cameraOrbit}
            max-camera-orbit="auto auto 140%"
            field-of-view="auto"
            bounds="tight"
            environment-image="neutral"
            tone-mapping="neutral"
            exposure="1.05"
            shadow-intensity="0.9"
            shadow-softness="0.85"
            auto-rotate={rotating ? '' : undefined}
            auto-rotate-delay="0"
            rotation-per-second="16deg"
            loading="eager"
            animation-crossfade-duration="0"
            style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, background: 'transparent', '--poster-color': 'transparent' } as React.CSSProperties}
            className={`transition-opacity duration-200 ${revealed ? 'opacity-100' : 'opacity-0'}`}
          >
            <div slot="progress-bar" />
          </model-viewer>
        )}

        {/* Loading bar */}
        {phase === 'loading' && (
          <div className="absolute inset-x-0 top-0 h-0.5 bg-line" role="progressbar" aria-label="Loading 3D model" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${Math.max(4, progress * 100)}%` }} />
          </div>
        )}

        {corner && <div className="pointer-events-none absolute left-3 top-3">{corner}</div>}

        {/* Before loading (data saver, or not yet scrolled to): an explicit button. */}
        {phase === 'idle' && (
          <div className="absolute inset-0 flex items-end justify-center p-4">
            <button type="button" onClick={() => setWanted(true)} className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-4 py-2 text-sm font-medium shadow-sm hover:border-line-strong">
              <CubeIcon /> View in 3D
            </button>
          </div>
        )}

        {phase === 'no-webgl' && (
          <p className="absolute inset-x-0 bottom-0 m-3 w-fit rounded-full border border-line bg-bg px-3 py-1.5 text-xs text-muted shadow-sm">
            3D view isn't available in this browser
          </p>
        )}

        {phase === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="rounded-lg border border-line bg-bg px-4 py-3 text-sm text-muted">
              Couldn't load this 3D model.{' '}
              <button type="button" className="link-underline text-fg" onClick={() => { setPhase('idle'); setLibReady(false); setWanted(true) }}>Try again</button>
            </p>
          </div>
        )}

        {/* Controls */}
        {phase === 'ready' && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {anim && (
                <>
                  <button
                    type="button"
                    onClick={onAnimButton}
                    className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-line bg-bg pl-3 pr-4 text-sm font-medium shadow-sm transition-colors duration-150 hover:border-line-strong"
                  >
                    {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} className={atEnd ? 'rotate-180' : ''} />}
                    {animLabel}
                  </button>
                  {(t > 0 || playing) && (
                    <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-bg px-3 py-2 shadow-sm sm:max-w-56">
                      <span className="sr-only">Exploded view position</span>
                      <input
                        type="range"
                        min={0}
                        max={anim.duration}
                        step={0.01}
                        value={t}
                        onChange={(e) => { stop(); seek(Number(e.target.value)) }}
                        aria-valuetext={`${Math.round((t / anim.duration) * 100)}% exploded`}
                        className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--accent)]"
                      />
                      <span className="hidden font-mono text-[11px] tabular-nums text-muted sm:inline">{fmt(t)}</span>
                    </label>
                  )}
                </>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={resetView} className={btn} aria-label="Reset view" title="Reset view">
                <ResetIcon />
              </button>
              <button type="button" onClick={toggleFull} className={btn} aria-label={isFull ? 'Exit full screen' : 'Full screen'} title={isFull ? 'Exit full screen' : 'Full screen'}>
                {isFull ? <ExitFullscreenIcon /> : <FullscreenIcon />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
