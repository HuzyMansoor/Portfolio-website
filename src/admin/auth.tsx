import type { Session } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { db } from './api'
import { Button, Spinner } from './ui'

type Auth = { session: Session | null; loading: boolean; isAdmin: boolean | null; signOut: () => Promise<void> }
const Ctx = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

  useEffect(() => {
    const client = db()
    client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = client.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // Ask the DATABASE whether this user is the admin (same check RLS uses).
  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return setIsAdmin(null)
    let alive = true
    db().rpc('is_admin').then(({ data, error }) => alive && setIsAdmin(!error && data === true))
    return () => { alive = false }
  }, [userId])

  const signOut = async () => {
    await db().auth.signOut()
  }
  return <Ctx.Provider value={{ session, loading, isAdmin, signOut }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, loading, isAdmin, signOut } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!session) return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />
  if (isAdmin === null) return <Spinner label="Checking access" />
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-5 py-24">
        <h1 className="text-2xl font-semibold">Not an admin account</h1>
        <p className="mt-3 text-muted">
          You're signed in as {session.user.email}, but this account isn't in the admins list, so the database won't
          allow any changes. See the README's "Make yourself the admin" step.
        </p>
        <Button className="mt-6" onClick={signOut}>Sign out</Button>
      </div>
    )
  }
  return <>{children}</>
}
