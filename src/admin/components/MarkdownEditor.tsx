import { useState } from 'react'
import { Markdown } from '../../components/Markdown'
import { inputClass } from '../ui'

/** Markdown body with live preview: side by side on wide screens, Write/Preview tabs on phones. */
export function MarkdownEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const tabBtn = (t: typeof tab, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === t}
      onClick={() => setTab(t)}
      className={`relative min-h-11 px-3 font-mono text-xs uppercase tracking-wider ${tab === t ? 'text-fg after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-accent' : 'text-muted hover:text-fg'}`}
    >
      {label}
    </button>
  )
  return (
    <div>
      <div className="mb-1.5 flex items-end justify-between border-b border-line lg:border-0">
        <span id="md-label" className="pb-2 font-mono text-xs uppercase tracking-wider text-muted">Body</span>
        <div role="tablist" aria-label="Editor view" className="flex lg:hidden">
          {tabBtn('write', 'Write')}
          {tabBtn('preview', 'Preview')}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={tab === 'write' ? '' : 'hidden lg:block'}>
          <textarea
            aria-labelledby="md-label"
            className={`${inputClass} min-h-72 font-mono text-[15px] leading-relaxed lg:min-h-96`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={'What did you do? What went wrong? What\'s next?\n\n- Lists with a dash\n**bold**, [link](https://…)'}
          />
          <p className="mt-1.5 text-sm text-muted">Markdown: **bold**, - lists, 1. numbered, [text](url), | tables |</p>
        </div>
        <div className={`${tab === 'preview' ? '' : 'hidden lg:block'} min-h-72 rounded-md border border-line p-4 lg:min-h-96`} aria-label="Preview">
          <span className="mb-3 hidden font-mono text-xs uppercase tracking-wider text-muted lg:block">Preview</span>
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-sm text-muted">Nothing to preview yet.</p>}
        </div>
      </div>
    </div>
  )
}
