import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Update } from '../../types'
import { deleteUpdate, getUpdate, listProjects, removeFiles, saveUpdate, today, uuid } from '../api'
import { MarkdownEditor } from '../components/MarkdownEditor'
import { MediaManager, pendingUploads, toItems, toMedia, type Item } from '../components/MediaManager'
import { useUnsavedGuard } from '../useUnsavedGuard'
import { useLoad } from '../useLoad'
import { ActionBar, Badge, Button, Confirm, Notice, PageHeader, Select, Spinner, TextInput } from '../ui'

const LAST_PROJECT = 'admin:lastProject'
const remember = (id: string) => { try { localStorage.setItem(LAST_PROJECT, id) } catch { /* ignore */ } }
const recall = () => { try { return localStorage.getItem(LAST_PROJECT) } catch { return null } }

type Fields = Omit<Update, 'media'>

export function UpdateForm() {
  const { id } = useParams()
  const isNew = !id
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const loaded = useLoad(async () => {
    const projects = await listProjects()
    if (isNew) {
      const wanted = params.get('project') ?? recall()
      const project = projects.find((p) => p.id === wanted) ?? projects[0]
      const fresh: Update = { id: uuid(), project_id: project?.id ?? '', date: today(), title: '', body: '', media: [], published: false }
      return { projects, update: fresh }
    }
    const update = await getUpdate(id)
    if (!update) throw new Error('Update not found.')
    return { projects, update }
  }, [id])

  const [fields, setFields] = useState<Fields | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [initial, setInitial] = useState('')
  const [removed, setRemoved] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedAs, setSavedAs] = useState<'draft' | 'live' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!loaded.data) return
    const { media, ...rest } = loaded.data.update
    setFields(rest)
    const it = toItems(media)
    setItems(it)
    setInitial(JSON.stringify([rest, toMedia(it)]))
  }, [loaded.data])

  const snapshot = useMemo(() => JSON.stringify([fields, toMedia(items)]), [fields, items])
  const pending = pendingUploads(items)
  const dirty = !!fields && (snapshot !== initial || pending > 0)
  useUnsavedGuard(dirty && !saving)

  if (loaded.error) return <div className="py-10"><Notice tone="error">{loaded.error}</Notice></div>
  if (!fields || !loaded.data) return <Spinner />
  const projects = loaded.data.projects
  if (projects.length === 0) {
    return <div className="py-10"><Notice>Create a project first. <Link className="underline" to="/admin/projects/new">New project</Link></Notice></div>
  }
  const project = projects.find((p) => p.id === fields.project_id)

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    setSavedAs(null)
    setFields((f) => (f ? { ...f, [k]: v } : f))
  }

  const save = async (published: boolean) => {
    setError(null)
    if (!fields.title.trim()) return setError('Add a title.')
    if (!fields.project_id) return setError('Pick a project.')
    if (pending) return setError(`Wait for ${pending} upload${pending > 1 ? 's' : ''} to finish.`)
    const failed = items.filter((i) => i.status === 'error').length
    if (failed) return setError('Remove the media items that failed (marked in red) before saving.')
    setSaving(true)
    try {
      const saved = await saveUpdate({ ...fields, title: fields.title.trim(), media: toMedia(items), published })
      const stillUsed = new Set(saved.media.flatMap((m) => [m.url, m.poster_url]))
      await removeFiles(removed.filter((u) => !stillUsed.has(u)))
      setRemoved([])
      remember(saved.project_id)
      const { media, ...rest } = saved
      setFields(rest)
      setInitial(JSON.stringify([rest, media]))
      setSavedAs(published ? 'live' : 'draft')
      if (isNew) navigate(`/admin/updates/${saved.id}`, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setConfirmDelete(false)
    setSaving(true)
    try {
      await deleteUpdate({ ...fields, media: toMedia(items) })
      setInitial(snapshot)
      navigate(`/admin/updates?project=${fields.project_id}`, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title={isNew ? 'New update' : 'Edit update'}>
        {!isNew && <Badge live={fields.published} />}
      </PageHeader>

      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Select label="Project" value={fields.project_id} onChange={(e) => set('project_id', e.target.value)}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}{p.published ? '' : ' (draft)'}</option>)}
          </Select>
          <TextInput label="Date" type="date" required value={fields.date} onChange={(e) => set('date', e.target.value)} />
        </div>
        <TextInput label="Title" required placeholder="e.g. Rear axle mounted" value={fields.title} onChange={(e) => set('title', e.target.value)} />
        <MarkdownEditor value={fields.body} onChange={(v) => set('body', v)} />
        <MediaManager items={items} setItems={(v) => { setSavedAs(null); setItems(v) }} folder={`updates/${fields.id}`} onRemoved={(urls) => setRemoved((r) => [...r, ...urls])} />
        {project && !project.published && (
          <Notice tone="warn">"{project.title}" is a draft project, so this update won't show on the site even when published, until the project is published too.</Notice>
        )}
        {!isNew && (
          <div className="pt-4">
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete update</Button>
          </div>
        )}
      </div>

      <ActionBar>
        {error && <p role="alert" className="mr-auto w-full text-sm text-[#C42B1C] sm:w-auto dark:text-[#FF8A7A]">{error}</p>}
        {!error && pending > 0 && <p role="status" className="mr-auto font-mono text-xs uppercase tracking-wider text-muted">Uploading {pending}…</p>}
        {!error && !pending && savedAs && !dirty && (
          <p role="status" className="mr-auto font-mono text-xs uppercase tracking-wider text-muted">
            {savedAs === 'live' ? 'Published' : 'Draft saved'}
            {savedAs === 'live' && project?.published && <> · <a className="text-fg underline decoration-accent underline-offset-4" href={`/projects/${project.slug}#update-${fields.id}`} target="_blank" rel="noopener">View</a></>}
          </p>
        )}
        {fields.published ? (
          <>
            <Button disabled={saving} onClick={() => save(false)}>Unpublish</Button>
            <Button variant="primary" disabled={saving || pending > 0 || !dirty} onClick={() => save(true)}>{saving ? 'Saving…' : 'Save'}</Button>
          </>
        ) : (
          <>
            <Button disabled={saving || pending > 0} onClick={() => save(false)}>Save draft</Button>
            <Button variant="primary" disabled={saving || pending > 0} onClick={() => save(true)}>{saving ? 'Saving…' : 'Publish'}</Button>
          </>
        )}
      </ActionBar>

      <Confirm
        open={confirmDelete}
        title="Delete this update?"
        body={<>"{fields.title || 'Untitled'}" and its uploaded files will be permanently deleted.</>}
        confirmLabel="Delete forever"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
