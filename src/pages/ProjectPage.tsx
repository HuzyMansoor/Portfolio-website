import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { SampleBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { Chips } from '../components/Chips'
import { Container } from '../components/Container'
import { ArrowLeft, ArrowRight } from '../components/Icons'
import { Journey } from '../components/Journey'
import { LinkButtons } from '../components/LinkButtons'
import { PageRail, type RailItem } from '../components/PageRail'
import { SpecsTable } from '../components/SpecsTable'
import { Timeline } from '../components/Timeline'
import { daysBetween, formatDate, isISODate, todayISO } from '../lib/format'
import { useTitle } from '../lib/useTitle'
import { getProjectBySlug, getProjects, getUpdatesForProject } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import type { Project } from '../types'
import { NotFound } from './NotFound'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} id={id} className="scroll-mt-28">
      <h2 id={`${id}-h`} className="title-display mb-5 text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  )
}

function SideBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="label mb-3">{title}</h3>
      {children}
    </section>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-1.5 text-fg">{children}</dd>
    </div>
  )
}

/** "7 months" / "3 weeks" / "5 days" between two ISO dates. */
function duration(from: string, to: string) {
  const d = Math.max(0, daysBetween(from, to))
  if (d >= 60) return `${Math.round(d / 30.44)} months`
  if (d >= 14) return `${Math.round(d / 7)} weeks`
  return `${d} ${d === 1 ? 'day' : 'days'}`
}

function NextProject({ current }: { current: Project }) {
  const state = useAsync(() => getProjects(), [])
  if (state.status !== 'ready') return null
  const list = state.data.filter((p) => !p.sample || current.sample)
  if (list.length < 2) return null
  const i = list.findIndex((p) => p.id === current.id)
  const next = list[(i + 1) % list.length]
  return (
    <section aria-label="Next project" className="mt-28 border-t border-line pt-12">
      <p className="label">Next project</p>
      <Link to={`/projects/${next.slug}`} className="next-card group mt-4">
        <div className="min-w-0">
          <h2 className="title-display text-3xl sm:text-5xl">{next.title}</h2>
          <p className="mt-3 line-clamp-2 max-w-xl text-muted">{next.tagline}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
            Read the build log
            <ArrowRight width={15} height={15} className="transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
        <div className="hidden aspect-[4/3] w-56 shrink-0 overflow-hidden rounded-xl border border-line bg-surface sm:block">
          <img src={next.cover_image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-[600ms] group-hover:scale-[1.04]" />
        </div>
      </Link>
    </section>
  )
}

export function ProjectPage() {
  const { slug = '' } = useParams()
  const { hash } = useLocation()
  const state = useAsync(async () => {
    const project = await getProjectBySlug(slug)
    const updates = project ? await getUpdatesForProject(project.id) : []
    return { project, updates }
  }, [slug])
  useTitle(state.status === 'ready' ? (state.data.project?.title ?? 'Not found') : undefined)

  // Links like /projects/go-kart#update-123 (from the home page) jump to that entry once loaded.
  useEffect(() => {
    if (state.status !== 'ready' || !hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' })
  }, [state.status, hash])

  if (state.status === 'loading') return <Container className="py-24" />
  if (state.status === 'error') {
    return <Container className="py-24 text-muted">Couldn't load this project.</Container>
  }
  const { project: p, updates } = state.data
  if (!p) return <NotFound />
  const last = updates[0]
  const hasSpecs = p.type === 'physical' && !!p.specs?.length
  const hasStack = p.type === 'digital' && !!p.tech_stack?.length
  const ongoing = p.status === 'in progress'
  const since = isISODate(p.start_date) ? duration(p.start_date, ongoing ? todayISO() : (last?.date ?? todayISO())) : null

  const rail: RailItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'role', label: 'My role' },
    ...(hasSpecs || hasStack ? [{ id: 'details', label: hasSpecs ? 'Specifications' : 'Tech stack' }] : []),
    { id: 'log', label: 'Build log' },
    ...updates.map((u) => ({ id: `update-${u.id}`, label: u.title, date: u.date })),
  ]

  return (
    <Container>
      <article>
        <div className="pt-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors duration-150 hover:text-fg">
            <ArrowLeft width={15} height={15} /> All projects
          </Link>
        </div>

        <header className="max-w-3xl pb-10 pt-10 sm:pt-14">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={p.type} />
            <StatusBadge status={p.status} />
            {p.sample && <SampleBadge />}
          </div>
          <h1 className="title-display mt-6 text-[clamp(2.5rem,7vw,4.5rem)]">{p.title}</h1>
          <p className="lead mt-5 text-muted">{p.tagline}</p>
        </header>

        <div className="overflow-hidden rounded-[1.25rem] border border-line bg-surface">
          <img src={p.cover_image} alt={p.cover_alt} fetchPriority="high" className="aspect-[16/9] w-full object-cover sm:aspect-[2.2/1]" />
        </div>

        {/* At a glance: facts and the clickable progress line */}
        <div className="mt-8 rounded-[1.25rem] border border-line p-5 sm:p-7">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
            <Fact label="Status">{p.status[0].toUpperCase() + p.status.slice(1)}</Fact>
            <Fact label="Type">{p.type === 'physical' ? 'Physical build' : 'Digital'}</Fact>
            <Fact label="Started">
              <time dateTime={p.start_date} className="data">{formatDate(p.start_date)}</time>
              {since && <span className="block text-sm text-muted">{ongoing ? `${since} so far` : `${since} long`}</span>}
            </Fact>
            <Fact label="Build log">
              <span className="data">{updates.length} {updates.length === 1 ? 'entry' : 'entries'}</span>
              {last && <span className="block text-sm text-muted">Latest <time dateTime={last.date}>{formatDate(last.date)}</time></span>}
            </Fact>
          </dl>
          <div className="mt-7 border-t border-line pt-6">
            <p className="label mb-4">
              Timeline{updates.length > 0 && <span className="hidden sm:inline"> · tap a dot to jump to that entry</span>}
            </p>
            <Journey start={p.start_date} entries={updates} status={p.status} variant="full" />
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[11.5rem_minmax(0,1fr)] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <PageRail items={rail} />
          </div>

          <div className="min-w-0">
            <div className="grid gap-14 xl:grid-cols-[minmax(0,1fr)_17.5rem] xl:gap-14">
              <div className="space-y-14">
                <Section id="overview" title="Overview">
                  <p className="max-w-prose text-[17px] leading-[1.75]">{p.summary}</p>
                </Section>
                <Section id="role" title="My role">
                  <p className="max-w-prose text-[17px] leading-[1.75]">{p.my_role}</p>
                  {p.my_contributions.length > 0 && (
                    <ul className="mt-6 max-w-prose space-y-3">
                      {p.my_contributions.map((c) => (
                        <li key={c} className="relative pl-6 leading-relaxed before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-accent">
                          {c}
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
              </div>

              <aside id={hasSpecs || hasStack ? 'details' : undefined} className="scroll-mt-28 space-y-9 self-start">
                {hasSpecs && (
                  <SideBlock title="Specifications">
                    <div className="rounded-2xl border border-line bg-surface/50 px-5 py-1">
                      <SpecsTable specs={p.specs!} />
                    </div>
                  </SideBlock>
                )}
                {hasStack && (
                  <SideBlock title="Tech stack">
                    <Chips items={p.tech_stack!} label="Tech stack" />
                  </SideBlock>
                )}
                {p.external_links.length > 0 && (
                  <SideBlock title="Links">
                    <LinkButtons links={p.external_links} />
                  </SideBlock>
                )}
                {p.tags.length > 0 && (
                  <SideBlock title="Tags">
                    <Chips items={p.tags} label="Tags" />
                  </SideBlock>
                )}
              </aside>
            </div>

            <section id="log" aria-labelledby="log-heading" className="mt-24 scroll-mt-28 border-t border-line pt-14">
              <div className="mb-12 max-w-3xl">
                <p className="eyebrow">
                  <span aria-hidden className="eyebrow-rule !ml-0" />
                  {updates.length} dated {updates.length === 1 ? 'entry' : 'entries'}, newest first
                </p>
                <h2 id="log-heading" className="title-display mt-4 text-3xl sm:text-4xl">Build log</h2>
              </div>
              <Timeline updates={updates} />
            </section>

            <NextProject current={p} />
          </div>
        </div>
      </article>
    </Container>
  )
}
