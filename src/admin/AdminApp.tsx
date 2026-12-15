// /admin: lazy-loaded, never linked from the public site, not indexed by search engines.
import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AdminLayout } from './AdminLayout'
import { AuthProvider, RequireAdmin } from './auth'
import { Inbox } from './pages/Inbox'
import { Login } from './pages/Login'
import { ProjectForm } from './pages/ProjectForm'
import { ProjectsList } from './pages/ProjectsList'
import { UpdateForm } from './pages/UpdateForm'
import { UpdatesList } from './pages/UpdatesList'

function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    document.title = 'Admin'
    return () => meta.remove()
  }, [])
}

export function AdminApp() {
  useNoIndex()
  if (!supabase) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24">
        <h1 className="text-2xl font-semibold">Supabase isn't configured</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Add <code className="font-mono text-sm">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-sm">VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code className="font-mono text-sm">.env.local</code>{' '}
          (or to Vercel's environment variables) and restart. See the README.
        </p>
      </div>
    )
  }
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<ProjectsList />} />
          <Route path="projects/new" element={<ProjectForm />} />
          <Route path="projects/:id" element={<ProjectForm />} />
          <Route path="updates" element={<UpdatesList />} />
          <Route path="updates/new" element={<UpdateForm />} />
          <Route path="updates/:id" element={<UpdateForm />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="*" element={<p className="py-16 text-muted">Not found.</p>} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export { AdminApp as Component }
