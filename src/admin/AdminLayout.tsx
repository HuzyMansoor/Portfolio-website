import { Link, NavLink, Outlet } from 'react-router-dom'
import { Container } from '../components/Container'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuth } from './auth'

const nav = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex h-full items-center font-mono text-xs uppercase tracking-wider transition-colors duration-150 hover:text-fg ${
    isActive ? 'text-fg after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-accent' : 'text-muted'
  }`

export function AdminLayout() {
  const { signOut, session } = useAuth()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <Container className="flex h-14 items-stretch gap-5 sm:gap-8">
          <Link to="/admin" className="flex items-center gap-2 font-semibold tracking-tight">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            Admin
          </Link>
          <nav aria-label="Admin" className="flex items-stretch gap-5 sm:gap-6">
            <NavLink to="/admin" end className={nav}>Projects</NavLink>
            <NavLink to="/admin/updates" className={nav}>Updates</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className="hidden font-mono text-xs uppercase tracking-wider text-muted hover:text-fg sm:inline">View site ↗</a>
            <ThemeToggle />
          </div>
        </Container>
      </header>
      <main className="flex-1">
        <Container>
          <Outlet />
        </Container>
      </main>
      <footer className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-2 py-4 font-mono text-xs text-muted">
          <span className="truncate">{session?.user.email}</span>
          <button type="button" onClick={signOut} className="min-h-11 uppercase tracking-wider hover:text-fg">Sign out</button>
        </Container>
      </footer>
    </div>
  )
}
