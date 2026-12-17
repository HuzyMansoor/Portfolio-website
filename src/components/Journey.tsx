// The "progress line": a project's life from its start date to today, with a dot for
// every build-log entry. Built only from real dates, so it grows as you post.
import type { LogEntry, ProjectStatus } from '../types'
import { daysBetween, formatDate, formatMonth, isISODate, todayISO } from '../lib/format'

interface Props {
  start: string
  entries: Pick<LogEntry, 'id' | 'date' | 'title'>[]
  status: ProjectStatus
  /** compact: a quiet strip on cards. full: bigger, and each dot jumps to its entry. */
  variant?: 'compact' | 'full'
  className?: string
}

export function Journey({ start, entries, status, variant = 'compact', className = '' }: Props) {
  const today = todayISO()
  const dated = entries.filter((e) => isISODate(e.date)).sort((a, b) => a.date.localeCompare(b.date))
  const first = dated[0]?.date
  const last = dated[dated.length - 1]?.date
  const from = isISODate(start) ? (first && first < start ? first : start) : (first ?? today)
  const ongoing = status === 'in progress'
  let to = ongoing ? today : (last ?? today)
  if (last && last > to) to = last
  const span = Math.max(1, daysBetween(from, to))
  const at = (d: string) => Math.min(100, Math.max(0, (daysBetween(from, d) / span) * 100))
  const fill = last ? at(last) : 0
  const full = variant === 'full'

  const summary =
    `Started ${formatDate(from)}. ` +
    (dated.length
      ? `${dated.length} build-log ${dated.length === 1 ? 'entry' : 'entries'}, latest ${formatDate(last!)}.`
      : 'No build-log entries yet.') +
    (ongoing ? ' Still in progress.' : '')

  return (
    <div className={`journey ${full ? 'journey-full' : ''} ${className}`}>
      <p className="sr-only">{summary}</p>
      <div className="journey-track" aria-hidden={!full}>
        <span className="journey-rest" />
        <span className="journey-fill" style={{ width: `${fill}%` }} />
        <span className="journey-start" style={{ left: '0%' }} />
        {dated.map((e) =>
          full ? (
            <a
              key={e.id}
              href={`#update-${e.id}`}
              className={`journey-dot ${at(e.date) < 18 ? 'tip-start' : at(e.date) > 82 ? 'tip-end' : ''}`}
              style={{ left: `${at(e.date)}%` }}
            >
              <span className="sr-only">{`${formatDate(e.date)}: ${e.title}`}</span>
              <span aria-hidden className="journey-tip">
                <span className="data block text-muted">{formatDate(e.date)}</span>
                {e.title}
              </span>
            </a>
          ) : (
            <span key={e.id} className="journey-dot" style={{ left: `${at(e.date)}%` }} />
          ),
        )}
        {ongoing && <span className="journey-now" style={{ left: '100%' }} />}
      </div>
      <div aria-hidden className="journey-labels data">
        <span>{formatMonth(from)}</span>
        <span>{ongoing ? 'Now' : formatMonth(to)}</span>
      </div>
    </div>
  )
}
