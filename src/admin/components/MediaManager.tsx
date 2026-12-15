import { useRef, useState, type Dispatch, type DragEvent, type SetStateAction } from 'react'
import { CubeIcon } from '../../components/Icons'
import { DEFAULT_ORBIT } from '../../components/ModelViewer'
import { parseEmbed } from '../../lib/embed'
import type { MediaItem } from '../../types'
import { uploadFile, uuid } from '../api'
import { MB, MODEL_WARN, VIDEO_LIMIT, compressImage, contentType, extOf, fmtSize, kindOf, videoPoster } from '../media'
import { IconButton, Notice, inputClass } from '../ui'

export type Item = MediaItem & {
  key: string
  status: 'uploading' | 'done' | 'error'
  progress?: number
  error?: string
  note?: string
  fileName?: string
}

export const toItems = (media: MediaItem[]): Item[] => media.map((m) => ({ ...m, key: uuid(), status: 'done' }))
export const toMedia = (items: Item[]): MediaItem[] =>
  items.filter((i) => i.status === 'done').map(({ key: _k, status: _s, progress: _p, error: _e, note: _n, fileName: _f, ...m }) => m)

const Up = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m6 15 6-6 6 6" /></svg>
const Down = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
const X = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>

export function MediaManager({ items, setItems, folder, onRemoved }: {
  items: Item[]
  setItems: Dispatch<SetStateAction<Item[]>>
  folder: string
  onRemoved: (urls: string[]) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [embedUrl, setEmbedUrl] = useState('')
  const [embedError, setEmbedError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  const patch = (key: string, p: Partial<Item>) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i)))

  async function addFile(file: File) {
    const key = uuid()
    const kind = kindOf(file)
    const base: Item = { key, type: kind === 'unsupported' ? 'image' : kind, url: '', status: 'uploading', progress: 0, fileName: file.name }

    if (kind === 'unsupported') {
      setItems((l) => [...l, { ...base, status: 'error', error: `"${file.name}" isn't a supported file. Use images, videos (MP4/MOV/WebM) or 3D models (.glb, or .stl).` }])
      return
    }
    if (kind === 'video' && file.size > VIDEO_LIMIT) {
      setItems((l) => [...l, {
        ...base, status: 'error',
        error: `This video is ${fmtSize(file.size)}, over the 50 MB limit. Upload it to YouTube (Unlisted is fine) or Instagram, then paste the link under "Add a YouTube or Instagram link" below. Embeds also load faster for visitors.`,
      }])
      return
    }
    if (kind === 'model' && file.size > VIDEO_LIMIT) {
      setItems((l) => [...l, { ...base, status: 'error', error: `This model is ${fmtSize(file.size)}, over the 50 MB limit. In SolidWorks, re-export with Draco compression on, or hide fasteners/hardware first.` }])
      return
    }

    let note: string | undefined
    if (kind === 'video' && extOf(file) === 'mov') note = 'iPhone .mov (HEVC) may not play in Chrome or Firefox. For best results set iPhone Settings › Camera › Formats › Most Compatible, or use a YouTube embed.'
    if (kind === 'model' && file.size > MODEL_WARN) note = `Large model (${fmtSize(file.size)}, over 25 MB). Visitors on phones will wait a while: in SolidWorks, re-export with Draco compression on, or export a simplified assembly (hide fasteners/hardware).`
    setItems((l) => [...l, { ...base, note }])

    try {
      if (kind === 'image') {
        const { blob, ext } = await compressImage(file)
        patch(key, { note: `${fmtSize(file.size)} → ${fmtSize(blob.size)}` })
        const url = await uploadFile(blob, `${folder}/${uuid()}.${ext}`, (p) => patch(key, { progress: p }))
        patch(key, { url, status: 'done' })
      } else if (kind === 'model') {
        // STL → GLB in the browser, so the public viewer only ever loads GLB.
        let glb: Blob = new Blob([file], { type: 'model/gltf-binary' })
        if (extOf(file) === 'stl') {
          patch(key, { note: 'Converting STL to GLB…' })
          const { stlToGlb } = await import('../model')
          glb = await stlToGlb(file)
          patch(key, { note: `Converted STL to GLB (${fmtSize(file.size)} → ${fmtSize(glb.size)}). STL has no colors or animation: a GLB export from SolidWorks looks better.` + (note ? ` ${note}` : '') })
        }
        const url = await uploadFile(glb, `${folder}/${uuid()}.glb`, (p) => patch(key, { progress: p * 0.9 }))
        // Poster from the first render, so the page shows something before the 3D viewer loads.
        const { renderPoster } = await import('../model')
        const posterBlob = await renderPoster(glb, DEFAULT_ORBIT)
        let poster_url: string | undefined
        if (posterBlob) {
          const ext = posterBlob.type === 'image/webp' ? 'webp' : 'png'
          poster_url = await uploadFile(posterBlob, `${folder}/${uuid()}-poster.${ext}`)
        }
        patch(key, { url, poster_url, status: 'done', progress: 1 })
      } else {
        const posterBlob = await videoPoster(file)
        const blob = new Blob([file], { type: contentType(file) })
        const total = file.size + (posterBlob?.size ?? 0)
        const url = await uploadFile(blob, `${folder}/${uuid()}.${extOf(file)}`, (p) => patch(key, { progress: (p * file.size) / total }))
        let poster_url: string | undefined
        if (posterBlob) {
          const ext = posterBlob.type === 'image/webp' ? 'webp' : 'jpg'
          poster_url = await uploadFile(posterBlob, `${folder}/${uuid()}-poster.${ext}`)
        }
        patch(key, { url, poster_url, status: 'done', progress: 1 })
      }
    } catch (e) {
      patch(key, { status: 'error', error: e instanceof Error ? e.message : String(e) })
    }
  }

  const addFiles = (files: FileList | null) => {
    if (!files) return
    for (const f of Array.from(files)) addFile(f)
  }

  const addPoster = async (key: string, file: File | undefined) => {
    if (!file) return
    try {
      const { blob, ext } = await compressImage(file, 1600)
      const url = await uploadFile(blob, `${folder}/${uuid()}-poster.${ext}`)
      const old = items.find((i) => i.key === key)?.poster_url
      if (old) onRemoved([old])
      patch(key, { poster_url: url })
    } catch (e) {
      patch(key, { note: e instanceof Error ? e.message : String(e) })
    }
  }

  const [rendering, setRendering] = useState<string | null>(null)
  const generatePoster = async (item: Item) => {
    setRendering(item.key)
    try {
      const { renderPoster } = await import('../model')
      const blob = await renderPoster(item.url, DEFAULT_ORBIT)
      if (!blob) throw new Error("Couldn't render this model in this browser. Upload a poster image instead.")
      const ext = blob.type === 'image/webp' ? 'webp' : 'png'
      const url = await uploadFile(blob, `${folder}/${uuid()}-poster.${ext}`)
      if (item.poster_url) onRemoved([item.poster_url])
      patch(item.key, { poster_url: url })
    } catch (e) {
      patch(item.key, { note: e instanceof Error ? e.message : String(e) })
    } finally {
      setRendering(null)
    }
  }

  const addEmbed = () => {
    setEmbedError(null)
    const url = embedUrl.trim()
    if (!url) return
    if (!parseEmbed(url)) {
      setEmbedError("That doesn't look like a YouTube or Instagram link. Paste the full link from the Share button.")
      return
    }
    setItems((l) => [...l, { key: uuid(), type: 'embed', url, status: 'done' }])
    setEmbedUrl('')
  }

  const move = (i: number, d: -1 | 1) => setItems((l) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n })
  const remove = (item: Item) => {
    if (item.status === 'done' && item.type !== 'embed') onRemoved([item.url, item.poster_url ?? ''].filter(Boolean))
    setItems((l) => l.filter((i) => i.key !== item.key))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  return (
    <div>
      <span className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">Media</span>

      {items.length > 0 && (
        <ol className="mb-4 space-y-3">
          {items.map((item, i) => (
            <li key={item.key} className="rounded-md border border-line p-3">
              <div className="flex gap-3">
                <Thumb item={item} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {item.type}{item.type === 'embed' && ` · ${parseEmbed(item.url)?.provider ?? ''}`}
                      </p>
                      <p className="truncate text-sm">{item.fileName ?? (item.type === 'embed' ? item.url : item.url.split('/').pop())}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><Up /></IconButton>
                      <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><Down /></IconButton>
                      <IconButton label="Remove" onClick={() => remove(item)}><X /></IconButton>
                    </div>
                  </div>
                  {item.status === 'uploading' && (
                    <div className="mt-2" role="progressbar" aria-label={`Uploading ${item.fileName}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((item.progress ?? 0) * 100)}>
                      <div className="h-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${(item.progress ?? 0) * 100}%` }} /></div>
                      <p className="mt-1 font-mono text-xs text-muted">Uploading {Math.round((item.progress ?? 0) * 100)}%</p>
                    </div>
                  )}
                  {item.note && item.status !== 'error' && <p className="mt-1 font-mono text-xs leading-relaxed text-muted">{item.note}</p>}
                </div>
              </div>
              {item.status === 'error' && <div className="mt-3"><Notice tone="error">{item.error}</Notice></div>}
              {item.status === 'done' && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <input aria-label="Caption" className={inputClass} placeholder="Caption (optional)" value={item.caption ?? ''} onChange={(e) => patch(item.key, { caption: e.target.value || undefined })} />
                  {item.type !== 'embed' && (
                    <input aria-label="Alt text" className={inputClass} placeholder={item.type === 'image' ? 'Alt text: what the image shows' : 'Alt text for the poster image'} value={item.alt ?? ''} onChange={(e) => patch(item.key, { alt: e.target.value || undefined })} />
                  )}
                  {item.type === 'model' && (
                    <input aria-label="Part name" className={inputClass} placeholder="Part name, e.g. Main frame weldment" value={item.part_name ?? ''} onChange={(e) => patch(item.key, { part_name: e.target.value || undefined })} />
                  )}
                  {item.type === 'model' && (
                    <button type="button" disabled={rendering !== null} onClick={() => generatePoster(item)} className="inline-flex min-h-11 items-center text-left text-sm font-medium text-muted hover:text-fg disabled:opacity-50">
                      {rendering === item.key ? 'Rendering poster…' : item.poster_url ? 'Re-render poster from 3D view' : 'Make poster from 3D view'}
                    </button>
                  )}
                  {(item.type === 'video' || item.type === 'model') && (
                    <label className="inline-flex min-h-11 cursor-pointer items-center font-mono text-xs uppercase tracking-wider text-muted hover:text-fg">
                      {item.poster_url ? 'Replace poster image' : '+ Poster image'}
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { addPoster(item.key, e.target.files?.[0]); e.target.value = '' }} />
                    </label>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`rounded-md border border-dashed p-6 text-center transition-colors duration-150 ${dragging ? 'border-accent bg-surface' : 'border-line-strong'}`}
      >
        <button type="button" onClick={() => input.current?.click()} className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-bg px-4 text-sm font-medium hover:bg-surface">
          Add photos, videos or 3D models
        </button>
        <p className="mt-2 text-sm text-muted">
          <span className="hidden sm:inline">or drag files here. </span>Photos are resized and compressed automatically. Videos up to 50 MB. 3D models: .glb (best) or .stl, up to 50 MB.
        </p>
        <input ref={input} type="file" multiple accept="image/*,video/*,.glb,.stl,model/gltf-binary,model/stl" className="sr-only" tabIndex={-1} onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
      </div>

      <div className="mt-4">
        <label htmlFor="embed-url" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">Add a YouTube or Instagram link</label>
        <div className="flex gap-2">
          <input id="embed-url" type="url" inputMode="url" className={inputClass} placeholder="https://youtu.be/… or https://www.instagram.com/reel/…" value={embedUrl}
            onChange={(e) => setEmbedUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addEmbed() } }} />
          <button type="button" onClick={addEmbed} className="min-h-11 shrink-0 rounded-md border border-line-strong px-4 text-sm font-medium hover:bg-surface">Add</button>
        </div>
        {embedError && <p role="alert" className="mt-1.5 text-sm text-[#C42B1C] dark:text-[#FF8A7A]">{embedError}</p>}
      </div>
    </div>
  )
}

export const pendingUploads = (items: Item[]) => items.filter((i) => i.status === 'uploading').length
export const MAX_MB = VIDEO_LIMIT / MB

function Thumb({ item }: { item: Item }) {
  const box = 'size-16 shrink-0 overflow-hidden rounded-sm border border-line bg-surface sm:size-20'
  if (item.type === 'image' && item.url) return <img src={item.url} alt="" className={`${box} object-cover`} />
  if ((item.type === 'video' || item.type === 'model') && item.poster_url) return <img src={item.poster_url} alt="" className={`${box} object-cover`} />
  return (
    <span className={`${box} flex items-center justify-center font-mono text-[10px] uppercase text-muted`}>
      {item.type === 'model' ? <CubeIcon width={20} height={20} /> : item.type === 'embed' ? 'link' : item.type}
    </span>
  )
}
