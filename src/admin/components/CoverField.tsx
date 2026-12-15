import { useState } from 'react'
import { uploadFile, uuid } from '../api'
import { compressImage, fmtSize } from '../media'
import { Notice } from '../ui'

/** Cover image picker: compresses in the browser, uploads, shows a preview. */
export function CoverField({ value, folder, onChange }: { value: string; folder: string; onChange: (url: string) => void }) {
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  const pick = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setProgress(0)
    try {
      const { blob, ext } = await compressImage(file)
      setNote(`${fmtSize(file.size)} → ${fmtSize(blob.size)}`)
      const url = await uploadFile(blob, `${folder}/cover-${uuid()}.${ext}`, setProgress)
      onChange(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setProgress(null)
    }
  }

  return (
    <div>
      <span className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">Cover image</span>
      <label className="group relative block cursor-pointer overflow-hidden rounded-md border border-dashed border-line-strong bg-surface transition-colors duration-150 hover:border-accent focus-within:border-accent">
        {value ? (
          <img src={value} alt="" className="aspect-[16/10] w-full object-cover" />
        ) : (
          <span className="flex aspect-[16/10] w-full items-center justify-center p-4 text-center text-sm text-muted">Tap to choose a cover image</span>
        )}
        {value && (
          <span className="absolute bottom-2 right-2 rounded-sm bg-bg px-2 py-1 font-mono text-[11px] uppercase tracking-wider">Replace</span>
        )}
        {progress !== null && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-line"><span className="block h-full bg-accent transition-[width] duration-150" style={{ width: `${progress * 100}%` }} /></span>
        )}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {note && !error && <p className="mt-1.5 font-mono text-xs text-muted">Compressed {note}</p>}
      {error && <div className="mt-2"><Notice tone="error">{error}</Notice></div>}
    </div>
  )
}
