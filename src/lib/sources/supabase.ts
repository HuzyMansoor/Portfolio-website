import { PostgrestClient } from '@supabase/postgrest-js'
import type { Project, Update } from '../../types'
import type { Source } from './types'

export const PROJECT_COLUMNS =
  'id, slug, title, type, status, tagline, summary, cover_image, cover_alt, start_date, tags, my_role, my_contributions, external_links, specs, tech_stack, sort_order, published, sample'
export const UPDATE_COLUMNS = 'id, project_id, date, title, body, media, published'

/** Database row -> app type. Nullable optional columns become undefined. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toProject(r: any): Project {
  return {
    ...r,
    specs: r.specs ?? undefined,
    tech_stack: r.tech_stack ?? undefined,
    sample: r.sample || undefined,
  }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const toUpdate = (r: any): Update => ({ ...r, media: r.media ?? [] })

// Public pages always filter on published = true explicitly. RLS already hides drafts from
// visitors, but when YOU are logged in as admin, RLS lets you see drafts, and the public
// site should still only show what's live.
export function supabaseSource({ url, key }: { url: string; key: string }): Source {
  // Read-only REST client: a fraction of the size of the full supabase-js bundle.
  const db = new PostgrestClient(`${url}/rest/v1`, { headers: { apikey: key } })
  return {
    async getProjects() {
      const { data, error } = await db
        .from('projects')
        .select(PROJECT_COLUMNS)
        .eq('published', true)
        .order('sort_order')
        .order('title')
      if (error) throw error
      return data.map(toProject)
    },
    async getProjectBySlug(slug) {
      const { data, error } = await db
        .from('projects')
        .select(PROJECT_COLUMNS)
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle()
      if (error) throw error
      return data ? toProject(data) : null
    },
    async getUpdatesForProject(projectId) {
      const { data, error } = await db
        .from('updates')
        .select(UPDATE_COLUMNS)
        .eq('project_id', projectId)
        .eq('published', true)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data.map(toUpdate)
    },
    async getRecentUpdates(limit) {
      const { data, error } = await db
        .from('updates')
        .select('id, date, title, projects!inner(slug, title)')
        .eq('published', true)
        .eq('projects.published', true)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data as any[]).map((r) => ({
        id: r.id, date: r.date, title: r.title, project_slug: r.projects.slug, project_title: r.projects.title,
      }))
    },
    async getLogEntries() {
      const { data, error } = await db
        .from('updates')
        .select('id, project_id, date, title, projects!inner(published)')
        .eq('published', true)
        .eq('projects.published', true)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data as any[]).map((r) => ({ id: r.id, project_id: r.project_id, date: r.date, title: r.title }))
    },
  }
}
