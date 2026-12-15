import type { ProjectStatus, ProjectType } from '../types'

const pill = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none'

export function TypeBadge({ type }: { type: ProjectType }) {
  return <span className={`${pill} border-line-strong capitalize text-fg`}>{type}</span>
}

const dot: Record<ProjectStatus, string> = {
  'in progress': 'bg-accent motion-safe:animate-pulse',
  complete: 'bg-fg',
  paused: 'border border-muted bg-transparent',
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`${pill} border-transparent bg-surface text-fg`}>
      <span aria-hidden className={`size-1.5 rounded-full ${dot[status]}`} />
      <span className="sr-only">Status: </span>
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  )
}

export function SampleBadge() {
  return <span className={`${pill} border-dashed border-accent text-fg`}>Sample</span>
}
