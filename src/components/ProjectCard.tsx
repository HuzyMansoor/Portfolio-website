import { Link } from 'react-router-dom'
import type { Project } from '../types'
import { SampleBadge, StatusBadge, TypeBadge } from './Badges'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-bg transition-colors duration-200 hover:border-line-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent">
      <div className="aspect-[16/10] overflow-hidden border-b border-line bg-surface">
        <img
          src={project.cover_image}
          alt={project.cover_alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-[250ms] ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={project.type} />
          {project.sample && <SampleBadge />}
          <span className="ml-auto"><StatusBadge status={project.status} /></span>
        </div>
        <h3 className="text-lg font-semibold tracking-tight">
          <Link to={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:decoration-accent group-hover:decoration-1 group-hover:underline-offset-4">
            {project.title}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted">{project.tagline}</p>
      </div>
    </article>
  )
}
