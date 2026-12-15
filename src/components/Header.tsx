import { Link, NavLink } from 'react-router-dom'
import { site } from '../content/site'
import { Container } from './Container'
import { ThemeToggle } from './ThemeToggle'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `font-mono text-xs uppercase tracking-wider transition-colors duration-150 hover:text-fg ${
    isActive ? 'text-fg underline decoration-accent decoration-1 underline-offset-[6px]' : 'text-muted'
  }`

export function Header() {
  return (
    <header className="border-b border-line">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" className="font-semibold tracking-tight">
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 sm:gap-7">
          <NavLink to="/" end className={navClass}>Work</NavLink>
          <NavLink to="/about" className={navClass}>About</NavLink>
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  )
}
