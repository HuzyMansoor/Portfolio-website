import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SampleBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { Chips } from '../components/Chips'
import { Container } from '../components/Container'
import { ArrowLeft } from '../components/Icons'
import { LinkButtons } from '../components/LinkButtons'
import { SpecsTable } from '../components/SpecsTable'
import { Timeline } from '../components/Timeline'
import { useTitle } from '../lib/useTitle'
import { getProjectBySlug, getUpdatesForProject } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import { NotFound } from './NotFound'

function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h2 className="label mb-4">{title}</h2>
      {children}
    </section>
  )
}

export function ProjectPage() {
  const { slug = '' } = useParams()
  const state = useAsync(async () => {
    const project = await getProjectBySlug(slug)
    const updates = project ? await getUpdatesForProject(project.id) : []
    return { project, updates }
  }, [slug])
  useTitle(state.status === 'ready' ? (state.data.project?.title ?? 'Not found') : undefined)

  if (state.status === 'loading') return <Container className="py-24" />
  if (state.status === 'error') {
    return (
      <Container className="py-24 font-mono text-sm text-muted">Couldn't load this project.</Container>
    )
  }
  const { project: p, updates } = state.data
  if (!p) return <NotFound />

  return (
    <>
      <Container>
        <article>
          <div className="pt-8">
            <Link to="/" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors duration-150 hover:text-fg">
              <ArrowLeft width={14} height={14} /> All projects
            </Link>
          </div>

          <header className="pb-10 pt-10 sm:pt-14">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <TypeBadge type={p.type} />
              {p.sample && <SampleBadge />}
              <StatusBadge status={p.status} />
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Started <time dateTime={p.start_date}>{p.start_date}</time>
              </span>
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">{p.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.tagline}</p>
          </header>

          <div className="overflow-hidden rounded-md border border-line bg-surface">
            <img src={p.cover_image} alt={p.cover_alt} fetchPriority="high" className="aspect-[16/9] w-full object-cover sm:aspect-[2/1]" />
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
            <div className="space-y-12">
              <Section title="Overview">
                <p className="max-w-prose text-base leading-relaxed sm:text-[17px]">{p.summary}</p>
              </Section>
              <Section title="My role">
                <p className="max-w-prose leading-relaxed">{p.my_role}</p>
                {p.my_contributions.length > 0 && (
                  <ul className="mt-5 max-w-prose space-y-2.5">
                    {p.my_contributions.map((c) => (
                      <li key={c} className="relative pl-5 leading-relaxed before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-accent">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>

            <aside className="space-y-10 lg:border-l lg:border-line lg:pl-10">
              {p.type === 'physical' && p.specs && p.specs.length > 0 && (
                <Section title="Specs">
                  <SpecsTable specs={p.specs} />
                </Section>
              )}
              {p.type === 'digital' && p.tech_stack && p.tech_stack.length > 0 && (
                <Section title="Tech stack">
                  <Chips items={p.tech_stack} label="Tech stack" />
                </Section>
              )}
              {p.external_links.length > 0 && (
                <Section title="Links">
                  <LinkButtons links={p.external_links} />
                </Section>
              )}
              {p.tags.length > 0 && (
                <Section title="Tags">
                  <Chips items={p.tags} label="Tags" />
                </Section>
              )}
            </aside>
          </div>

          <section aria-labelledby="log-heading" className="mt-24 border-t border-line pt-12">
            <div className="mb-12 flex items-baseline justify-between gap-4">
              <h2 id="log-heading" className="text-2xl font-semibold tracking-tight">Build log</h2>
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                {String(updates.length).padStart(2, '0')} {updates.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>
            <Timeline updates={updates} />
          </section>
        </article>
      </Container>
    </>
  )
}
