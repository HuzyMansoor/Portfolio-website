import { useState } from 'react'
import { LETTER_KINDS } from '../../lib/messages'
import { deleteLetter, listLetters, setLetterRead, type Letter } from '../api'
import { useLoad } from '../useLoad'
import { Button, Confirm, Notice, PageHeader, Spinner } from '../ui'

/** Tells the admin nav to refresh its unread count. */
export const LETTERS_CHANGED = 'letters-changed'
const announce = () => window.dispatchEvent(new Event(LETTERS_CHANGED))

const kindLabel = (k: Letter['kind']) => LETTER_KINDS.find((x) => x.value === k)?.label ?? k
const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export function Inbox() {
  const letters = useLoad(listLetters, [])
  const [open, setOpen] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Letter | null>(null)
  const [error, setError] = useState<string | null>(null)

  const patch = (id: string, read: boolean) =>
    letters.setData((list) => list?.map((l) => (l.id === id ? { ...l, read } : l)) ?? null)

  async function toggleRead(l: Letter, read: boolean) {
    setError(null)
    patch(l.id, read)
    try { await setLetterRead(l.id, read); announce() }
    catch (e) { patch(l.id, !read); setError(e instanceof Error ? e.message : String(e)) }
  }

  function expand(l: Letter) {
    const next = open === l.id ? null : l.id
    setOpen(next)
    if (next && !l.read) toggleRead(l, true)
  }

  async function confirmDelete() {
    const l = toDelete
    setToDelete(null)
    if (!l) return
    setError(null)
    try {
      await deleteLetter(l.id)
      letters.setData((list) => list?.filter((x) => x.id !== l.id) ?? null)
      announce()
    } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
  }

  const unread = letters.data?.filter((l) => !l.read).length ?? 0

  return (
    <>
      <PageHeader title="Inbox">
        {letters.data && <span className="text-sm text-muted">{unread ? `${unread} unread` : 'All read'}</span>}
      </PageHeader>
      <p className="-mt-3 mb-6 max-w-prose text-sm text-muted">Letters sent from the Reach out page. Only you can see these.</p>
      {(letters.error || error) && <div className="mb-4"><Notice tone="error">{letters.error || error}</Notice></div>}
      {letters.loading && !letters.data && <Spinner />}
      {letters.data && letters.data.length === 0 && <p className="py-10 text-muted">No letters yet.</p>}
      {letters.data && letters.data.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {letters.data.map((l) => {
            const isOpen = open === l.id
            return (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => expand(l)}
                  aria-expanded={isOpen}
                  aria-controls={`letter-${l.id}`}
                  className="flex min-h-14 w-full items-start gap-3 py-3 text-left hover:bg-surface"
                >
                  <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${l.read ? 'border border-line-strong' : 'bg-accent'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`truncate ${l.read ? '' : 'font-semibold'}`}>{l.name}</span>
                      <time dateTime={l.created_at} className="shrink-0 font-mono text-xs text-muted">{when(l.created_at)}</time>
                    </span>
                    <span className="block text-sm text-muted">{kindLabel(l.kind)}</span>
                    {!isOpen && <span className="mt-1 block truncate text-sm text-muted">{l.body}</span>}
                    <span className="sr-only">{l.read ? '' : 'Unread. '}{isOpen ? 'Collapse' : 'Open'} letter</span>
                  </span>
                </button>
                {isOpen && (
                  <div id={`letter-${l.id}`} className="pb-5 pl-5">
                    <div className="letter-paper !p-5 sm:!p-7">
                      <p className="letter-salutation">Dear Huzayfah,</p>
                      <p className="letter-text mt-3 whitespace-pre-wrap break-words">{l.body}</p>
                      <p className="letter-text mt-5 text-right">— {l.name}{l.email && <><br /><span className="text-sm text-muted">{l.email}</span></>}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {l.email && (
                        <a
                          href={`mailto:${l.email}?subject=${encodeURIComponent('Re: your letter')}`}
                          className="inline-flex min-h-11 items-center pop rounded-full border border-accent bg-accent px-5 text-sm font-medium text-accent-ink hover:brightness-110"
                        >Reply by email</a>
                      )}
                      <Button onClick={() => toggleRead(l, false)}>Mark unread</Button>
                      <Button variant="danger" onClick={() => setToDelete(l)}>Delete</Button>
                    </div>
                    {!l.email && <p className="mt-2 text-sm text-muted">They didn't leave an email, so you can't reply.</p>}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <Confirm
        open={toDelete !== null}
        title="Delete this letter?"
        body={<>The letter from {toDelete?.name} will be deleted for good.</>}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
