import type { Update } from '../types'
import { Markdown } from './Markdown'
import { MediaGallery } from './MediaGallery'

export function Timeline({ updates }: { updates: Update[] }) {
  if (!updates.length) {
    return <p className="font-mono text-sm text-muted">No updates yet.</p>
  }
  return (
    <ol className="relative">
      {updates.map((u, i) => {
        const anchor = `update-${u.id}`
        return (
          <li key={u.id} id={anchor} className="group relative scroll-mt-8 pb-16 pl-7 last:pb-0 sm:pl-10">
            {/* rail */}
            <span aria-hidden className="absolute bottom-0 left-[4.5px] top-3 w-px bg-line group-last:hidden" />
            {/* node */}
            <span
              aria-hidden
              className={`absolute left-0 top-[7px] size-2.5 rounded-full border ${i === 0 ? 'border-accent bg-accent' : 'border-line-strong bg-bg'}`}
            />
            <article aria-labelledby={`${anchor}-title`}>
              <a href={`#${anchor}`} className="font-mono text-xs tracking-wider text-muted hover:text-fg">
                <time dateTime={u.date}>{u.date}</time>
                <span className="sr-only"> (link to this update)</span>
              </a>
              <h3 id={`${anchor}-title`} className="mt-1.5 text-xl font-semibold tracking-tight">
                {u.title}
              </h3>
              <div className="mt-4 max-w-prose">
                <Markdown>{u.body}</Markdown>
              </div>
              {u.media.length > 0 && (
                <div className="mt-6">
                  <MediaGallery media={u.media} />
                </div>
              )}
            </article>
          </li>
        )
      })}
    </ol>
  )
}
