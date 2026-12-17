import { formatDate } from '../lib/format'
import type { Update } from '../types'
import { Markdown } from './Markdown'
import { MediaGallery } from './MediaGallery'

export function Timeline({ updates }: { updates: Update[] }) {
  if (!updates.length) {
    return <p className="text-muted">No updates yet.</p>
  }
  return (
    <ol className="relative">
      {updates.map((u, i) => {
        const anchor = `update-${u.id}`
        const no = String(updates.length - i).padStart(2, '0')
        return (
          <li key={u.id} id={anchor} className="group relative scroll-mt-28 pb-20 pl-8 last:pb-0 sm:pl-12">
            {/* rail */}
            <span aria-hidden className="absolute bottom-0 left-[5px] top-4 w-px bg-line group-last:hidden" />
            {/* node */}
            <span
              aria-hidden
              className={`absolute left-0 top-[7px] size-[11px] rounded-full border-2 ${i === 0 ? 'border-accent bg-accent' : 'border-line-strong bg-bg'}`}
            />
            <article aria-labelledby={`${anchor}-title`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="entry-no" aria-hidden>{no}</span>
                <a href={`#${anchor}`} className="data text-muted hover:text-fg">
                  <time dateTime={u.date}>{formatDate(u.date)}</time>
                  <span className="sr-only"> (link to this update)</span>
                </a>
                {i === 0 && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent-text">Latest</span>}
              </div>
              <h3 id={`${anchor}-title`} className="title-display mt-3 text-2xl sm:text-[1.85rem]">
                {u.title}
              </h3>
              <div className="mt-4 max-w-prose">
                <Markdown>{u.body}</Markdown>
              </div>
              {u.media.length > 0 && (
                <div className="mt-8">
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
