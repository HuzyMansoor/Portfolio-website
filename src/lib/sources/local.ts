// Local content files (Phase 1). Used when Supabase isn't configured.
import { projects } from '../../content/projects'
import { updates } from '../../content/updates'
import type { Project, Update } from '../../types'
import type { Source } from './types'

// Files are referenced as "/media/...": resolve against the app's base path so the
// site also works from a sub-path (the artifact preview).
const base = import.meta.env.BASE_URL
const local = (url: string) => (url.startsWith('/') ? base + url.slice(1) : url)
const resolveProject = (p: Project): Project => ({ ...p, cover_image: local(p.cover_image) })
const resolveUpdate = (u: Update): Update => ({
  ...u,
  media: u.media.map((m) => ({ ...m, url: local(m.url), poster_url: m.poster_url && local(m.poster_url) })),
})

export const localSource: Source = {
  async getProjects() {
    return projects
      .filter((p) => p.published)
      .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title))
      .map(resolveProject)
  },
  async getProjectBySlug(slug) {
    const p = projects.find((p) => p.published && p.slug === slug)
    return p ? resolveProject(p) : null
  },
  async getUpdatesForProject(projectId) {
    // Newest first; same date: later in the file = posted later = on top.
    return updates
      .map((u, i) => ({ u, i }))
      .filter(({ u }) => u.published && u.project_id === projectId)
      .sort((a, b) => b.u.date.localeCompare(a.u.date) || b.i - a.i)
      .map(({ u }) => resolveUpdate(u))
  },
}
