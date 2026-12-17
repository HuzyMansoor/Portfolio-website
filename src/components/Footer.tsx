import { Link, useLocation } from 'react-router-dom'
import { site } from '../content/site'
import { getLogEntries } from '../lib/data'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { Container } from './Container'
import { ArrowRight, ArrowUp } from './Icons'

function toTop() {
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
}

export function Footer() {
  const { pathname } = useLocation()
  const log = useAsync(() => getLogEntries(), [])
  const latest = log.status === 'ready' ? log.data[0] : undefined
  const onLetterPage = pathname.startsWith('/reach-out')

  return (
    <footer className="mt-32">
      {!onLetterPage && (
        <Container>
          <Link to="/reach-out" className="footer-cta group">
            <span>
              <span className="label block">Reach out</span>
              <span className="title-display mt-2 block text-[clamp(1.6rem,3.6vw,2.5rem)]">
                Got an idea for what I should build next?
              </span>
            </span>
            <span className="btn-primary pop shrink-0">
              Write me a letter <ArrowRight width={16} height={16} className="!translate-y-0 transition-transform duration-200 group-hover:!translate-x-1" />
            </span>
          </Link>
        </Container>
      )}
      <div className="mt-16 border-t border-line">
        <Container className="grid gap-10 py-12 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-16">
          <div>
            <p className="font-display text-xl font-semibold tracking-tight">{site.name}</p>
            <p className="mt-2 text-sm text-muted">Designed, built and documented by hand.</p>
            {latest && (
              <p className="mt-1 text-sm text-muted">
                Last build-log entry <time dateTime={latest.date} className="data">{formatDate(latest.date)}</time>
              </p>
            )}
          </div>
          <nav aria-label="Footer">
            <p className="label mb-3">Explore</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/#work" className="hover:text-accent-text">Projects</Link></li>
              <li><Link to="/about" className="hover:text-accent-text">About</Link></li>
              <li><Link to="/reach-out" className="hover:text-accent-text">Reach out</Link></li>
            </ul>
          </nav>
          <div className="flex flex-col items-start gap-4 sm:items-end">
            <button type="button" onClick={toTop} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3.5 py-2 text-sm font-medium pop hover:border-fg">
              Back to top <ArrowUp width={14} height={14} />
            </button>
            <span className="data text-muted">© {new Date().getFullYear()}</span>
          </div>
        </Container>
      </div>
    </footer>
  )
}
