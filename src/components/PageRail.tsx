// "On this page": a sticky contents list for long project pages. The section you're
// reading is highlighted (scroll-spy). On phones it becomes a row of jump links.
import { useEffect, useState } from 'react'
import { formatDate } from '../lib/format'

export interface RailItem {
  id: string
  label: string
  /** Build-log entries show their date and sit indented under "Build log". */
  date?: string
}

function jump(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join('|')
  useEffect(() => {
    let frame = 0
    // The last section whose top has passed 30% of the screen height is "current".
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.3
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return active
}

export function PageRail({ items }: { items: RailItem[] }) {
  const active = useActive(items.map((i) => i.id))
  return (
    <nav aria-label="On this page" className="page-rail">
      <p className="label mb-3 hidden lg:block">On this page</p>
      <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-l lg:border-line lg:pb-0">
        {items.map((it) => (
          <li key={it.id} className={it.date ? 'hidden lg:block' : ''}>
            <a
              href={`#${it.id}`}
              onClick={(e) => { e.preventDefault(); jump(it.id) }}
              aria-current={active === it.id ? 'location' : undefined}
              className={`rail-link ${it.date ? 'rail-sub' : ''}`}
            >
              {it.date && <span className="data block text-[11px] text-muted">{formatDate(it.date)}</span>}
              <span className="line-clamp-2">{it.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
