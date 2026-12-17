// Shown on the PUBLIC site only to you, when you're signed in as the admin: quick links to
// post an update for the project you're looking at, edit it, or check your letters.
// Lazy-loaded (see Layout.tsx), so visitors never download any of this.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { GridIcon, InboxIcon, PenIcon, PlusIcon, CloseIcon } from '../components/Icons'
import { getProjects } from '../lib/data'
import type { Project } from '../types'
import { countUnreadLetters, db } from './api'

const HIDE_KEY = 'owner-bar-hidden'

function useIsAdmin() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let alive = true
    const client = db()
    client.auth.getSession().then(async ({ data }) => {
      if (!data.session) return
      const { data: admin } = await client.rpc('is_admin')
      if (alive && admin === true) setOk(true)
    })
    return () => { alive = false }
  }, [])
  return ok
}

export function OwnerBar() {
  const isAdmin = useIsAdmin()
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem(HIDE_KEY) === '1' } catch { return false } })
  const [project, setProject] = useState<Project | null>(null)
  const [unread, setUnread] = useState(0)

  const slug = /^\/projects\/([^/]+)/.exec(pathname)?.[1]
  useEffect(() => {
    if (!isAdmin || !slug) return setProject(null)
    let alive = true
    getProjects().then((ps) => alive && setProject(ps.find((p) => p.slug === decodeURIComponent(slug)) ?? null), () => {})
    return () => { alive = false }
  }, [isAdmin, slug])
  useEffect(() => {
    if (!isAdmin) return
    countUnreadLetters().then(setUnread, () => {})
  }, [isAdmin, pathname])

  if (!isAdmin || hidden) return null
  const hide = () => { try { sessionStorage.setItem(HIDE_KEY, '1') } catch { /* ignore */ } setHidden(true) }

  return (
    <div className="owner-bar" role="region" aria-label="Owner shortcuts">
      <span className="owner-tag"><span aria-hidden className="size-1.5 rounded-full bg-accent" />You</span>
      <Link to={project ? `/admin/updates/new?project=${project.id}` : '/admin/updates/new'} className="owner-btn owner-primary">
        <PlusIcon width={15} height={15} />
        <span>{project ? 'Add update' : 'New update'}</span>
      </Link>
      {project && (
        <Link to={`/admin/projects/${project.id}`} className="owner-btn" aria-label={`Edit ${project.title}`} title="Edit this project">
          <PenIcon width={15} height={15} /><span className="hidden sm:inline">Edit</span>
        </Link>
      )}
      <Link to="/admin/inbox" className="owner-btn" aria-label={`Inbox${unread ? `, ${unread} unread` : ''}`} title="Inbox">
        <InboxIcon width={15} height={15} />
        {unread > 0 && <span className="owner-count">{unread}</span>}
      </Link>
      <Link to="/admin" className="owner-btn" aria-label="Admin portal" title="Admin portal">
        <GridIcon width={15} height={15} />
      </Link>
      <button type="button" onClick={hide} className="owner-btn" aria-label="Hide these shortcuts for now" title="Hide for this visit">
        <CloseIcon width={14} height={14} />
      </button>
    </div>
  )
}
