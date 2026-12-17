import { lazy, Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import { supabaseConfig } from '../lib/config'
import { Footer } from './Footer'
import { Header } from './Header'

// Owner shortcuts: only fetched when Supabase is set up AND this browser holds a saved
// sign-in. Everyone else never downloads it.
const OwnerBar = lazy(() => import('../admin/OwnerBar').then((m) => ({ default: m.OwnerBar })))
function hasSavedSignIn() {
  if (!supabaseConfig) return false
  try {
    return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))
  } catch {
    return false
  }
}

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
      {hasSavedSignIn() && (
        <Suspense fallback={null}>
          <OwnerBar />
        </Suspense>
      )}
      <ScrollRestoration />
    </div>
  )
}
