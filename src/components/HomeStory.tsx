// The home page's opening story. Each part appears as it scrolls into view:
//   1. "Welcome, my name is Huzayfah"
//   2. the intro, typed out like a typewriter
//   3. the projects you're working on now (the 3D model for the hero project,
//      floating 3D cards for digital projects)
//   4. "Explore my latest projects, or contact Huzy?" with two buttons
//
// On the first visit in a page load the page also scrolls itself through the story
// (the "tour"). The moment the visitor scrolls, swipes, clicks or presses a key, the
// tour stops and they go at their own pace. The pill in the corner pauses, resumes
// or replays it. With "reduce motion" on, everything is shown at once: no tour, no
// typing, no 3D movement.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../content/site'
import { asset } from '../lib/asset'
import { getProjects, getRecentUpdates, getUpdatesForProject } from '../lib/data'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import type { Project, RecentUpdate } from '../types'
import { StatusBadge, TypeBadge } from './Badges'
import { Container } from './Container'
import { ArrowDown, ArrowRight, PauseIcon, PlayIcon, ResetIcon } from './Icons'
import { KartSketch } from './KartSketch'
import { ModelViewer } from './ModelViewer'

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const scrollToWork = () =>
  document.getElementById('work')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })

// ---------- which projects to show ----------
type Picture = { url: string; alt: string }
type Latest = { project: Project; pictures: Picture[] }

/** Up to 3 real projects: in progress first, then ones with a build log, then the most recent activity. */
async function getLatest(): Promise<Latest[]> {
  const [projects, updates] = await Promise.all([getProjects(), getRecentUpdates(50)])
  let pool = projects.filter((p) => !p.sample)
  if (!pool.length) pool = projects
  const last = (p: Project) => updates.find((u) => u.project_slug === p.slug)?.date ?? p.start_date ?? ''
  const hasLog = (p: Project) => (updates.some((u) => u.project_slug === p.slug) ? 1 : 0)
  const active = (p: Project) => (p.status === 'in progress' ? 1 : 0)
  const picked = pool
    .slice()
    .sort((a, b) => active(b) - active(a) || hasLog(b) - hasLog(a) || last(b).localeCompare(last(a)))
    .slice(0, 3)
  return Promise.all(
    picked.map(async (project) => {
      if (project.type !== 'digital') return { project, pictures: [] }
      // Digital projects: photos from the build log become extra floating cards.
      const ups = await getUpdatesForProject(project.id).catch(() => [])
      const pictures = ups
        .flatMap((u) => u.media)
        .filter((m) => m.type === 'image')
        .slice(0, 2)
        .map((m) => ({ url: m.url, alt: m.alt ?? m.caption ?? '' }))
      return { project, pictures }
    }),
  )
}

// ---------- reveal on scroll ----------
/** Adds `is-in` to every [data-reveal] inside root once it scrolls into view. */
function useReveal(root: RefObject<HTMLElement | null>, deps: unknown[]) {
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    el.querySelectorAll('[data-reveal]:not(.is-in)').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}

// ---------- welcome line ----------
/** When each part of the welcome line starts (ms after load). The tour waits for all of it. */
const WELCOME = { welcome: 200, myNameIs: 1300, name: 2200, underline: 3200, cue: 3800, tourStart: 5000 }

/** Splits text into letters that each fade, rise and un-blur in turn. Words never break mid-word. */
function Letters({ text, start, step }: { text: string; start: number; step: number }) {
  let i = 0
  return (
    <>
      {text.split(' ').map((word, w, words) => (
        <span key={w}>
          <span className="lt-word">
            {Array.from(word).map((ch) => (
              <span key={i} className="lt" style={delay(start + step * i++)}>{ch}</span>
            ))}
          </span>
          {w < words.length - 1 && (i++, ' ')}
        </span>
      ))}
    </>
  )
}

// ---------- typewriter ----------
/** Types `text` once it's on screen. Tap to finish; scrolling past finishes it too. */
function Typewriter({ text, animate, onDone, className }: { text: string; animate: boolean; onDone: () => void; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [n, setN] = useState(animate ? 0 : text.length)
  const state = useRef<'idle' | 'typing' | 'done'>(animate ? 'idle' : 'done')
  const done = n >= text.length
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const finish = useCallback(() => { state.current = 'done'; setN(text.length) }, [text.length])
  useEffect(() => { if (done) { state.current = 'done'; doneRef.current() } }, [done])

  const start = useCallback(() => {
    if (state.current !== 'idle') return
    state.current = 'typing'
    let i = 0
    let next = performance.now()
    const pause = (c: string) => (c === ',' ? 260 : c === '.' || c === '?' || c === '!' ? 560 : 0)
    const tick = (now: number) => {
      if (state.current !== 'typing') return
      while (now >= next && i < text.length) {
        i += 1
        next += 45 + pause(text[i - 1])
      }
      setN(i)
      if (i < text.length) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [text])

  // Start when mostly visible; jump to the end if it leaves the screen while typing.
  useEffect(() => {
    const el = ref.current
    if (!el || !animate || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) start()
        else if (!e.isIntersecting && state.current === 'typing') finish()
      },
      { threshold: [0, 0.6] },
    )
    io.observe(el)
    return () => { io.disconnect(); if (state.current === 'typing') state.current = 'idle' }
  }, [animate, start, finish])

  return (
    <p ref={ref} className={className} onClick={finish}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="tw-stack">
        <span className="tw-ghost">{text}</span>
        <span>
          {text.slice(0, n)}
          {animate && <span className={`tw-caret${done ? ' is-done' : ''}`} />}
        </span>
      </span>
    </p>
  )
}

// ---------- floating 3D cards (digital projects) ----------
/** Sets --p on el: -1 when it's below the screen centre, 0 at the centre, 1 above. */
function useScrollProgress(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)))
      el.style.setProperty('--p', p.toFixed(3))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [enabled]) // eslint-disable-line react-hooks/exhaustive-deps
}

function FloatingCards({ project, pictures, animate }: Latest & { animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollProgress(ref, animate)
  // Once the cards have flown in, drop the staggered delays so scrolling feels direct.
  // (Classes are added directly: a React re-render would otherwise wipe `is-in`.)
  useEffect(() => {
    const el = ref.current
    if (!el || !animate) return
    let timer = 0
    const mo = new MutationObserver(() => {
      if (el.classList.contains('is-in')) {
        timer = window.setTimeout(() => el.classList.add('is-live'), 1500)
        mo.disconnect()
      }
    })
    mo.observe(el, { attributes: true, attributeFilter: ['class'] })
    return () => { mo.disconnect(); clearTimeout(timer) }
  }, [animate])

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (!animate || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
    e.currentTarget.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
  }
  const untilt = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--mx', '0')
    e.currentTarget.style.setProperty('--my', '0')
  }

  const picture = (p: Picture) => <img src={p.url} alt={p.alt} loading="lazy" decoding="async" className="size-full object-cover" />
  const left: ReactNode = pictures[0] ? picture(pictures[0]) : (
    <div className="flex size-full flex-col gap-3 p-[7%]">
      <span className="data text-muted">Built with</span>
      <ul className="flex max-w-[70%] flex-wrap gap-1.5">
        {(project.tech_stack ?? []).slice(0, 6).map((t) => (
          <li key={t} className="rounded-full border border-line-strong px-2.5 py-0.5 text-[clamp(0.65rem,1.4vw,0.8rem)]">{t}</li>
        ))}
      </ul>
    </div>
  )
  const right: ReactNode = pictures[1] ? picture(pictures[1]) : (
    <div className="flex size-full flex-col items-end justify-end gap-3 p-[7%] text-right">
      <StatusBadge status={project.status} />
      <div>
        <p className="title-display text-[clamp(1.1rem,2.6vw,1.6rem)] leading-tight">{project.title}</p>
        {project.start_date && <p className="data mt-1 text-muted">Started {formatDate(project.start_date)}</p>}
      </div>
    </div>
  )

  return (
    <div
      ref={ref}
      data-reveal
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className="fc"
    >
      <div className="fc-scene">
        <div className="fc-card fc-left" style={delay(0)}><div className="fc-face fc-surface">{left}</div></div>
        <div className="fc-card fc-right" style={delay(140)}><div className="fc-face fc-surface">{right}</div></div>
        <div className="fc-card fc-front" style={delay(280)}>
          <div className="fc-face">
            <img src={project.cover_image} alt={project.cover_alt} decoding="async" className="size-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- one project in "What I'm working on" ----------
function ProjectStop({ item, flip, animate }: { item: Latest; flip: boolean; animate: boolean }) {
  const { project } = item
  const m = site.heroModel
  const hasModel = project.slug === m.projectSlug
  const href = `/projects/${project.slug}`

  let visual: ReactNode
  if (hasModel) {
    visual = (
      <div data-reveal className="reveal-up">
        <ModelViewer
          src={asset(m.src)}
          poster={m.poster ? asset(m.poster) : undefined}
          alt={m.alt}
          load="visible"
          variant="stage"
          stageClassName="aspect-[5/4] sm:aspect-[16/11] lg:aspect-[5/4]"
        />
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-muted">
          <span>Drag to rotate, pinch to zoom</span>
          {m.placeholder && <span className="rounded-full border border-dashed border-line-strong px-2.5 py-0.5 text-xs">Placeholder model</span>}
        </p>
      </div>
    )
  } else if (project.type === 'digital') {
    visual = <FloatingCards {...item} animate={animate} />
  } else {
    visual = (
      <Link data-reveal to={href} tabIndex={-1} aria-hidden className="reveal-up block overflow-hidden rounded-3xl border border-line bg-surface">
        <img src={project.cover_image} alt="" decoding="async" className="aspect-[5/4] w-full object-cover" />
      </Link>
    )
  }

  return (
    <article data-stop data-dwell="2800" className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
      <div className={flip ? 'lg:order-2' : undefined}>{visual}</div>
      <div data-reveal className="reveal-up" style={delay(180)}>
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={project.type} />
          <StatusBadge status={project.status} />
        </div>
        <h3 className="title-display mt-4 text-3xl sm:text-4xl">
          <Link to={href} className="hover:underline hover:decoration-accent hover:decoration-2 hover:underline-offset-[6px]">{project.title}</Link>
        </h3>
        <p className="intro-serif mt-4 max-w-lg text-fg/80">{project.tagline}</p>
        <Link to={href} className="btn-secondary pop mt-7 inline-flex items-center gap-2">
          Learn more about this project <ArrowRight width={16} height={16} />
        </Link>
      </div>
    </article>
  )
}

// ---------- the automatic tour ----------
type TourState = 'waiting' | 'playing' | 'paused' | 'done'
// The intro (welcome, typing, reveals and the tour) plays once per visit: the first time
// the home page is shown in this browser tab. Coming back to it later, by clicking your
// name, pressing Back or reloading, shows the finished page straight away.
const PLAYED_KEY = 'home-intro-played'
let introPlayedHere = false
function introAlreadyPlayed() {
  if (introPlayedHere) return true
  try { return sessionStorage.getItem(PLAYED_KEY) === '1' } catch { return false }
}
function markIntroPlayed() {
  introPlayedHere = true
  try { sessionStorage.setItem(PLAYED_KEY, '1') } catch { /* storage blocked: once per page load instead */ }
}

function useTour(root: RefObject<HTMLElement | null>, typed: RefObject<Promise<void> | null>, enabled: boolean) {
  const [state, setState] = useState<TourState>('waiting')
  const token = useRef({ cancelled: false })

  const stopTour = useCallback((next: TourState = 'paused') => {
    token.current.cancelled = true
    setState((s) => (s === 'playing' || s === 'waiting' ? next : s))
  }, [])

  const run = useCallback(async (fromTop: boolean) => {
    const el = root.current
    if (!el) return
    token.current.cancelled = true
    const t = { cancelled: false }
    token.current = t
    setState('playing')

    const header = () => (document.querySelector('header') as HTMLElement | null)?.offsetHeight ?? 64
    const maxY = () => document.documentElement.scrollHeight - window.innerHeight
    const targetY = (stop: HTMLElement) => {
      const r = stop.getBoundingClientRect()
      const top = r.top + window.scrollY
      const avail = window.innerHeight - header()
      const y = r.height < avail ? top - header() - (avail - r.height) / 2 : top - header() - 24
      return Math.max(0, Math.min(maxY(), y))
    }
    const scrollTo = (y: number) =>
      new Promise<boolean>((resolve) => {
        const from = window.scrollY
        const dist = y - from
        const ms = Math.max(900, Math.min(1900, Math.abs(dist) * 1.3))
        const start = performance.now()
        const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
        const step = (now: number) => {
          if (t.cancelled) return resolve(false)
          const k = Math.min(1, (now - start) / ms)
          window.scrollTo({ top: from + dist * ease(k), behavior: 'instant' })
          if (k < 1) requestAnimationFrame(step)
          else resolve(true)
        }
        requestAnimationFrame(step)
      })
    const sleep = (ms: number) =>
      new Promise<boolean>((resolve) => {
        const end = performance.now() + ms
        const check = () => (t.cancelled ? resolve(false) : performance.now() >= end ? resolve(true) : setTimeout(check, 80))
        check()
      })

    if (fromTop && !(await scrollTo(0))) return
    const stops = Array.from(el.querySelectorAll<HTMLElement>('[data-stop]'))
    let first = fromTop ? 0 : stops.findIndex((s) => targetY(s) > window.scrollY + 40)
    if (first < 0) {
      // Already past the last stop: start again from the top.
      if (!(await scrollTo(0))) return
      first = 0
    }
    for (let i = first; i < stops.length; i++) {
      if (!(await scrollTo(targetY(stops[i])))) return
      if (stops[i].dataset.stop === 'typewriter') {
        await Promise.race([typed.current, sleep(25000)])
        if (t.cancelled || !(await sleep(1400))) return
      } else if (i < stops.length - 1 && !(await sleep(Number(stops[i].dataset.dwell ?? 2000)))) return
    }
    if (!t.cancelled) setState('done')
  }, [root, typed])

  // Start automatically on the first visit, if the visitor is at the top and hasn't touched anything.
  useEffect(() => {
    if (!enabled || window.scrollY > 40 || window.location.hash) {
      setState('paused')
      return
    }
    const timer = setTimeout(() => { if (!token.current.cancelled) run(false) }, WELCOME.tourStart)
    return () => clearTimeout(timer)
  }, [enabled, run])

  // Any sign of the visitor taking over stops the tour.
  useEffect(() => {
    if (state !== 'playing' && state !== 'waiting') return
    const takeOver = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-tour-control]')) return
      stopTour()
    }
    const opts = { passive: true, capture: true } as const
    const kinds = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
    kinds.forEach((k) => window.addEventListener(k, takeOver, opts))
    return () => kinds.forEach((k) => window.removeEventListener(k, takeOver, opts))
  }, [state, stopTour])

  useEffect(() => () => { token.current.cancelled = true }, [])

  return { state, play: () => run(state === 'done'), pause: () => stopTour() }
}

function TourControl({ state, play, pause, visible }: { state: TourState; play: () => void; pause: () => void; visible: boolean }) {
  const playing = state === 'playing' || state === 'waiting'
  const label = playing ? 'Pause auto-scroll' : state === 'done' ? 'Replay intro' : 'Auto-scroll'
  const Icon = playing ? PauseIcon : state === 'done' ? ResetIcon : PlayIcon
  return (
    <div data-tour-control className={`tour-control${visible ? ' is-visible' : ''}`}>
      <button
        type="button"
        onClick={playing ? pause : play}
        aria-label={label}
        title={label}
        className="pop inline-flex size-9 items-center justify-center rounded-full border border-line-strong bg-bg text-muted shadow-sm hover:text-fg"
      >
        <Icon width={14} height={14} />
      </button>
    </div>
  )
}

// ---------- the story ----------
// ---------- "now building" line: the newest build-log entry ----------
function NowLine({ entry, className = '' }: { entry: RecentUpdate; className?: string }) {
  return (
    <Link to={`/projects/${entry.project_slug}#update-${entry.id}`} className={`now-line group ${className}`}>
      <span className="now-dot" aria-hidden />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-fg">
          Now building: {entry.project_title}
        </span>
        <span className="block text-sm text-muted">
          Latest entry: <span className="group-hover:text-fg">{entry.title}</span>,{' '}
          <span className="whitespace-nowrap">
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            <ArrowRight width={13} height={13} className="ml-1 inline align-[-2px] transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
    </Link>
  )
}

export function HomeStory() {
  const root = useRef<HTMLDivElement>(null)
  // motion: the visitor allows animation. intro: this is the first showing in this visit.
  const [motion] = useState(() => !reducedMotion())
  const [intro] = useState(() => motion && !introAlreadyPlayed())
  const animate = motion
  const latest = useAsync(getLatest, [])
  const items = latest.status === 'ready' ? latest.data : []
  const newest = useAsync(() => getRecentUpdates(1), [])
  const nowEntry = newest.status === 'ready' ? newest.data[0] : undefined

  // Resolves when the typewriter has finished, so the tour waits for it.
  const typedResolve = useRef<() => void>(() => {})
  const typed = useRef<Promise<void> | null>(null)
  if (!typed.current) typed.current = new Promise((r) => { typedResolve.current = r })

  useReveal(root, [items.length])
  const tour = useTour(root, typed, intro)
  useEffect(() => { if (intro) markIntroPlayed() }, [intro])

  // Show the tour button only while the story is on screen.
  const [inStory, setInStory] = useState(true)
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInStory(e.isIntersecting), { rootMargin: '0px 0px -40% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const firstName = site.name.split(' ')[0]

  return (
    <div ref={root} className={intro ? 'story story-motion' : 'story'}>
      {/* 1. Welcome: letter by letter, slowly. "Welcome," then "my name is", then the name and an underline. */}
      <Container>
        <section aria-labelledby="hero-name" className="relative flex min-h-[calc(100svh-7rem)] flex-col justify-center py-16 sm:min-h-[calc(100svh-4.5rem)]">
          <h1 id="hero-name" data-reveal className="story-words name-display relative z-[1] text-[clamp(3rem,10vw,7.5rem)] leading-[1.08]">
            <span className="sr-only">Welcome, my name is </span>
            <span aria-hidden>
              <Letters text="Welcome," start={WELCOME.welcome} step={50} />
              <br />
              <Letters text="my name is" start={WELCOME.myNameIs} step={40} />{' '}
            </span>
            <Link to="/about" viewTransition aria-label={firstName} style={{ viewTransitionName: 'site-name' }} className="name-link text-accent">
              <span aria-hidden className="lt-name" style={{ '--sweep': `${WELCOME.underline}ms` } as CSSProperties}>
                <Letters text={firstName} start={WELCOME.name} step={60} />
              </span>
            </Link>
          </h1>
          {nowEntry && (
            <div data-reveal className="reveal-up mt-10 lg:hidden" style={delay(WELCOME.cue)}>
              <NowLine entry={nowEntry} />
            </div>
          )}
          <div data-reveal className="reveal-up mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted lg:mt-14" style={delay(WELCOME.cue)}>
            <span className="inline-flex items-center gap-3">
              <span aria-hidden className="scroll-cue" />
              Scroll to explore
            </span>
            <button type="button" onClick={scrollToWork} className="underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-accent">
              Skip to projects
            </button>
          </div>

          {/* The kart, drawn in line while the welcome plays (desktop only). */}
          <div className="welcome-art pointer-events-none absolute bottom-[9%] right-0 hidden w-[min(40%,29rem)] lg:block">
            <KartSketch draw={intro} start={900} />
            {nowEntry && (
              <div data-reveal className="reveal-up pointer-events-auto mt-6 flex justify-end" style={delay(WELCOME.cue + 300)}>
                <NowLine entry={nowEntry} />
              </div>
            )}
          </div>
        </section>

        {/* 2. Intro, typed */}
        <section data-stop="typewriter" aria-label="About me" className="flex min-h-[70svh] items-center py-16">
          <Typewriter
            text={site.intro}
            animate={intro}
            onDone={() => typedResolve.current()}
            className="intro-serif max-w-4xl text-[clamp(1.6rem,3.6vw,2.6rem)] !leading-[1.4] text-fg"
          />
        </section>

        {/* 3. What I'm working on */}
        {items.length > 0 && (
          <section aria-labelledby="now-heading" className="pt-16">
            <div data-reveal className="reveal-up">
              <p className="eyebrow">
                <span className="eyebrow-num">01</span>
                <span aria-hidden className="eyebrow-rule" />
                Now
              </p>
              <h2 id="now-heading" className="title-display mt-4 text-4xl sm:text-5xl">What I'm working on</h2>
              <p className="mt-3 text-[1.0625rem] text-muted">My latest projects, on the computer and off it.</p>
            </div>
            {items.map((item, i) => (
              <ProjectStop key={item.project.id} item={item} flip={i % 2 === 1} animate={animate} />
            ))}
          </section>
        )}

        {/* 4. The question */}
        <section data-stop="end" aria-labelledby="next-heading" className="flex min-h-[70svh] flex-col items-center justify-center py-24 text-center">
          <h2 id="next-heading" data-reveal className="reveal-up title-display max-w-3xl text-[clamp(2.2rem,6vw,4.5rem)] leading-[1.08]">
            Explore my latest projects, or contact Huzy?
          </h2>
          <div data-reveal className="reveal-up mt-10 flex flex-wrap justify-center gap-3" style={delay(200)}>
            <button type="button" onClick={scrollToWork} className="btn-primary pop">
              See my projects <ArrowDown width={16} height={16} />
            </button>
            <Link to="/reach-out" className="btn-secondary pop inline-flex items-center gap-2">
              Contact Huzy <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </section>
      </Container>

      {animate && <TourControl {...tour} visible={inStory} />}
    </div>
  )
}
