// Small form kit for the admin portal. Mobile-first: 16px inputs (no iOS zoom), 44px tap targets.
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

export const inputClass =
  'block w-full rounded-xl border border-line-strong bg-bg px-3.5 py-2.5 text-base text-fg placeholder:text-muted/70 transition-[border-color,box-shadow] duration-150 hover:border-muted focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)] focus:outline-none focus-visible:outline-none sm:text-[15px]'

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function TextInput({ label, hint, ...props }: { label: string; hint?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} className={inputClass} {...props} />
    </Field>
  )
}

export function TextArea({ label, hint, ...props }: { label: string; hint?: ReactNode } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea id={id} className={`${inputClass} min-h-28 leading-relaxed`} {...props} />
    </Field>
  )
}

export function Select({ label, hint, children, ...props }: { label: string; hint?: ReactNode; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <select id={id} className={`${inputClass} appearance-none bg-[length:12px] bg-[right_0.9rem_center] bg-no-repeat pr-9`} style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M2 4l4 4 4-4%27 fill=%27none%27 stroke=%27%23888%27 stroke-width=%271.5%27/%3E%3C/svg%3E")' }} {...props}>
        {children}
      </select>
    </Field>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="font-medium">{label}</label>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 ${checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface'}`}
      >
        <span className={`inline-block size-5 rounded-full bg-bg shadow-sm transition-transform duration-150 ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  )
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink border-accent hover:brightness-110',
  secondary: 'bg-bg text-fg border-line-strong hover:bg-surface hover:border-fg',
  ghost: 'bg-transparent text-fg border-transparent hover:bg-surface',
  danger: 'bg-bg text-[#C42B1C] dark:text-[#FF8A7A] border-line-strong hover:border-[#C42B1C]',
}
export function Button({ variant = 'secondary', className = '', ...props }: { variant?: Variant } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`pop inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium transition-[background-color,opacity,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

export function IconButton({ label, children, ...props }: { label: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-fg transition-colors duration-150 hover:bg-surface disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  )
}

export function Badge({ live }: { live: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${live ? 'bg-accent/10 text-accent-text' : 'bg-surface text-muted'}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${live ? 'bg-accent' : 'border border-muted'}`} />
      {live ? 'Live' : 'Draft'}
    </span>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'error'; children: ReactNode }) {
  const tones = {
    info: 'border-line bg-surface',
    warn: 'border-accent bg-surface',
    error: 'border-[#C42B1C] bg-surface',
  }
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border-l-2 border ${tones[tone]} px-4 py-3 text-sm leading-relaxed`}>{children}</div>
}

/** Bottom action bar that stays reachable with the phone keyboard and long forms. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-5 mt-10 border-t border-line bg-bg px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  )
}

/** Confirmation dialog on the native <dialog> element. */
export function Confirm({ open, title, body, confirmLabel, onConfirm, onCancel }: {
  open: boolean; title: string; body: ReactNode; confirmLabel: string; onConfirm: () => void; onCancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onCancel() }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-bg p-6 text-fg backdrop:bg-black/60"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-muted">{body}</div>
      <div className="mt-6 flex justify-end gap-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  )
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <p className="py-16 text-center text-sm text-muted">{label}…</p>
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-6 pt-8">
      <h1 className="title-display text-3xl sm:text-4xl">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
