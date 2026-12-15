// ALL data access goes through this module. Components never import from src/content directly.
// Phase 2 swaps the bodies of these functions for Supabase queries; signatures stay the same.

import { projects } from '../content/projects'
import { updates } from '../content/updates'
import type { Project, ProjectType, Update } from '../types'

const byOrder = (a: Project, b: Project) => a.sort_order - b.sort_order || a.title.localeCompare(b.title)
// Newest first. Same date: later entry in the file wins, so entries posted the same day stay in posting order (newest on top).
const byDateDesc = (a: Update, b: Update) => b.date.localeCompare(a.date)

export async function getProjects(filter?: { type?: ProjectType }): Promise<Project[]> {
  return projects
    .filter((p) => p.published && (!filter?.type || p.type === filter.type))
    .sort(byOrder)
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return projects.find((p) => p.published && p.slug === slug) ?? null
}

export async function getUpdatesForProject(projectId: string): Promise<Update[]> {
  return updates
    .map((u, i) => ({ u, i }))
    .filter(({ u }) => u.published && u.project_id === projectId)
    .sort((a, b) => byDateDesc(a.u, b.u) || b.i - a.i)
    .map(({ u }) => u)
}
