import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { useFilter } from '../components/FilterTabs'
import { ProjectCard } from '../components/ProjectCard'
import { site } from '../content/site'
import { getProjects } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import { useTitle } from '../lib/useTitle'

const headings = { all: 'All projects', physical: 'Physical projects', digital: 'Digital projects' }

export function Home() {
  useTitle()
  const active = useFilter()
  const state = useAsync(() => getProjects(), [])
  const all = state.status === 'ready' ? state.data : []
  const shown = active === 'all' ? all : all.filter((p) => p.type === active)

  return (
    <Container>
      <section className="py-16 sm:py-24">
        <p className="label">Projects &amp; build log</p>
        <h1 className="name-display mt-4 text-4xl sm:text-6xl">
          <Link to="/about" className="name-link">{site.name}</Link>
        </h1>
        <p className="intro-serif mt-5 max-w-xl text-muted">{site.intro}</p>
      </section>

      <section aria-labelledby="work-heading">
        <div className="mb-6 flex items-baseline justify-between border-b border-line pb-3">
          <h2 id="work-heading" className="label">{headings[active]}</h2>
          {state.status === 'ready' && (
            <span className="font-mono text-xs tabular-nums text-muted">{String(shown.length).padStart(2, '0')}</span>
          )}
        </div>

        {state.status === 'error' && <p className="font-mono text-sm text-muted">Couldn't load projects.</p>}
        {state.status === 'ready' && shown.length === 0 && <p className="font-mono text-sm text-muted">Nothing here yet.</p>}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </section>
    </Container>
  )
}
