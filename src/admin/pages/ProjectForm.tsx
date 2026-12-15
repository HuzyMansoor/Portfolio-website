import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { Project, ProjectStatus, ProjectType } from '../../types'
import { deleteProject, getProject, listProjects, listUpdates, removeFiles, saveProject, slugify, today, uuid } from '../api'
import { CoverField } from '../components/CoverField'
import { RowsEditor } from '../components/RowsEditor'
import { useUnsavedGuard } from '../useUnsavedGuard'
import { useLoad } from '../useLoad'
import { ActionBar, Badge, Button, Confirm, Notice, PageHeader, Select, Spinner, TextArea, TextInput, Toggle, inputClass } from '../ui'

type Form = {
  id: string; title: string; slug: string; type: ProjectType; status: ProjectStatus; tagline: string; summary: string
  cover_image: string; cover_alt: string; start_date: string; tags: string; my_role: string; contributions: string
  links: { a: string; b: string }[]; specs: { a: string; b: string }[]; tech: string; published: boolean; sample: boolean; sort_order: number
}

const toForm = (p: Project): Form => ({
  id: p.id, title: p.title, slug: p.slug, type: p.type, status: p.status, tagline: p.tagline, summary: p.summary,
  cover_image: p.cover_image, cover_alt: p.cover_alt, start_date: p.start_date, tags: p.tags.join(', '),
  my_role: p.my_role, contributions: p.my_contributions.join('\n'),
  links: p.external_links.map((l) => ({ a: l.label, b: l.url })),
  specs: (p.specs ?? []).map((s) => ({ a: s.label, b: s.value })),
  tech: (p.tech_stack ?? []).join(', '), published: p.published, sample: !!p.sample, sort_order: p.sort_order,
})

const list = (s: string, sep: RegExp) => s.split(sep).map((x) => x.trim()).filter(Boolean)

const fromForm = (f: Form): Project => ({
  id: f.id, slug: f.slug, title: f.title.trim(), type: f.type, status: f.status, tagline: f.tagline.trim(), summary: f.summary.trim(),
  cover_image: f.cover_image, cover_alt: f.cover_alt.trim(), start_date: f.start_date, tags: list(f.tags, /,/),
  my_role: f.my_role.trim(), my_contributions: list(f.contributions, /\n/),
  external_links: f.links.filter((l) => l.a.trim() && l.b.trim()).map((l) => ({ label: l.a.trim(), url: l.b.trim() })),
  specs: f.specs.filter((s) => s.a.trim()).map((s) => ({ label: s.a.trim(), value: s.b.trim() })),
  tech_stack: list(f.tech, /,/), sort_order: f.sort_order, published: f.published, sample: f.sample || undefined,
})

export function ProjectForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const loaded = useLoad(async () => {
    if (isNew) {
      const all = await listProjects()
      const blank: Form = {
        id: uuid(), title: '', slug: '', type: 'physical', status: 'in progress', tagline: '', summary: '', cover_image: '',
        cover_alt: '', start_date: today(), tags: '', my_role: '', contributions: '', links: [], specs: [], tech: '',
        published: false, sample: false, sort_order: (all.length + 1) * 10,
      }
      return { form: blank, updates: [] }
    }
    const p = await getProject(id)
    if (!p) throw new Error('Project not found.')
    return { form: toForm(p), updates: await listUpdates(p.id) }
  }, [id])

  const [form, setForm] = useState<Form | null>(null)
  const [initial, setInitial] = useState('')
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [replaced, setReplaced] = useState<string[]>([])

  useEffect(() => {
    if (loaded.data) {
      setForm(loaded.data.form)
      setInitial(JSON.stringify(loaded.data.form))
    }
  }, [loaded.data])

  const dirty = useMemo(() => !!form && JSON.stringify(form) !== initial, [form, initial])
  useUnsavedGuard(dirty && !saving)

  if (loaded.error) return <div className="py-10"><Notice tone="error">{loaded.error}</Notice></div>
  if (!form) return <Spinner />

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setSaved(false)
    setForm((f) => (f ? { ...f, [k]: v } : f))
  }

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
    setError(null)
    if (!form.title.trim()) return setError('Add a title.')
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug)) return setError('The URL slug can only use lowercase letters, numbers and single dashes.')
    if (form.cover_image && !form.cover_alt.trim()) return setError('Describe the cover image in "Cover alt text" (for screen readers and SEO).')
    setSaving(true)
    try {
      const saved = await saveProject(fromForm(form), isNew)
      await removeFiles(replaced.filter((u) => u !== saved.cover_image))
      setReplaced([])
      const f = toForm(saved)
      setForm(f)
      setInitial(JSON.stringify(f))
      setSaved(true)
      if (isNew) navigate(`/admin/projects/${saved.id}`, { replace: true })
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
      await deleteProject(fromForm(form))
      setInitial(JSON.stringify(form))
      navigate('/admin', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setSaving(false)
    }
  }

  const updates = loaded.data?.updates ?? []

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title={isNew ? 'New project' : form.title || 'Untitled'}>
        {!isNew && form.published && (
          <a href={`/projects/${form.slug}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm hover:bg-surface">View live ↗</a>
        )}
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <TextInput label="Title" required value={form.title} onChange={(e) => {
            set('title', e.target.value)
            if (!slugTouched) set('slug', slugify(e.target.value))
          }} />
          <TextInput label="URL slug" hint={<>Page address: /projects/<span className="font-mono">{form.slug || '…'}</span></>} value={form.slug}
            onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)) }} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          <div className="grid gap-6 sm:grid-cols-3">
            <Select label="Type" value={form.type} onChange={(e) => set('type', e.target.value as ProjectType)}>
              <option value="physical">Physical</option>
              <option value="digital">Digital</option>
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => set('status', e.target.value as ProjectStatus)}>
              <option value="in progress">In progress</option>
              <option value="complete">Complete</option>
              <option value="paused">Paused</option>
            </Select>
            <TextInput label="Start date" type="date" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
          </div>
          <TextInput label="Tagline" hint="One line, shown on the card." value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          <TextArea label="Summary" rows={5} value={form.summary} onChange={(e) => set('summary', e.target.value)} />
          <TextInput label="My role" hint='Short, e.g. "CAD lead and fabrication on a 4-person team".' value={form.my_role} onChange={(e) => set('my_role', e.target.value)} />
          <TextArea label="My contributions" hint="One per line." rows={5} value={form.contributions} onChange={(e) => set('contributions', e.target.value)} />

          {form.type === 'physical' ? (
            <RowsEditor label="Specs" rows={form.specs} onChange={(r) => set('specs', r)} placeholders={['Label (e.g. Engine)', 'Value (e.g. 212cc 4-stroke)']} addLabel="Add spec" />
          ) : (
            <TextInput label="Tech stack" hint="Comma-separated, e.g. React, TypeScript, Supabase" value={form.tech} onChange={(e) => set('tech', e.target.value)} />
          )}
          <RowsEditor label="Links" rows={form.links} onChange={(r) => set('links', r)} placeholders={['Label (e.g. Team site)', 'https://…']} types={['text', 'url']} addLabel="Add link" />
          <TextInput label="Tags" hint="Comma-separated." value={form.tags} onChange={(e) => set('tags', e.target.value)} />
        </div>

        <aside className="space-y-6">
          <div className="space-y-4 rounded-md border border-line p-4">
            <Toggle label="Published" hint={form.published ? 'Visible on the site.' : 'Draft: only you can see it.'} checked={form.published} onChange={(v) => set('published', v)} />
            <Toggle label="Sample content" hint="Shows a Sample label." checked={form.sample} onChange={(v) => set('sample', v)} />
          </div>
          <CoverField value={form.cover_image} folder={`projects/${form.id}`} onChange={(url) => {
            if (form.cover_image) setReplaced((r) => [...r, form.cover_image])
            set('cover_image', url)
          }} />
          <div>
            <label htmlFor="cover-alt" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">Cover alt text</label>
            <input id="cover-alt" className={inputClass} placeholder="What the image shows" value={form.cover_alt} onChange={(e) => set('cover_alt', e.target.value)} />
          </div>

          {!isNew && (
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Build log ({updates.length})</h2>
                <Link to={`/admin/updates/new?project=${form.id}`} className="font-mono text-xs uppercase tracking-wider text-fg underline decoration-accent underline-offset-4">+ New update</Link>
              </div>
              <ul className="divide-y divide-line border-y border-line">
                {updates.map((u) => (
                  <li key={u.id}>
                    <Link to={`/admin/updates/${u.id}`} className="flex min-h-11 items-center justify-between gap-3 py-2 hover:bg-surface">
                      <span className="min-w-0"><span className="block font-mono text-xs text-muted">{u.date}</span><span className="block truncate text-sm">{u.title}</span></span>
                      <Badge live={u.published} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!isNew && (
            <Button variant="danger" className="w-full" onClick={() => setConfirmDelete(true)}>Delete project</Button>
          )}
        </aside>
      </div>

      <ActionBar>
        {error && <p role="alert" className="mr-auto text-sm text-[#C42B1C] dark:text-[#FF8A7A]">{error}</p>}
        {saved && !dirty && !error && <p role="status" className="mr-auto font-mono text-xs uppercase tracking-wider text-muted">Saved</p>}
        <Link to="/admin" className="inline-flex min-h-11 items-center px-3 text-sm text-muted hover:text-fg">Back</Link>
        <Button type="submit" variant="primary" disabled={saving || (!dirty && !isNew)}>{saving ? 'Saving…' : isNew ? 'Create project' : 'Save'}</Button>
      </ActionBar>

      <Confirm
        open={confirmDelete}
        title={`Delete "${form.title}"?`}
        body={<>This permanently deletes the project, its {updates.length} update{updates.length === 1 ? '' : 's'} and their uploaded files. It can't be undone.</>}
        confirmLabel="Delete forever"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  )
}
