import { Link } from 'react-router-dom'
import type { Project } from '../types'
import { ArrowRight } from './Icons'
import { SampleBadge, StatusBadge, TypeBadge } from './Badges'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full flex-col has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent rounded-2xl">
      <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface">
        <img
          src={project.cover_image}
          alt={project.cover_alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-[280ms] ease-out group-hover:scale-[1.025]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-1 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={project.type} />
          <StatusBadge status={project.status} />
          {project.sample && <SampleBadge />}
        </div>
        <h3 className="title-display mt-1 text-2xl">
          <Link to={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <p className="leading-relaxed text-muted">{project.tagline}</p>
        <span aria-hidden className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-fg">
          Read the build log
          <ArrowRight width={14} height={14} className="transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  )
}
