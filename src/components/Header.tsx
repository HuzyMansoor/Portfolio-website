import { lazy, Suspense, useRef, useState, type MouseEvent } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { site } from '../content/site'
import { Container } from './Container'
import { FilterTabs } from './FilterTabs'
import { ThemeToggle } from './ThemeToggle'

const AdminGate = lazy(() => import('./AdminGate').then((m) => ({ default: m.AdminGate })))

// Tapping your name 6 times in a row (under ~1s between taps) opens the admin sign-in.
const TAPS = 6
const GAP_MS = 1000

const navClass = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex h-full items-center text-sm font-medium transition-colors duration-150 hover:text-fg ${
    isActive ? 'text-fg after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent' : 'text-muted'
  }`

// One bar on desktop: name · filters · About · theme.
// On phones the filters drop to a second row so nothing gets cramped.
export function Header() {
  const [gateOpen, setGateOpen] = useState(false)
  const taps = useRef({ count: 0, last: 0 })
  const onNameClick = (e: MouseEvent) => {
    const now = performance.now()
    const t = taps.current
    t.count = now - t.last < GAP_MS ? t.count + 1 : 1
    t.last = now
    if (t.count >= TAPS) {
      e.preventDefault()
      t.count = 0
      setGateOpen(true)
    }
  }
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <Container className="flex flex-wrap items-stretch sm:h-16 sm:flex-nowrap">
        <div className="flex h-14 items-center sm:h-auto">
          <Link to="/" onClick={onNameClick} className="whitespace-nowrap font-display text-lg font-semibold tracking-tight [touch-action:manipulation] select-none">
            {site.name}
          </Link>
        </div>
        <FilterTabs className="order-3 -mx-2.5 h-11 w-[calc(100%+1.25rem)] border-t border-line sm:order-none sm:mx-0 sm:ml-10 sm:h-auto sm:w-auto sm:border-t-0" />
        <div className="ml-auto flex h-14 items-center gap-3 sm:h-auto sm:gap-6">
          <a
            href={site.contact.find((c) => c.label === 'Email')?.href ?? 'mailto:huzayfahmansoor@gmail.com'}
            className="-mx-2.5 inline-flex items-center whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:bg-surface hover:text-fg"
          >
            Contact<span className="hidden sm:inline">&nbsp;Huzayfah</span>
          </a>
          <nav aria-label="Main" className="flex h-full">
            <NavLink to="/about" className={navClass}>About</NavLink>
          </nav>
          <ThemeToggle />
        </div>
      </Container>
      {gateOpen && (
        <Suspense fallback={null}>
          <AdminGate onClose={() => setGateOpen(false)} />
        </Suspense>
      )}
    </header>
  )
}
