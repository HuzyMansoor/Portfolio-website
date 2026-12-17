// A line drawing of the go-kart, side view. On the first visit it draws itself in,
// stroke by stroke, while the welcome plays. Purely decorative (aria-hidden).
import type { CSSProperties } from 'react'

const d = (ms: number) => ({ '--sd': `${ms}ms` }) as CSSProperties

export function KartSketch({ draw, start = 0, className = '' }: { draw: boolean; start?: number; className?: string }) {
  const t = (ms: number) => d(start + ms)
  return (
    <svg
      viewBox="0 0 520 300"
      aria-hidden
      className={`kart-sketch ${draw ? 'sketch-draw' : ''} ${className}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* soft ground shadow */}
      <ellipse cx="262" cy="268" rx="214" ry="9" className="sk-shadow" />

      {/* chassis: the long rail, nose and rear bumper (accent) */}
      <g className="sk-accent" strokeWidth="2.25">
        <path pathLength={1} className="sk" style={t(0)} d="M58 236 H176 Q190 236 198 230 H326 Q340 230 348 236 H448 Q470 236 472 222" />
        <path pathLength={1} className="sk" style={t(250)} d="M348 236 Q378 200 446 204 Q468 206 472 222" />
        <path pathLength={1} className="sk" style={t(400)} d="M58 236 Q44 236 44 222 V206" />
      </g>

      <g className="sk-ink" strokeWidth="1.6">
        {/* engine block, head and exhaust */}
        <rect pathLength={1} className="sk" style={t(500)} x="66" y="166" width="64" height="46" rx="7" />
        <rect pathLength={1} className="sk" style={t(650)} x="80" y="146" width="38" height="20" rx="4" />
        <path pathLength={1} className="sk" style={t(750)} d="M84 178 H112 M84 188 H112 M84 198 H112" />
        <path pathLength={1} className="sk" style={t(850)} d="M66 192 Q46 192 42 176 Q40 166 50 164" />

        {/* bucket seat */}
        <path pathLength={1} className="sk" style={t(700)} d="M166 230 L175 150 Q177 135 192 137 L204 139 Q215 141 213 154 L206 212 Q205 228 222 230" />

        {/* steering column and wheel, pedal */}
        <path pathLength={1} className="sk" style={t(900)} d="M334 230 L288 162" />
        <ellipse pathLength={1} className="sk" style={t(1050)} cx="284" cy="156" rx="20" ry="5" transform="rotate(-34 284 156)" />
        <path pathLength={1} className="sk" style={t(1100)} d="M398 232 L406 214" />

        {/* rear wheel */}
        <circle pathLength={1} className="sk" style={t(300)} cx="122" cy="226" r="40" />
        <circle pathLength={1} className="sk" style={t(500)} cx="122" cy="226" r="25" />
        <circle pathLength={1} className="sk" style={t(650)} cx="122" cy="226" r="6" />

        {/* front wheel */}
        <circle pathLength={1} className="sk" style={t(450)} cx="404" cy="232" r="34" />
        <circle pathLength={1} className="sk" style={t(600)} cx="404" cy="232" r="21" />
        <circle pathLength={1} className="sk" style={t(750)} cx="404" cy="232" r="5" />
      </g>

      {/* motion lines */}
      <g className="sk-faint" strokeWidth="1.25">
        <path pathLength={1} className="sk" style={t(1250)} d="M14 196 H40" />
        <path pathLength={1} className="sk" style={t(1320)} d="M4 214 H30" />
        <path pathLength={1} className="sk" style={t(1390)} d="M18 232 H38" />
      </g>
    </svg>
  )
}
