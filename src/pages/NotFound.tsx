import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { ArrowRight } from '../components/Icons'
import { KartSketch } from '../components/KartSketch'
import { useTitle } from '../lib/useTitle'

export function NotFound() {
  useTitle('Not found')
  return (
    <Container className="grid items-center gap-12 py-24 sm:py-32 md:grid-cols-[minmax(0,1fr)_22rem]">
      <div>
        <p className="eyebrow"><span className="eyebrow-num">404</span><span aria-hidden className="eyebrow-rule" />Wrong turn</p>
        <h1 className="title-display mt-4 text-[clamp(2.5rem,6vw,4rem)]">Nothing here.</h1>
        <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-muted">That page doesn't exist, or it hasn't been published yet.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-primary pop">Back to all projects <ArrowRight width={16} height={16} /></Link>
          <Link to="/reach-out" className="btn-secondary pop">Tell me what you were looking for</Link>
        </div>
      </div>
      <KartSketch draw className="mx-auto max-w-sm opacity-80" />
    </Container>
  )
}
