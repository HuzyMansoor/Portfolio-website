import { Link } from 'react-router-dom'
import type { ProjectType } from '../types'

export type Filter = 'all' | ProjectType
const options: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'physical', label: 'Physical' },
  { value: 'digital', label: 'Digital' },
]

export function FilterTabs({ active, counts }: { active: Filter; counts: Record<Filter, number> }) {
  return (
    <nav aria-label="Filter projects by type">
      <ul className="flex gap-1">
        {options.map((o) => {
          const isActive = o.value === active
          return (
            <li key={o.value}>
              <Link
                to={o.value === 'all' ? '.' : `?type=${o.value}`}
                preventScrollReset
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-2 px-3 py-3 font-mono text-xs uppercase tracking-wider transition-colors duration-150 ${
                  isActive
                    ? 'text-fg after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-accent'
                    : 'text-muted hover:text-fg'
                }`}
              >
                {o.label}
                <span className="tabular-nums text-muted">{String(counts[o.value]).padStart(2, '0')}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
