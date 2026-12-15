import { Link } from 'react-router-dom'
import { site } from '../content/site'
import { Container } from './Container'

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line">
      <Container className="flex flex-col gap-3 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>
          <span className="font-display text-base font-semibold text-fg">{site.name}</span>
          <span className="mx-2" aria-hidden>·</span>
          Designed, built and documented by hand.
        </span>
        <span className="flex gap-5">
          <Link to="/about" className="hover:text-fg">About</Link>
          <span className="data">© {new Date().getFullYear()}</span>
        </span>
      </Container>
    </footer>
  )
}
