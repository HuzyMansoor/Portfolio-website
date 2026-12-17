import { useState } from 'react'
import { parseEmbed } from '../lib/embed'
import type { MediaItem } from '../types'
import { ExpandIcon } from './Icons'
import { ModelViewer } from './ModelViewer'
import { Lightbox } from './Lightbox'

const frame = 'overflow-hidden rounded-xl border border-line bg-surface'

function Caption({ item }: { item: MediaItem }) {
  if (!item.caption) return null
  return <figcaption className="mt-2.5 text-sm leading-relaxed text-muted">{item.caption}</figcaption>
}

function ImageTile({ item, cropped, onOpen }: { item: MediaItem; cropped: boolean; onOpen: () => void }) {
  return (
    <figure>
      <button type="button" onClick={onOpen} className={`group relative block w-full cursor-zoom-in ${frame}`}>
        <img
          src={item.url}
          alt={item.alt ?? ''}
          loading="lazy"
          decoding="async"
          className={`w-full transition-opacity duration-150 group-hover:opacity-90 ${cropped ? 'aspect-[4/3] object-cover' : 'mx-auto h-auto max-h-[68vh] object-contain'}`}
        />
        <span aria-hidden className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
          <ExpandIcon width={14} height={14} />
        </span>
        <span className="sr-only">Open image{item.caption ? `: ${item.caption}` : ''}</span>
      </button>
      <Caption item={item} />
    </figure>
  )
}

function VideoTile({ item }: { item: MediaItem }) {
  return (
    <figure>
      <video
        src={item.url}
        poster={item.poster_url}
        controls
        muted
        playsInline
        preload="metadata"
        aria-label={item.alt ?? item.caption ?? 'Video'}
        className={`w-full ${frame}`}
      />
      <Caption item={item} />
    </figure>
  )
}

function EmbedTile({ item }: { item: MediaItem }) {
  const embed = parseEmbed(item.url)
  if (!embed) {
    return (
      <figure className={`${frame} p-4 text-sm text-muted`}>
        Can't embed this link.{' '}
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="link-underline text-fg">Open it</a>
      </figure>
    )
  }
  const tall = embed.provider === 'instagram' || embed.vertical
  return (
    <figure className={tall ? 'mx-auto w-full max-w-sm' : ''}>
      <div className={`${frame} ${embed.provider === 'instagram' ? 'aspect-[4/5]' : embed.vertical ? 'aspect-[9/16]' : 'aspect-video'}`}>
        <iframe
          src={embed.src}
          title={item.caption ?? (embed.provider === 'youtube' ? 'YouTube video' : 'Instagram post')}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="size-full"
        />
      </div>
      <Caption item={item} />
    </figure>
  )
}

function ModelTile({ item }: { item: MediaItem }) {
  return (
    <figure>
      <ModelViewer
        src={item.url}
        poster={item.poster_url}
        alt={item.alt ?? item.caption ?? '3D model'}
        stageClassName="aspect-[4/3] sm:aspect-[16/10]"
        corner={
          item.part_name && (
            <span className="rounded-full border border-line bg-bg px-2.5 py-1 text-xs font-medium text-fg shadow-sm">{item.part_name}</span>
          )
        }
      />
      <Caption item={item} />
    </figure>
  )
}

export function MediaGallery({ media }: { media: MediaItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  if (!media.length) return null

  const images = media.filter((m) => m.type === 'image')

  // Layout: consecutive images form a run. A run of 1 is full width at natural ratio;
  // longer runs sit two-up, cropped to 4:3, and an odd one out at the end goes full width.
  const wide: boolean[] = media.map(() => true)
  for (let i = 0; i < media.length; ) {
    if (media[i].type !== 'image') { i++; continue }
    let j = i
    while (j < media.length && media[j].type === 'image') j++
    const len = j - i
    if (len > 1) for (let k = i; k < j; k++) wide[k] = len % 2 === 1 && k === j - 1
    i = j
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {media.map((m, i) => {
        const span = wide[i] ? 'sm:col-span-2' : ''
        return (
          <div key={`${m.url}-${i}`} className={span}>
            {m.type === 'image' && <ImageTile item={m} cropped={!wide[i]} onOpen={() => setOpen(images.indexOf(m))} />}
            {m.type === 'video' && <VideoTile item={m} />}
            {m.type === 'embed' && <EmbedTile item={m} />}
            {m.type === 'model' && <ModelTile item={m} />}
          </div>
        )
      })}
      {open !== null && <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}
