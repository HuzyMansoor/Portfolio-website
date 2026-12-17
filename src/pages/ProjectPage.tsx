import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { SampleBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { Chips } from '../components/Chips'
import { Container } from '../components/Container'
import { ArrowDown, ArrowLeft } from '../components/Icons'
import { LinkButtons } from '../components/LinkButtons'
import { SpecsTable } from '../components/SpecsTable'
import { Timeline } from '../components/Timeline'
import { formatDate } from '../lib/format'
import { useTitle } from '../lib/useTitle'
import { getProjectBySlug, getUpdatesForProject } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import { NotFound } from './NotFound'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="title-display mb-5 text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  )
}

function SideBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="label mb-3">{title}</h2>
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
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <h1 className="title-display text-4xl sm:text-6xl">{p.title}</h1>
            <button
              type="button"
              onClick={() => document.getElementById('log-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="btn-secondary pop shrink-0"
            >
              Go to log <ArrowDown width={16} height={16} />
            </button>
          </div>
          <p className="lead mt-5 text-muted">{p.tagline}</p>
        </header>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <img src={p.cover_image} alt={p.cover_alt} fetchPriority="high" className="aspect-[16/9] w-full object-cover sm:aspect-[2/1]" />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-b border-line pb-8 sm:grid-cols-4">
          <Fact label="Status">{p.status[0].toUpperCase() + p.status.slice(1)}</Fact>
          <Fact label="Type">{p.type === 'physical' ? 'Physical build' : 'Digital'}</Fact>
          <Fact label="Started"><time dateTime={p.start_date} className="data">{formatDate(p.start_date)}</time></Fact>
          <Fact label="Build log">
            <span className="data">{updates.length} {updates.length === 1 ? 'entry' : 'entries'}</span>
            {last && <span className="block text-sm text-muted">Latest <time dateTime={last.date}>{formatDate(last.date)}</time></span>}
          </Fact>
        </dl>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
          <div className="space-y-14">
            <Section title="Overview">
              <p className="max-w-prose text-[17px] leading-[1.75]">{p.summary}</p>
            </Section>
            <Section title="My role">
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

          <aside className="space-y-10 self-start lg:sticky lg:top-24">
            {p.type === 'physical' && p.specs && p.specs.length > 0 && (
              <SideBlock title="Specifications">
                <div className="rounded-2xl border border-line px-5 py-1">
                  <SpecsTable specs={p.specs} />
                </div>
              </SideBlock>
            )}
            {p.type === 'digital' && p.tech_stack && p.tech_stack.length > 0 && (
              <SideBlock title="Tech stack">
                <Chips items={p.tech_stack} label="Tech stack" />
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

        <section aria-labelledby="log-heading" className="mt-28 border-t border-line pt-16">
          <div className="mb-14 max-w-3xl">
            <h2 id="log-heading" className="title-display scroll-mt-24 text-3xl sm:text-4xl">Build log</h2>
            <p className="mt-3 text-muted">
              {updates.length} dated {updates.length === 1 ? 'entry' : 'entries'}, newest first.
            </p>
          </div>
          <Timeline updates={updates} />
        </section>
      </article>
    </Container>
  )
}
