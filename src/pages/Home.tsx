import { useSearchParams } from 'react-router-dom'
import { Container } from '../components/Container'
import { FilterTabs, type Filter } from '../components/FilterTabs'
import { ProjectCard } from '../components/ProjectCard'
import { site } from '../content/site'
import { useTitle } from '../lib/useTitle'
import { getProjects } from '../lib/data'
import { useAsync } from '../lib/useAsync'

export function Home() {
  useTitle()
  const [params] = useSearchParams()
  const raw = params.get('type')
  const active: Filter = raw === 'physical' || raw === 'digital' ? raw : 'all'
  const state = useAsync(() => getProjects(), [])

  const all = state.status === 'ready' ? state.data : []
  const shown = active === 'all' ? all : all.filter((p) => p.type === active)
  const counts = {
    all: all.length,
    physical: all.filter((p) => p.type === 'physical').length,
    digital: all.filter((p) => p.type === 'digital').length,
  }

  return (
    <>
      <Container>
        <section className="py-16 sm:py-24">
          <p className="label">Projects &amp; build log</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">{site.name}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{site.intro}</p>
        </section>

        <section aria-labelledby="work-heading">
          <h2 id="work-heading" className="sr-only">Projects</h2>
          <div className="mb-8 border-b border-line">
            <FilterTabs active={active} counts={counts} />
          </div>

          {state.status === 'error' && <p className="font-mono text-sm text-muted">Couldn't load projects.</p>}
          {state.status === 'ready' && shown.length === 0 && (
            <p className="font-mono text-sm text-muted">Nothing here yet.</p>
          )}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  )
}
