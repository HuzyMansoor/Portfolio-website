// Admin-only data access. Everything here is still enforced by Row Level Security:
// if the logged-in user isn't in public.admins, every write fails in the database.
import { PROJECT_COLUMNS, UPDATE_COLUMNS, toProject, toUpdate } from '../lib/sources/supabase'
import { invalidateProjects } from '../lib/data'
import { supabaseConfig } from '../lib/config'
import { MEDIA_BUCKET, supabase } from '../lib/supabase'
import type { Project, Update } from '../types'
import type { LetterKind } from '../lib/messages'

export function db() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

export type ProjectInput = Omit<Project, 'id'> & { id?: string }
export type UpdateInput = Update

const clean = <T extends object>(o: T) => JSON.parse(JSON.stringify(o)) as T // drops undefined

// ---------- projects ----------
export async function listProjects(): Promise<Project[]> {
  const { data, error } = await db().from('projects').select(PROJECT_COLUMNS).order('sort_order').order('title')
  if (error) throw error
  return data.map(toProject)
}

export async function getProject(id: string): Promise<Project | null> {
  const { data, error } = await db().from('projects').select(PROJECT_COLUMNS).eq('id', id).maybeSingle()
  if (error) throw error
  return data ? toProject(data) : null
}

export async function saveProject(p: ProjectInput, isNew: boolean): Promise<Project> {
  const row = clean({
    ...p,
    specs: p.type === 'physical' ? (p.specs ?? []) : null,
    tech_stack: p.type === 'digital' ? (p.tech_stack ?? []) : null,
    sample: p.sample ?? false,
  })
  const q = !isNew && p.id
    ? db().from('projects').update(row).eq('id', p.id)
    : db().from('projects').insert(row)
  const { data, error } = await q.select(PROJECT_COLUMNS).single()
  if (error) throw friendly(error)
  invalidateProjects()
  return toProject(data)
}

export async function deleteProject(p: Project) {
  const { data: ups } = await db().from('updates').select('media').eq('project_id', p.id)
  const { error } = await db().from('projects').delete().eq('id', p.id)
  if (error) throw error
  invalidateProjects()
  // Best effort: remove the files too (the rows are already gone).
  const urls = [p.cover_image, ...(ups ?? []).flatMap((u) => (u.media as Update['media']).flatMap((m) => [m.url, m.poster_url ?? '']))]
  await removeFiles(urls)
}

/** Saves a new order. sort_order becomes 10, 20, 30… */
export async function reorderProjects(ordered: Project[]) {
  const changes = ordered
    .map((p, i) => ({ p, order: (i + 1) * 10 }))
    .filter(({ p, order }) => p.sort_order !== order)
  const results = await Promise.all(changes.map(({ p, order }) => db().from('projects').update({ sort_order: order }).eq('id', p.id)))
  const err = results.find((r) => r.error)?.error
  if (err) throw err
  invalidateProjects()
}

// ---------- updates ----------
export type UpdateRow = Update & { project_title?: string }

export async function listUpdates(projectId?: string): Promise<UpdateRow[]> {
  let q = db().from('updates').select(`${UPDATE_COLUMNS}, projects(title)`).order('date', { ascending: false }).order('created_at', { ascending: false })
  if (projectId) q = q.eq('project_id', projectId)
  const { data, error } = await q
  if (error) throw error
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((r: any) => ({ ...toUpdate(r), project_title: r.projects?.title }))
}

export async function getUpdate(id: string): Promise<Update | null> {
  const { data, error } = await db().from('updates').select(UPDATE_COLUMNS).eq('id', id).maybeSingle()
  if (error) throw error
  return data ? toUpdate(data) : null
}

/** Insert or update by id (new updates get their id on the client so uploads can use it). */
export async function saveUpdate(u: UpdateInput): Promise<Update> {
  const { data, error } = await db().from('updates').upsert(clean(u)).select(UPDATE_COLUMNS).single()
  if (error) throw friendly(error)
  invalidateProjects()
  return toUpdate(data)
}

export async function deleteUpdate(u: Update) {
  const { error } = await db().from('updates').delete().eq('id', u.id)
  if (error) throw error
  invalidateProjects()
  await removeFiles(u.media.flatMap((m) => [m.url, m.poster_url ?? '']))
}

// ---------- storage ----------
const publicPrefix = () => db().storage.from(MEDIA_BUCKET).getPublicUrl('').data.publicUrl

/** Storage path for a public URL in our bucket, or null for anything else (embeds, external links). */
export function storagePath(url: string): string | null {
  const prefix = publicPrefix()
  return url.startsWith(prefix) ? decodeURIComponent(url.slice(prefix.length)) : null
}

export async function removeFiles(urls: string[]) {
  const paths = [...new Set(urls.map(storagePath).filter((p): p is string => !!p))]
  if (!paths.length) return
  const { error } = await db().storage.from(MEDIA_BUCKET).remove(paths)
  if (error) console.warn('Could not delete some files:', error.message)
}

/**
 * Uploads with real progress (supabase-js has no progress callback, which matters for
 * videos on a phone connection). Returns the public URL.
 */
export async function uploadFile(blob: Blob, path: string, onProgress?: (fraction: number) => void): Promise<string> {
  const { data } = await db().auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Your session expired. Sign in again.')
  const { url: base, key } = supabaseConfig!
  const url = `${base}/storage/v1/object/${MEDIA_BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url)
    xhr.setRequestHeader('authorization', `Bearer ${token}`)
    xhr.setRequestHeader('apikey', key)
    xhr.setRequestHeader('content-type', blob.type || 'application/octet-stream')
    xhr.setRequestHeader('cache-control', 'max-age=31536000')
    xhr.setRequestHeader('x-upsert', 'false')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let msg = `Upload failed (${xhr.status})`
      try { msg = JSON.parse(xhr.responseText).message ?? msg } catch { /* keep default */ }
      if (/maximum allowed size|too large|413/i.test(msg + xhr.status)) msg = 'File is larger than the 50 MB storage limit.'
      reject(new Error(msg))
    }
    xhr.onerror = () => reject(new Error('Network error during upload. Check your connection and try again.'))
    xhr.send(blob)
  })
  onProgress?.(1)
  return db().storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}

// ---------- helpers ----------
function friendly(error: { code?: string; message: string }) {
  if (error.code === '23505') return new Error('That slug is already used by another project.')
  if (error.code === '23514') return new Error(`A field has an invalid value (${error.message}).`)
  if (error.code === '42501') return new Error("You don't have permission to do that. Are you signed in as the admin?")
  return new Error(error.message)
}

/** UUID that also works on plain-http LAN addresses (crypto.randomUUID needs https). */
export function uuid(): string {
  if (typeof crypto.randomUUID === 'function' && window.isSecureContext) return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Today in the user's time zone, as YYYY-MM-DD. */
export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
}

// ---------- letters (Reach out page) ----------
export type Letter = {
  id: string; created_at: string; name: string; email: string | null
  kind: LetterKind; body: string; read: boolean
}

export async function listLetters(): Promise<Letter[]> {
  const { data, error } = await db().from('messages').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data as Letter[]
}

export async function countUnreadLetters(): Promise<number> {
  const { count, error } = await db().from('messages').select('id', { count: 'exact', head: true }).eq('read', false)
  if (error) throw error
  return count ?? 0
}

export async function setLetterRead(id: string, read: boolean) {
  const { error } = await db().from('messages').update({ read }).eq('id', id)
  if (error) throw error
}

export async function deleteLetter(id: string) {
  const { error } = await db().from('messages').delete().eq('id', id)
  if (error) throw error
}
