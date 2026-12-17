import type { ReactNode } from 'react'

/** "02 — Projects" eyebrow, a serif heading and a short line under it. */
export function SectionHead({ id, index, eyebrow, title, intro, aside, className = '' }: {
  id: string
  index?: string
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-3 ${className}`}>
      <div className="max-w-2xl">
        <p className="eyebrow">
          {index && <span className="eyebrow-num">{index}</span>}
          <span aria-hidden className="eyebrow-rule" />
          {eyebrow}
        </p>
        <h2 id={id} className="title-display mt-4 text-[clamp(2rem,4.5vw,3rem)]">{title}</h2>
        {intro && <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">{intro}</p>}
      </div>
      {aside}
    </div>
  )
}
