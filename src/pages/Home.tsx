import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { useFilter } from '../components/FilterTabs'
import { ArrowDown, ArrowRight } from '../components/Icons'
import { ModelViewer } from '../components/ModelViewer'
import { ProjectCard } from '../components/ProjectCard'
import { site } from '../content/site'
import { asset } from '../lib/asset'
import { getProjects, getRecentUpdates } from '../lib/data'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { useTitle } from '../lib/useTitle'

const headings = { all: 'Projects', physical: 'Physical projects', digital: 'Digital projects' }

// The project featured beside your name: real projects before the sample,
// in-progress ones first, then whichever has the most recent build-log entry
// (or start date). If it's the hero model's project, show the 3D model;
// otherwise show that project's cover photo.
async function getFeaturedProject() {
  const [projects, updates] = await Promise.all([getProjects(), getRecentUpdates(50)])
  let pool = projects.filter((p) => !p.sample)
  if (!pool.length) pool = projects
  const active = pool.filter((p) => p.status === 'in progress')
  if (active.length) pool = active
  const lastActivity = (p: (typeof projects)[number]) => updates.find((u) => u.project_slug === p.slug)?.date ?? p.start_date ?? ''
  // A project with a build log beats one that has none yet, then the most recent activity wins.
  const hasLog = (p: (typeof projects)[number]) => (updates.some((u) => u.project_slug === p.slug) ? 1 : 0)
  return pool.slice().sort((a, b) => hasLog(b) - hasLog(a) || lastActivity(b).localeCompare(lastActivity(a)))[0] ?? null
}

// Entrance: on the first visit to the home page in this page load, the hero
// choreographs in over ~1s (name rises word by word, then intro, buttons and the
// project picture). Not on later visits within the session, never under reduced motion.
let introPlayed = false
const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

function useIntro() {
  const [playing, setPlaying] = useState(() => !introPlayed && !prefersReducedMotion())
  useEffect(() => {
    introPlayed = true
    if (!playing) return
    const t = setTimeout(() => setPlaying(false), 1900) // drop the classes once everything has landed
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return playing
}
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function Hero() {
  const intro = useIntro()
  const m = site.heroModel
  const featuredState = useAsync(getFeaturedProject, [])
  const featured = featuredState.status === 'ready' ? featuredState.data : null
  const showModel = !featured || featured.slug === m.projectSlug
  const toWork = () => document.getElementById('work')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  return (
    <section aria-labelledby="hero-name" className={intro ? 'intro' : undefined}>
      <Container className="grid items-center gap-10 pb-20 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 lg:pb-28 lg:pt-20">
        <div>
          <p className="intro-item lead text-muted" style={delay(0)}>{site.greeting}</p>
          <h1 id="hero-name" style={{ viewTransitionName: 'site-name' }} className="name-display mt-1 text-5xl sm:text-6xl lg:text-7xl">
            <Link to="/about" viewTransition className="name-link">
              {site.name.split(' ').map((word, i, words) => (
                <span key={i}>
                  <span className="intro-mask">
                    <span className="intro-word" style={delay(110 + i * 90)}>{word}</span>
                  </span>
                  {i < words.length - 1 && ' '}
                </span>
              ))}
            </Link>
          </h1>
          <p className="intro-item intro-serif mt-6 max-w-xl text-fg/80" style={delay(420)}>{site.intro}</p>
          <div className="intro-item mt-9 flex flex-wrap gap-3" style={delay(540)}>
            <button type="button" onClick={toWork} className="btn-primary pop">
              See my projects <ArrowDown width={16} height={16} />
            </button>
            <Link to="/about" className="btn-secondary pop">About me</Link>
          </div>
        </div>

        <figure>
          <h2 className="intro-item title-display mb-4 px-1 text-2xl sm:text-3xl" style={delay(240)}>
            {!featured || featured.status === 'in progress' ? "What I'm building now" : 'My latest build'}
          </h2>
          <div className="intro-stage" style={delay(300)}>
          {showModel ? (
            <ModelViewer
              src={asset(m.src)}
              poster={m.poster ? asset(m.poster) : undefined}
              alt={m.alt}
              load="idle"
              variant="stage"
              stageClassName="aspect-[5/4] sm:aspect-[16/11] lg:aspect-[5/4]"
            />
          ) : (
            <Link to={`/projects/${featured.slug}`} className="block overflow-hidden rounded-3xl bg-surface">
              <img
                src={featured.cover_image}
                alt={featured.cover_alt}
                decoding="async"
                className="aspect-[5/4] w-full object-cover sm:aspect-[16/11] lg:aspect-[5/4]"
              />
            </Link>
          )}
          </div>
          <figcaption style={delay(720)} className="intro-item mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-muted">
            <span>
              <Link to={`/projects/${featured ? featured.slug : m.projectSlug}`} className="font-medium text-fg hover:underline hover:decoration-accent hover:underline-offset-4">{featured ? featured.title : m.label}</Link>
              <span className="mx-2" aria-hidden>·</span>
              {showModel ? 'Drag to rotate, pinch to zoom' : 'Latest project'}
            </span>
            {showModel && m.placeholder && (
              <span className="rounded-full border border-dashed border-line-strong px-2.5 py-0.5 text-xs">Placeholder model</span>
            )}
          </figcaption>
          <Link to={`/projects/${featured ? featured.slug : m.projectSlug}`} style={delay(800)} className="intro-item btn-secondary pop mt-5 inline-flex items-center gap-2">
            Learn more about this project <ArrowRight width={16} height={16} />
          </Link>
        </figure>
      </Container>
    </section>
  )
}

function LatestUpdates() {
  const state = useAsync(() => getRecentUpdates(4), [])
  if (state.status !== 'ready' || state.data.length === 0) return null
  return (
    <section aria-labelledby="latest-heading" className="mt-28">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <div>
          <h2 id="latest-heading" className="title-display text-3xl sm:text-4xl">Latest from the build log</h2>
          <p className="mt-3 text-muted">Dated progress updates, newest first.</p>
        </div>
      </div>
      <ul className="border-t border-line">
        {state.data.map((u) => (
          <li key={u.id} className="border-b border-line">
            <Link
              to={`/projects/${u.project_slug}#update-${u.id}`}
              className="group grid gap-1 py-5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
            >
              <time dateTime={u.date} className="data text-muted">{formatDate(u.date)}</time>
              <span>
                <span className="text-lg font-medium group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">{u.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{u.project_title}</span>
              </span>
              <ArrowRight aria-hidden className="hidden text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home() {
  useTitle()
  const active = useFilter()
  const state = useAsync(() => getProjects(), [])
  const all = state.status === 'ready' ? state.data : []
  const shown = active === 'all' ? all : all.filter((p) => p.type === active)

  return (
    <>
      <Hero />
      <Container>
        <section id="work" aria-labelledby="work-heading" className="scroll-mt-28 border-t border-line pt-16 sm:pt-20">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <h2 id="work-heading" className="title-display text-3xl sm:text-4xl">{headings[active]}</h2>
              <p className="mt-3 text-muted">Physical builds and digital projects, each with its own dated build log.</p>
            </div>
            {state.status === 'ready' && (
              <span className="data shrink-0 text-muted">{shown.length} {shown.length === 1 ? 'project' : 'projects'}</span>
            )}
          </div>

          {state.status === 'error' && <p className="text-muted">Couldn't load projects.</p>}
          {state.status === 'ready' && shown.length === 0 && <p className="text-muted">Nothing here yet.</p>}
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
            {shown.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </section>

        <LatestUpdates />
      </Container>
    </>
  )
}
