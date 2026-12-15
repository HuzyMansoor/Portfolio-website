import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { useFilter } from '../components/FilterTabs'
import { HomeStory } from '../components/HomeStory'
import { ArrowRight } from '../components/Icons'
import { ProjectCard } from '../components/ProjectCard'
import { getProjects, getRecentUpdates } from '../lib/data'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { useTitle } from '../lib/useTitle'

const headings = { all: 'Projects', physical: 'Physical projects', digital: 'Digital projects' }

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
      <HomeStory />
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
