// A postage stamp with today's postmark, pinned to the corner of the letter. Decorative.
import { formatDate, todayISO } from '../lib/format'

export function Stamp() {
  const date = formatDate(todayISO()).toUpperCase()
  return (
    <div aria-hidden className="stamp">
      <svg viewBox="0 0 120 150" className="stamp-paper">
        <defs>
          {/* perforated edge: a row of holes punched out of the paper */}
          <mask id="stamp-perf">
            <rect width="120" height="150" fill="#fff" />
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i} fill="#000">
                <circle cx={6 + i * 10.8} cy="0" r="4" />
                <circle cx={6 + i * 10.8} cy="150" r="4" />
              </g>
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <g key={i} fill="#000">
                <circle cx="0" cy={5 + i * 10.8} r="4" />
                <circle cx="120" cy={5 + i * 10.8} r="4" />
              </g>
            ))}
          </mask>
        </defs>
        <rect width="120" height="150" mask="url(#stamp-perf)" className="stamp-sheet" />
        <rect x="11" y="11" width="98" height="128" rx="3" className="stamp-face" />
        {/* tiny kart */}
        <g className="stamp-ink" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 92 H48 L52 89 H72 L75 92 H96" />
          <circle cx="36" cy="92" r="9" />
          <circle cx="86" cy="93" r="7.5" />
          <path d="M50 89 L53 66 Q54 61 59 62 L60 89" />
          <path d="M76 89 L69 72" />
        </g>
        <text x="60" y="122" textAnchor="middle" className="stamp-text">HM</text>
        <text x="60" y="34" textAnchor="middle" className="stamp-small">FIRST CLASS</text>
      </svg>
      {/* postmark */}
      <svg viewBox="0 0 150 90" className="stamp-mark">
        <circle cx="45" cy="45" r="32" />
        <circle cx="45" cy="45" r="25" />
        <text x="45" y="42" textAnchor="middle" className="mark-text">{date.split(' ').slice(0, 2).join(' ')}</text>
        <text x="45" y="55" textAnchor="middle" className="mark-text">{date.split(' ')[2]}</text>
        <path d="M84 30 q8 -6 16 0 t16 0 t16 0 M84 45 q8 -6 16 0 t16 0 t16 0 M84 60 q8 -6 16 0 t16 0 t16 0" />
      </svg>
    </div>
  )
}
