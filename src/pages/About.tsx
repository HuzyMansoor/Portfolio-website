import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { ArrowRight, ArrowUpRight, BoltIcon, CodeIcon, CubeIcon, SparkIcon } from '../components/Icons'
import { site } from '../content/site'
import { getLogEntries, getProjects } from '../lib/data'
import { formatDate, formatMonth, isISODate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { useTitle } from '../lib/useTitle'

const skillIcons = { cad: CubeIcon, fabrication: SparkIcon, electrical: BoltIcon, software: CodeIcon } as const

/** Numbers taken from your real projects and build log, never typed in by hand. */
function useStats() {
  const state = useAsync(() => Promise.all([getProjects(), getLogEntries()]), [])
  if (state.status !== 'ready') return null
  const [projects, log] = state.data
  const real = projects.filter((p) => !p.sample)
  const starts = real.map((p) => p.start_date).filter(isISODate).sort()
  const stats = [
    { value: String(real.length), label: real.length === 1 ? 'project' : 'projects' },
    { value: String(log.length), label: log.length === 1 ? 'build-log entry' : 'build-log entries' },
  ]
  if (starts[0]) stats.push({ value: formatMonth(starts[0]), label: 'building since' })
  if (log[0]) stats.push({ value: formatDate(log[0].date), label: 'latest update' })
  return stats
}

function Portrait() {
  const initials = site.name.split(' ').map((w) => w[0]).join('')
  return (
    <div className="portrait">
      {site.portrait ? (
        <img src={site.portrait} alt={site.portraitAlt} className="size-full object-cover" />
      ) : (
        <span aria-hidden className="portrait-initials">{initials}</span>
      )}
    </div>
  )
}

export function About() {
  useTitle('About')
  const stats = useStats()
  return (
    <Container className="py-16 sm:py-24">
      {/* Intro */}
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <div className="max-w-2xl">
          <p className="eyebrow"><span aria-hidden className="eyebrow-rule !ml-0" />About</p>
          <h1 style={{ viewTransitionName: 'site-name' }} className="name-display mt-4 text-[clamp(2.75rem,7vw,4.75rem)]">{site.name}</h1>
          <div className="lead mt-8 space-y-5 text-fg">
            {site.bio.map((para) => <p key={para}>{para}</p>)}
          </div>
        </div>
        <Portrait />
      </div>

      {/* At a glance */}
      {stats && (
        <dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-[1.25rem] border border-line bg-line sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-bg p-5 sm:p-6">
              <dt className="label">{s.label[0].toUpperCase() + s.label.slice(1)}</dt>
              <dd className="title-display mt-2 text-2xl sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Skills */}
      <section aria-labelledby="skills-heading" className="mt-24">
        <p className="eyebrow"><span className="eyebrow-num">01</span><span aria-hidden className="eyebrow-rule" />What I work with</p>
        <h2 id="skills-heading" className="title-display mt-4 text-[clamp(2rem,4.5vw,3rem)]">Skills</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {site.skills.map((s) => {
            const Icon = skillIcons[s.icon as keyof typeof skillIcons] ?? CubeIcon
            return (
              <li key={s.group} className="skill-card">
                <span className="skill-icon"><Icon width={20} height={20} /></span>
                <div className="min-w-0">
                  <h3 className="font-semibold tracking-tight">{s.group}</h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={s.group}>
                    {s.items.map((it) => (
                      <li key={it} className="rounded-full border border-line bg-bg px-3 py-1 text-[13px]">{it}</li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Contact */}
      <section aria-labelledby="contact-heading" className="mt-24">
        <p className="eyebrow"><span className="eyebrow-num">02</span><span aria-hidden className="eyebrow-rule" />Say hello</p>
        <h2 id="contact-heading" className="title-display mt-4 text-[clamp(2rem,4.5vw,3rem)]">Contact</h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Link to="/reach-out" className="contact-letter group">
            <span className="label">Best way to reach me</span>
            <span className="title-display mt-3 block text-3xl">Write me a letter</span>
            <span className="mt-3 block max-w-md leading-relaxed text-muted">
              An idea for my next build, something you need made, or thoughts on my work. I read every one.
            </span>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium">
              Start writing <ArrowRight width={15} height={15} className="transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </Link>
          <ul className="divide-y divide-line rounded-[1.25rem] border border-line">
            {site.contact.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-150 hover:bg-surface"
                >
                  <span className="min-w-0">
                    <span className="label block">{c.label}</span>
                    <span className="block truncate font-medium">{c.value}</span>
                  </span>
                  <ArrowUpRight className="shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                  {c.href.startsWith('http') && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Container>
  )
}
