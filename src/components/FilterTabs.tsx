import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { getProjects } from '../lib/data'
import { useAsync } from '../lib/useAsync'
import type { ProjectType } from '../types'
import { ArrowRight, ChevronDown, CodeIcon, WrenchIcon } from './Icons'

export type Filter = 'all' | ProjectType
const options: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'physical', label: 'Physical' },
  { value: 'digital', label: 'Digital' },
]

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Reads the active filter from the URL (?type=physical). Anything unknown means "all". */
export function useFilter(): Filter {
  const [params] = useSearchParams()
  const raw = params.get('type')
  return raw === 'physical' || raw === 'digital' ? raw : 'all'
}

/**
 * All / Physical / Digital in the top bar on every page. Each tab filters the home page;
 * its chevron opens a menu listing that type's projects (opens on hover with a mouse,
 * on tap/click otherwise; arrow keys move through it, Esc or a click outside closes it).
 */
export function FilterTabs({ className = '' }: { className?: string }) {
  const { pathname, search } = useLocation()
  const filter = useFilter()
  const active: Filter | null = pathname === '/' ? filter : null
  const state = useAsync(() => getProjects(), [])
  const all = state.status === 'ready' ? state.data : null
  const [open, setOpen] = useState<Filter | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const hoverTimer = useRef(0)
  const rm = reducedMotion()

  useEffect(() => () => clearTimeout(hoverTimer.current), [])
  // Close the menu when the page changes.
  useEffect(() => setOpen(null), [pathname, search])
  // Close on a click outside or Esc.
  useEffect(() => {
    if (open === null) return
    const onDown = (e: globalThis.PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const projectsOf = (f: Filter) => (all ? (f === 'all' ? all : all.filter((p) => p.type === f)) : [])

  return (
    <nav ref={navRef} aria-label="Filter projects by type" className={className}>
      <ul className="flex h-full items-stretch gap-1">
        {options.map((o) => {
          const isActive = o.value === active
          const isOpen = open === o.value
          const list = projectsOf(o.value)
          const menuId = `nav-menu-${o.value}`
          const alignRight = o.value === options[options.length - 1].value

          const onEnter = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return
            clearTimeout(hoverTimer.current)
            if (open === null) hoverTimer.current = window.setTimeout(() => setOpen(o.value), 90)
            else setOpen(o.value)
          }
          const onLeave = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return
            clearTimeout(hoverTimer.current)
            hoverTimer.current = window.setTimeout(() => setOpen((cur) => (cur === o.value ? null : cur)), 160)
          }
          const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
            e.preventDefault()
            setOpen(o.value)
            const down = e.key === 'ArrowDown'
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const links = [...document.querySelectorAll<HTMLAnchorElement>(`#${menuId} a`)]
                if (!links.length) return
                const i = links.indexOf(document.activeElement as HTMLAnchorElement)
                links[down ? (i + 1) % links.length : i <= 0 ? links.length - 1 : i - 1].focus()
              }),
            )
          }

          return (
            <li key={o.value} className="relative flex" onPointerEnter={onEnter} onPointerLeave={onLeave} onKeyDown={onKeyDown}>
              <Link
                to={o.value === 'all' ? '/' : `/?type=${o.value}`}
                preventScrollReset={pathname === '/'}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center pl-2.5 pr-1 text-sm font-medium transition-colors duration-150 sm:pl-3 ${
                  isActive
                    ? 'text-fg after:absolute after:-bottom-px after:left-2.5 after:right-1 after:h-0.5 after:rounded-full after:bg-accent sm:after:left-3'
                    : 'text-muted hover:text-fg'
                }`}
              >
                {o.label}
              </Link>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={menuId}
                aria-label={`Show ${o.label.toLowerCase()} projects`}
                onClick={(e) => {
                  clearTimeout(hoverTimer.current)
                  const mouse = (e.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse'
                  setOpen((cur) => (cur === o.value && !mouse ? null : o.value))
                }}
                className="inline-flex items-center pr-2 text-muted transition-colors duration-150 hover:text-fg sm:pr-2.5"
              >
                <ChevronDown width={14} height={14} className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              <div
                id={menuId}
                className="absolute top-full z-50 w-64 max-w-[calc(100vw-2rem)]"
                style={{
                  [alignRight ? 'right' : 'left']: 0,
                  paddingTop: 6,
                  opacity: isOpen ? 1 : 0,
                  visibility: isOpen ? 'visible' : 'hidden',
                  transform: isOpen ? 'none' : 'translateY(-6px) scale(0.98)',
                  transformOrigin: alignRight ? 'top right' : 'top left',
                  transition: rm
                    ? 'none'
                    : isOpen
                      ? 'opacity 160ms ease-out, transform 240ms cubic-bezier(0.22,1,0.36,1), visibility 0s'
                      : 'opacity 120ms ease-in, transform 140ms ease-in, visibility 0s linear 140ms',
                }}
              >
                <div className="rounded-xl border border-line bg-bg p-1.5 shadow-lg">
                  {all ? (
                    list.length ? (
                      <ul className="space-y-0.5">
                        {list.map((p, j) => (
                          <li
                            key={p.id}
                            style={{
                              opacity: isOpen ? 1 : 0,
                              transform: isOpen ? 'none' : 'translateY(-4px)',
                              transition: rm
                                ? 'none'
                                : `opacity 200ms ease-out ${isOpen ? j * 35 + 40 : 0}ms, transform 260ms cubic-bezier(0.22,1,0.36,1) ${isOpen ? j * 35 + 40 : 0}ms`,
                            }}
                          >
                            <Link
                              to={`/projects/${p.slug}`}
                              className="group flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-fg transition-colors duration-150 hover:bg-surface"
                            >
                              <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-muted">
                                {p.type === 'physical' ? <WrenchIcon width={15} height={15} /> : <CodeIcon width={15} height={15} />}
                              </span>
                              <span className="flex min-w-0 flex-col">
                                <span className="truncate font-medium">{p.title}</span>
                                <span className="truncate text-xs text-muted">
                                  {p.status[0].toUpperCase() + p.status.slice(1) + (p.sample ? ' · Sample' : '')}
                                </span>
                              </span>
                              <ArrowRight width={14} height={14} className="ml-auto shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-2.5 py-2 text-sm text-muted">No projects yet</p>
                    )
                  ) : (
                    <p className="px-2.5 py-2 text-sm text-muted">{state.status === 'error' ? "Couldn't load projects" : 'Loading…'}</p>
                  )}
                  <div className="border-t border-line" style={{ marginTop: 6, paddingTop: 6 }}>
                    <Link
                      to={o.value === 'all' ? '/' : `/?type=${o.value}`}
                      preventScrollReset={pathname === '/'}
                      onClick={() => setOpen(null)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-muted transition-colors duration-150 hover:bg-surface hover:text-fg"
                    >
                      {o.value === 'all' ? 'See all projects' : `See all ${o.label.toLowerCase()} projects`}
                      <ArrowRight width={14} height={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
