import type { LogEntry, Project, RecentUpdate, Update } from '../../types'

/** Public, read-only data source. Only ever returns published content. */
export interface Source {
  getProjects(): Promise<Project[]>
  getProjectBySlug(slug: string): Promise<Project | null>
  getUpdatesForProject(projectId: string): Promise<Update[]>
  /** Newest published updates across all published projects. */
  getRecentUpdates(limit: number): Promise<RecentUpdate[]>
  /** Every published entry of every published project, newest first (dates and titles only). */
  getLogEntries(): Promise<LogEntry[]>
}
