// ALL public data access goes through this module. Components never talk to Supabase
// or src/content directly. The admin portal has its own module (src/admin/api.ts).

import type { LogEntry, Project, RecentUpdate, Update } from '../types'
import { localSource } from './sources/local'
import { supabaseSource } from './sources/supabase'
import { supabaseConfig } from './config'

const source = supabaseConfig ? supabaseSource(supabaseConfig) : localSource

if (!supabaseConfig && import.meta.env.MODE !== 'artifact') {
  console.warn(
    '[data] Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY), so the site is showing the local files in src/content.',
  )
}

// The project list is used by the top bar and the home page: fetch it once per page load.
let projectsCache: Promise<Project[]> | null = null

export function getProjects(): Promise<Project[]> {
  projectsCache ??= source.getProjects().catch((e) => {
    projectsCache = null // let the next call retry
    throw e
  })
  return projectsCache
}

export function getProjectBySlug(slug: string): Promise<Project | null> {
  return source.getProjectBySlug(slug)
}

export function getUpdatesForProject(projectId: string): Promise<Update[]> {
  return source.getUpdatesForProject(projectId)
}

/** The newest build-log entries across all projects (home page). */
export function getRecentUpdates(limit = 4): Promise<RecentUpdate[]> {
  return source.getRecentUpdates(limit)
}

let logCache: Promise<LogEntry[]> | null = null

/** Dates and titles of every published build-log entry, newest first. Fetched once per page load. */
export function getLogEntries(): Promise<LogEntry[]> {
  logCache ??= source.getLogEntries().catch((e) => {
    logCache = null
    throw e
  })
  return logCache
}

/** Call after the admin portal changes projects or updates, so public pages refetch. */
export function invalidateProjects() {
  projectsCache = null
  logCache = null
}
