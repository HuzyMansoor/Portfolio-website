import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { useTitle } from '../lib/useTitle'

export function NotFound() {
  useTitle('Not found')
  return (
    <>
      <Container className="py-24 sm:py-32">
        <p className="label">Error 404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Nothing here.</h1>
        <p className="mt-4 text-muted">That page doesn't exist, or it hasn't been published yet.</p>
        <Link to="/" className="link-underline mt-8 inline-block">Back to all projects</Link>
      </Container>
    </>
  )
}
