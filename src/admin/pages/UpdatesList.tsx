import { Link, useSearchParams } from 'react-router-dom'
import { listProjects, listUpdates } from '../api'
import { useLoad } from '../useLoad'
import { Badge, Notice, PageHeader, Select, Spinner } from '../ui'

export function UpdatesList() {
  const [params, setParams] = useSearchParams()
  const project = params.get('project') ?? ''
  const projects = useLoad(listProjects, [])
  const updates = useLoad(() => listUpdates(project || undefined), [project])

  return (
    <>
      <PageHeader title="Updates">
        <Link to={`/admin/updates/new${project ? `?project=${project}` : ''}`} className="inline-flex min-h-11 items-center pop rounded-full border border-accent bg-accent px-5 text-sm font-medium text-accent-ink hover:brightness-110">
          New update
        </Link>
      </PageHeader>
      <div className="mb-6 max-w-xs">
        <Select label="Project" value={project} onChange={(e) => setParams(e.target.value ? { project: e.target.value } : {})}>
          <option value="">All projects</option>
          {projects.data?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </Select>
      </div>
      {updates.error && <Notice tone="error">{updates.error}</Notice>}
      {updates.loading && !updates.data && <Spinner />}
      {updates.data && updates.data.length === 0 && <p className="py-10 text-muted">No updates yet.</p>}
      {updates.data && updates.data.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {updates.data.map((u) => (
            <li key={u.id}>
              <Link to={`/admin/updates/${u.id}`} className="flex min-h-14 items-center gap-4 py-3 hover:bg-surface">
                <span className="w-24 shrink-0 font-mono text-xs text-muted">{u.date}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{u.title}</span>
                  <span className="block truncate text-sm text-muted">{u.project_title} · {u.media.length} media</span>
                </span>
                <Badge live={u.published} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
