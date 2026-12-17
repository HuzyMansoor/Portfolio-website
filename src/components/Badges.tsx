import type { ProjectStatus, ProjectType } from '../types'

const pill = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none'

// onImage: sits on top of a cover picture, so it gets a solid backing to stay readable.
const onImg = 'border-transparent bg-bg/90 shadow-sm backdrop-blur-[2px]'

export function TypeBadge({ type, onImage }: { type: ProjectType; onImage?: boolean }) {
  return <span className={`${pill} ${onImage ? onImg : 'border-line-strong'} capitalize text-fg`}>{type}</span>
}

const dot: Record<ProjectStatus, string> = {
  'in progress': 'bg-accent motion-safe:animate-pulse',
  complete: 'bg-fg',
  paused: 'border border-muted bg-transparent',
}

export function StatusBadge({ status, onImage }: { status: ProjectStatus; onImage?: boolean }) {
  return (
    <span className={`${pill} ${onImage ? onImg : 'border-transparent bg-surface'} text-fg`}>
      <span aria-hidden className={`size-1.5 rounded-full ${dot[status]}`} />
      <span className="sr-only">Status: </span>
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  )
}

export function SampleBadge() {
  return <span className={`${pill} border-dashed border-accent text-fg`}>Sample</span>
}
