import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TypeBadge } from '../../components/Badges'
import type { Project } from '../../types'
import { listProjects, reorderProjects } from '../api'
import { useLoad } from '../useLoad'
import { Badge, IconButton, Notice, PageHeader, Spinner } from '../ui'

const Up = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m6 15 6-6 6 6" /></svg>
const Down = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m6 9 6 6 6-6" /></svg>

export function ProjectsList() {
  const { data, setData, error, loading, reload } = useLoad(listProjects, [])
  const [saving, setSaving] = useState(false)
  const [moveError, setMoveError] = useState<string | null>(null)

  const move = async (i: number, d: -1 | 1) => {
    if (!data) return
    const next = [...data]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    setData(next)
    setSaving(true)
    setMoveError(null)
    try {
      await reorderProjects(next)
      await reload()
    } catch (e) {
      setMoveError(e instanceof Error ? e.message : String(e))
      await reload()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Projects">
        <Link to="/admin/updates/new" className="inline-flex min-h-11 items-center rounded-md border border-fg bg-fg px-4 text-sm font-medium text-bg hover:opacity-90">
          New update
        </Link>
        <Link to="/admin/projects/new" className="inline-flex min-h-11 items-center rounded-md border border-line-strong px-4 text-sm font-medium hover:bg-surface">
          New project
        </Link>
      </PageHeader>
      {error && <Notice tone="error">{error}</Notice>}
      {moveError && <Notice tone="error">Couldn't save the new order: {moveError}</Notice>}
      {loading && !data && <Spinner />}
      {data && data.length === 0 && <p className="py-10 text-muted">No projects yet. Create one, or run <code className="font-mono text-sm">npm run seed</code>.</p>}
      {data && data.length > 0 && (
        <ol className="divide-y divide-line border-y border-line" aria-busy={saving}>
          {data.map((p: Project, i) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <div className="flex flex-col gap-1">
                <IconButton label={`Move ${p.title} up`} disabled={i === 0 || saving} onClick={() => move(i, -1)}><Up /></IconButton>
                <IconButton label={`Move ${p.title} down`} disabled={i === data.length - 1 || saving} onClick={() => move(i, 1)}><Down /></IconButton>
              </div>
              <div className="hidden size-20 shrink-0 overflow-hidden rounded-md border border-line bg-surface sm:block">
                {p.cover_image && <img src={p.cover_image} alt="" className="size-full object-cover" />}
              </div>
              <Link to={`/admin/projects/${p.id}`} className="group min-w-0 flex-1 py-1">
                <span className="block truncate font-medium group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">{p.title}</span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <TypeBadge type={p.type} />
                  <Badge live={p.published} />
                  {p.sample && <span className="font-mono text-[11px] uppercase tracking-wider text-muted">Sample</span>}
                  <span className="font-mono text-[11px] text-muted">/{p.slug}</span>
                </span>
              </Link>
              <Link to={`/admin/updates/new?project=${p.id}`} className="hidden min-h-11 items-center rounded-md border border-line px-3 text-sm hover:bg-surface sm:inline-flex">
                + Update
              </Link>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-sm text-muted">Order here is the order on the home page.</p>
    </>
  )
}
