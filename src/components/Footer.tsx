import { site } from '../content/site'
import { Container } from './Container'

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <Container className="flex flex-col gap-2 py-8 font-mono text-xs text-muted sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span>Built and documented by hand.</span>
      </Container>
    </footer>
  )
}
