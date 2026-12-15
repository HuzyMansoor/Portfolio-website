import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { getProjects } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import type { ProjectType } from '../types'

export type Filter = 'all' | ProjectType
const options: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'physical', label: 'Physical' },
  { value: 'digital', label: 'Digital' },
]

/** Reads the active filter from the URL (?type=physical). Anything unknown means "all". */
export function useFilter(): Filter {
  const [params] = useSearchParams()
  const raw = params.get('type')
  return raw === 'physical' || raw === 'digital' ? raw : 'all'
}

/** All / Physical / Digital, shown in the top bar on every page. */
export function FilterTabs({ className = '' }: { className?: string }) {
  const { pathname } = useLocation()
  const filter = useFilter()
  const active: Filter | null = pathname === '/' ? filter : null
  const state = useAsync(() => getProjects(), [])
  const all = state.status === 'ready' ? state.data : null
  const count = (f: Filter) => (all ? (f === 'all' ? all.length : all.filter((p) => p.type === f).length) : null)

  return (
    <nav aria-label="Filter projects by type" className={className}>
      <ul className="flex h-full items-stretch gap-1">
        {options.map((o) => {
          const isActive = o.value === active
          const n = count(o.value)
          return (
            <li key={o.value} className="flex">
              <Link
                to={o.value === 'all' ? '/' : `/?type=${o.value}`}
                preventScrollReset={pathname === '/'}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-2 px-2.5 font-mono text-xs uppercase tracking-wider transition-colors duration-150 sm:px-3 ${
                  isActive
                    ? 'text-fg after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:bg-accent sm:after:inset-x-3'
                    : 'text-muted hover:text-fg'
                }`}
              >
                {o.label}
                {n !== null && <span className="tabular-nums text-muted">{String(n).padStart(2, '0')}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
