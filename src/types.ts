// Single source of truth for the data shape. Phase 2's Supabase tables mirror this exactly.

export type ProjectType = 'physical' | 'digital'
export type ProjectStatus = 'in progress' | 'complete' | 'paused'

/** ISO calendar date, e.g. "2026-03-14". Stored and displayed as-is (no time zone surprises). */
export type ISODate = string

export interface ExternalLink {
  label: string // e.g. "Team site", "Live app", "Repo"
  url: string
}

export interface Spec {
  label: string // e.g. "Engine"
  value: string // e.g. "212cc 4-stroke"
}

export type MediaType = 'image' | 'video' | 'model' | 'embed'

export interface MediaItem {
  type: MediaType
  /** image/video/model: file URL. embed: the YouTube or Instagram page URL (provider is detected from it). */
  url: string
  caption?: string
  /** Alt text for images (and the poster of videos/models). Describe what is shown, not "image of". */
  alt?: string
  /** Still frame shown before a video or 3D model loads. */
  poster_url?: string
  /** Model only: part / assembly name shown as a label (Phase 3). */
  part_name?: string
}

export interface Project {
  id: string
  slug: string
  title: string
  type: ProjectType
  status: ProjectStatus
  tagline: string
  summary: string
  cover_image: string
  cover_alt: string
  start_date: ISODate
  tags: string[]
  my_role: string
  my_contributions: string[]
  external_links: ExternalLink[]
  /** Physical projects only. Ordered. */
  specs?: Spec[]
  /** Digital projects only. */
  tech_stack?: string[]
  /** Lower comes first on the home page. */
  sort_order: number
  published: boolean
  /** Demo content. Shown with a "Sample" label. Delete before going live. */
  sample?: boolean
}

export interface Update {
  id: string
  project_id: string
  date: ISODate
  title: string
  /** Markdown. */
  body: string
  media: MediaItem[]
  published: boolean
}

/** A build-log entry with its project, for the "latest updates" list on the home page. */
export interface RecentUpdate {
  id: string
  date: string
  title: string
  project_slug: string
  project_title: string
}

/** One line per published build-log entry (no body or media): powers progress timelines and stats. */
export interface LogEntry {
  id: string
  project_id: string
  date: ISODate
  title: string
}
