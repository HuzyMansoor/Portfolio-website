import { Link } from 'react-router-dom'
import { formatDate } from '../lib/format'
import type { LogEntry, Project } from '../types'
import { ArrowRight } from './Icons'
import { SampleBadge, StatusBadge, TypeBadge } from './Badges'
import { Journey } from './Journey'

/** entries: this project's published build-log entries, newest first. */
export function ProjectCard({ project, entries = [] }: { project: Project; entries?: LogEntry[] }) {
  const latest = entries[0]
  return (
    <article className="project-card group relative flex h-full flex-col rounded-[1.25rem] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent">
      <div className="relative aspect-[16/11] overflow-hidden rounded-[1.25rem] border border-line bg-surface">
        <img
          src={project.cover_image}
          alt={project.cover_alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <TypeBadge type={project.type} onImage />
          <StatusBadge status={project.status} onImage />
          {project.sample && <SampleBadge />}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <h3 className="title-display text-[1.75rem]">
          <Link to={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{project.tagline}</p>
        <Journey start={project.start_date} entries={entries} status={project.status} className="mt-6" />
        <div className="mt-auto flex items-center justify-between gap-4 pt-5 text-sm">
          <span className="text-muted">
            {latest ? (
              <>
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · Updated <time dateTime={latest.date}>{formatDate(latest.date)}</time>
              </>
            ) : (
              'Build log coming soon'
            )}
          </span>
          <span aria-hidden className="inline-flex shrink-0 items-center gap-1.5 font-medium text-fg">
            Read
            <ArrowRight width={14} height={14} className="transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  )
}
