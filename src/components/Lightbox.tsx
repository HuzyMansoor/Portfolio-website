import { useEffect, useRef } from 'react'
import type { MediaItem } from '../types'
import { ChevronLeft, ChevronRight, CloseIcon } from './Icons'

interface Props {
  images: MediaItem[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}

// Native <dialog>: focus is trapped, Esc closes, background is inert.
export function Lightbox({ images, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const item = images[index]
  const many = images.length > 1

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    dialog?.showModal()
    return () => {
      root.style.overflow = prevOverflow
      if (dialog?.open) dialog.close()
      opener?.focus()
    }
  }, [])

  const go = (d: number) => onIndex((index + d + images.length) % images.length)

  return (
    <dialog
      ref={ref}
      aria-label={item.caption ?? item.alt ?? 'Image viewer'}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (!many) return
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-[rgb(8_8_9_/_0.96)] p-0 text-[#EDEBE7] backdrop:bg-transparent"
    >
      <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="flex items-center justify-between px-4 py-3 font-mono text-xs">
          <span aria-live="polite">{many ? `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}` : ''}</span>
          <button type="button" onClick={onClose} aria-label="Close image viewer" className="inline-flex size-10 items-center justify-center rounded-md border border-white/20 hover:bg-white/10">
            <CloseIcon />
          </button>
        </div>
        <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-6 sm:px-16" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img src={item.url} alt={item.alt ?? ''} className="max-h-full min-h-0 max-w-full rounded-sm object-contain" />
          {item.caption && <figcaption className="max-w-prose text-center font-mono text-xs text-white/75">{item.caption}</figcaption>}
          {many && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-black/40 hover:bg-white/10 sm:left-4">
                <ChevronLeft />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-black/40 hover:bg-white/10 sm:right-4">
                <ChevronRight />
              </button>
            </>
          )}
        </figure>
      </div>
    </dialog>
  )
}
