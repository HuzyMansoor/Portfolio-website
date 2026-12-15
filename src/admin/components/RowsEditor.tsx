import { IconButton, inputClass } from '../ui'

type Row = Record<'a' | 'b', string>
const X = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
const Up = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m6 15 6-6 6 6" /></svg>

/** Editable list of two-field rows (link label + URL, spec label + value). */
export function RowsEditor({ label, rows, onChange, placeholders, types = ['text', 'text'], addLabel }: {
  label: string
  rows: Row[]
  onChange: (rows: Row[]) => void
  placeholders: [string, string]
  types?: [string, string]
  addLabel: string
}) {
  const set = (i: number, k: keyof Row, v: string) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const move = (i: number) => { const n = [...rows]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n) }
  return (
    <fieldset>
      <legend className="mb-1.5 font-mono text-xs uppercase tracking-wider text-muted">{label}</legend>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]">
            <input aria-label={`${placeholders[0]} ${i + 1}`} className={inputClass} type={types[0]} placeholder={placeholders[0]} value={r.a} onChange={(e) => set(i, 'a', e.target.value)} />
            <input aria-label={`${placeholders[1]} ${i + 1}`} className={`${inputClass} col-start-1 row-start-2 sm:col-start-auto sm:row-start-auto`} type={types[1]} placeholder={placeholders[1]} value={r.b} onChange={(e) => set(i, 'b', e.target.value)} />
            <div className="row-span-2 flex flex-col gap-1 sm:row-span-1 sm:flex-row">
              <IconButton label={`Move row ${i + 1} up`} disabled={i === 0} onClick={() => move(i)}><Up /></IconButton>
              <IconButton label={`Remove row ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))}><X /></IconButton>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...rows, { a: '', b: '' }])} className="mt-2 min-h-11 font-mono text-xs uppercase tracking-wider text-muted hover:text-fg">
        + {addLabel}
      </button>
    </fieldset>
  )
}
