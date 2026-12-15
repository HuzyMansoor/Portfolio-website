import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabaseConfig } from '../lib/config'
import { CloseIcon } from './Icons'

// The hidden way into /admin: tap your name in the top bar 6 times.
//
// The password is NOT stored anywhere in this site's code (anything in the code
// ships to every visitor's browser, so anyone could read it). It is checked by
// Supabase against your admin account, exactly like /admin/login, and the
// database's security rules still decide what that account can change.
// Supabase also rate-limits sign-in attempts, so guessing isn't practical.

const adminEmail = (import.meta.env.MODE === 'artifact' ? '' : import.meta.env.VITE_ADMIN_EMAIL?.trim()) || ''

export function AdminGate({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pwRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [email, setEmail] = useState(adminEmail)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    dialog?.showModal()
    pwRef.current?.focus() // showModal moves focus to the first button; put it in the password box instead
    let alive = true
    // Already signed in on this device? Go straight to the admin portal.
    if (supabaseConfig) {
      import('../lib/supabase').then(async ({ supabase }) => {
        const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } }
        if (alive && data.session) navigate('/admin')
      })
    }
    return () => {
      alive = false
      if (dialog?.open) dialog.close()
      opener?.focus()
    }
  }, [navigate])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabaseConfig) return
    setBusy(true)
    setError(null)
    const { supabase } = await import('../lib/supabase')
    const result = await supabase!.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (result.error) {
      setPassword('')
      setError(result.error.message === 'Invalid login credentials' ? 'Wrong password.' : result.error.message)
      return
    }
    navigate('/admin')
  }

  const input =
    'mt-1.5 block w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-base text-fg outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30'

  return (
    <dialog
      ref={ref}
      aria-labelledby="gate-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50"
    >
      <form onSubmit={submit} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <KeyIcon />
            <h2 id="gate-title" className="title-display mt-3 text-2xl">Admin</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted hover:border-line-strong hover:text-fg"
          >
            <CloseIcon />
          </button>
        </div>

        {!supabaseConfig ? (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            The admin portal isn't available here. It works on your real site once Supabase is set up (see the README).
          </p>
        ) : (
          <>
            {!adminEmail && (
              <label className="mt-5 block text-sm font-medium">
                Email
                <input
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={input}
                />
              </label>
            )}
            {/* Hidden username field so password managers know which account this is. */}
            {adminEmail && <input type="email" autoComplete="username" value={adminEmail} readOnly hidden />}
            <label className="mt-5 block text-sm font-medium">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                ref={pwRef}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={input}
              />
            </label>
            {error && (
              <p role="alert" className="mt-3 text-sm text-[#C42B1C] dark:text-[#FF8A7A]">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary pop mt-6 w-full justify-center disabled:opacity-60">
              {busy ? 'Checking…' : 'Unlock'}
            </button>
          </>
        )}
      </form>
    </dialog>
  )
}

function KeyIcon() {
  return (
    <span className="inline-flex size-10 items-center justify-center rounded-full bg-surface text-accent" aria-hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="15" r="4" />
        <path d="M10.85 12.15 19 4M18 5l2 2M15 8l2 2" />
      </svg>
    </span>
  )
}
