import type { ProjectStatus, ProjectType } from '../types'

export function TypeBadge({ type }: { type: ProjectType }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-line-strong px-1.5 py-0.5 font-mono text-[11px] uppercase leading-none tracking-wider text-muted">
      {type}
    </span>
  )
}

const dot: Record<ProjectStatus, string> = {
  'in progress': 'bg-accent',
  complete: 'bg-fg',
  paused: 'border border-muted bg-transparent',
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase leading-none tracking-wider text-fg">
      <span aria-hidden className={`size-1.5 rounded-full ${dot[status]}`} />
      <span className="sr-only">Status: </span>
      {status}
    </span>
  )
}

export function SampleBadge() {
  return (
    <span className="inline-flex items-center rounded-sm border border-dashed border-accent px-1.5 py-0.5 font-mono text-[11px] uppercase leading-none tracking-wider text-fg">
      Sample
    </span>
  )
}
