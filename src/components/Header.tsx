import { Link, NavLink } from 'react-router-dom'
import { site } from '../content/site'
import { Container } from './Container'
import { FilterTabs } from './FilterTabs'
import { ThemeToggle } from './ThemeToggle'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex h-full items-center text-sm font-medium transition-colors duration-150 hover:text-fg ${
    isActive ? 'text-fg after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent' : 'text-muted'
  }`

// One bar on desktop: name · filters · About · theme.
// On phones the filters drop to a second row so nothing gets cramped.
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <Container className="flex flex-wrap items-stretch sm:h-16 sm:flex-nowrap">
        <div className="flex h-14 items-center sm:h-auto">
          <Link to="/" className="whitespace-nowrap font-display text-lg font-semibold tracking-tight">
            {site.name}
          </Link>
        </div>
        <FilterTabs className="order-3 -mx-2.5 h-11 w-[calc(100%+1.25rem)] border-t border-line sm:order-none sm:mx-0 sm:ml-10 sm:h-auto sm:w-auto sm:border-t-0" />
        <div className="ml-auto flex h-14 items-center gap-5 sm:h-auto sm:gap-6">
          <nav aria-label="Main" className="flex h-full">
            <NavLink to="/about" className={navClass}>About</NavLink>
          </nav>
          <ThemeToggle />
        </div>
      </Container>
    </header>
  )
}
