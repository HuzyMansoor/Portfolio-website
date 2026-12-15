import { Container } from '../components/Container'
import { ArrowUpRight } from '../components/Icons'
import { site } from '../content/site'
import { useTitle } from '../lib/useTitle'

export function About() {
  useTitle('About')
  return (
    <>
      <Container className="max-w-3xl py-16 sm:py-24">
        <p className="lead text-muted">About</p>
        <h1 style={{ viewTransitionName: 'site-name' }} className="name-display mt-1 text-4xl sm:text-6xl">{site.name}</h1>
        <div className="mt-10 space-y-5 text-lg leading-relaxed">
          {site.bio.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>

        <section aria-labelledby="skills-heading" className="mt-16">
          <h2 id="skills-heading" className="title-display mb-6 text-2xl sm:text-3xl">Skills</h2>
          <dl className="divide-y divide-line border-y border-line">
            {site.skills.map((s) => (
              <div key={s.group} className="grid gap-2 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="font-medium text-muted">{s.group}</dt>
                <dd>{s.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="contact-heading" className="mt-16">
          <h2 id="contact-heading" className="title-display mb-6 text-2xl sm:text-3xl">Contact</h2>
          <ul className="space-y-3">
            {site.contact.map((c) => (
              <li key={c.label} className="grid grid-cols-[6rem_1fr] items-baseline gap-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <span className="font-medium text-muted">{c.label}</span>
                <a
                  href={c.href}
                  {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="link-underline inline-flex items-center gap-1.5 break-all"
                >
                  {c.value}
                  {c.href.startsWith('http') && <ArrowUpRight width={14} height={14} className="text-muted" />}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  )
}
