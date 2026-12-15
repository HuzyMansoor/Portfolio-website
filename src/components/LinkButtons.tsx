import type { ExternalLink } from '../types'
import { ArrowUpRight } from './Icons'

export function LinkButtons({ links }: { links: ExternalLink[] }) {
  if (!links.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((l) => (
        <li key={l.url + l.label}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-line-strong px-3.5 py-2 text-sm font-medium transition-colors duration-150 hover:border-accent hover:bg-surface"
          >
            {l.label}
            <ArrowUpRight className="text-muted" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
