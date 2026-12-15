import { useCallback, useEffect, useState } from 'react'

/** Like useAsync, plus reload() and setData() for optimistic edits. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps)
  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    return run().then(
      (d) => { setData(d); setLoading(false) },
      (e) => { setError(e instanceof Error ? e.message : String(e)); setLoading(false) },
    )
  }, [run])
  useEffect(() => { reload() }, [reload])
  return { data, setData, error, loading, reload }
}
