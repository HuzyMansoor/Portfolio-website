import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Container } from '../components/Container'
import { useFilter } from '../components/FilterTabs'
import { HomeStory } from '../components/HomeStory'
import { ArrowRight } from '../components/Icons'
import { ProjectCard } from '../components/ProjectCard'
import { SectionHead } from '../components/SectionHead'
import { getLogEntries, getProjects, getRecentUpdates } from '../lib/data'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { useTitle } from '../lib/useTitle'
import type { LogEntry } from '../types'

const headings = { all: 'Projects', physical: 'Physical projects', digital: 'Digital projects' }

function LatestUpdates() {
  const state = useAsync(() => getRecentUpdates(5), [])
  if (state.status !== 'ready' || state.data.length === 0) return null
  return (
    <section aria-labelledby="latest-heading" className="mt-32">
      <SectionHead
        id="latest-heading"
        index="03"
        eyebrow="Build log"
        title="Latest from the build log"
        intro="Dated progress updates from every project, newest first."
        className="mb-10"
      />
      <ol className="log-list">
        {state.data.map((u) => (
          <li key={u.id}>
            <Link
              to={`/projects/${u.project_slug}#update-${u.id}`}
              className="group grid gap-1 rounded-xl py-5 pl-8 pr-2 transition-colors duration-200 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6 sm:pl-10 hover:bg-surface"
            >
              <time dateTime={u.date} className="data text-muted">{formatDate(u.date)}</time>
              <span>
                <span className="text-lg font-medium decoration-accent underline-offset-4 group-hover:underline">{u.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{u.project_title}</span>
              </span>
              <ArrowRight aria-hidden className="hidden text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg sm:block" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Home() {
  useTitle()
  const active = useFilter()
  const state = useAsync(() => Promise.all([getProjects(), getLogEntries().catch(() => [] as LogEntry[])]), [])
  const [all, log] = state.status === 'ready' ? state.data : [[], []]
  const shown = active === 'all' ? all : all.filter((p) => p.type === active)
  const entriesFor = (id: string) => log.filter((e) => e.project_id === id)

  // /#work (footer "Projects" link): jump straight to the grid once it has loaded.
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#work' && state.status === 'ready') document.getElementById('work')?.scrollIntoView({ block: 'start' })
  }, [hash, state.status])

  return (
    <>
      <HomeStory />
      <Container>
        <section id="work" aria-labelledby="work-heading" className="scroll-mt-28 border-t border-line pt-16 sm:pt-24">
          <SectionHead
            id="work-heading"
            index="02"
            eyebrow="Work"
            title={headings[active]}
            intro="Physical builds and digital projects, each with its own dated build log."
            aside={
              state.status === 'ready' && (
                <span className="data shrink-0 text-muted">{shown.length} {shown.length === 1 ? 'project' : 'projects'}</span>
              )
            }
            className="mb-12"
          />

          {state.status === 'error' && <p className="text-muted">Couldn't load projects.</p>}
          {state.status === 'ready' && shown.length === 0 && <p className="text-muted">Nothing here yet.</p>}
          <ul className="grid gap-x-10 gap-y-16 sm:grid-cols-2">
            {shown.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} entries={entriesFor(p.id)} />
              </li>
            ))}
          </ul>
        </section>

        <LatestUpdates />
      </Container>
    </>
  )
}
