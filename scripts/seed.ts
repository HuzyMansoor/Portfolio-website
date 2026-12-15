// Copies the Phase 1 local content (src/content/*.ts + public/media/*) into Supabase.
//
//   npm run seed                 seed everything (skips projects whose slug already exists)
//   npm run seed -- --no-samples leave out projects marked sample: true
//   npm run seed -- --replace    delete + re-create projects that already exist (and their updates)
//
// Needs SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SECRET_KEY, read from .env.local / .env.seed.
// The secret key bypasses Row Level Security: it must NEVER be prefixed with VITE_ or used in the browser.

import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { projects } from '../src/content/projects.ts'
import { updates } from '../src/content/updates.ts'
import type { MediaItem } from '../src/types.ts'

const args = new Set(process.argv.slice(2))
const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY
if (!url || !secret) {
  console.error('Missing SUPABASE_URL (or VITE_SUPABASE_URL) and/or SUPABASE_SECRET_KEY. See .env.example.')
  process.exit(1)
}

const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } })
const BUCKET = 'media'
const MIME: Record<string, string> = {
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.glb': 'model/gltf-binary',
}

const uploaded = new Map<string, string>()

/** "/media/x.jpg" -> uploads public/media/x.jpg and returns its public URL. Other URLs pass through. */
async function migrateUrl(path: string, folder: string): Promise<string> {
  if (!path.startsWith('/')) return path
  if (uploaded.has(path)) return uploaded.get(path)!
  const file = join('public', path)
  if (!existsSync(file)) {
    console.warn(`  ! missing local file ${file}: kept the original URL; fix it in the admin portal`)
    return path
  }
  const ext = extname(file).toLowerCase()
  const key = `${folder}/${randomUUID()}${ext}`
  const { error } = await db.storage.from(BUCKET).upload(key, await readFile(file), {
    contentType: MIME[ext] ?? 'application/octet-stream',
    cacheControl: '31536000',
  })
  if (error) throw new Error(`Upload failed for ${file}: ${error.message}`)
  const publicUrl = db.storage.from(BUCKET).getPublicUrl(key).data.publicUrl
  uploaded.set(path, publicUrl)
  console.log(`  ↑ ${path}`)
  return publicUrl
}

async function migrateMedia(media: MediaItem[], folder: string): Promise<MediaItem[]> {
  const out: MediaItem[] = []
  for (const m of media) {
    out.push({
      ...m,
      url: await migrateUrl(m.url, folder),
      ...(m.poster_url ? { poster_url: await migrateUrl(m.poster_url, folder) } : {}),
    })
  }
  return out
}

let created = 0
let skipped = 0
for (const p of projects) {
  if (p.sample && args.has('--no-samples')) {
    console.log(`- ${p.slug}: sample, skipped (--no-samples)`)
    continue
  }
  const { data: existing, error: findErr } = await db.from('projects').select('id').eq('slug', p.slug).maybeSingle()
  if (findErr) throw findErr
  if (existing) {
    if (!args.has('--replace')) {
      console.log(`- ${p.slug}: already in Supabase, skipped (use --replace to overwrite)`)
      skipped++
      continue
    }
    const { error } = await db.from('projects').delete().eq('id', existing.id)
    if (error) throw error
    console.log(`- ${p.slug}: deleted existing copy (--replace)`)
  }

  console.log(`+ ${p.slug}`)
  const { id: _localId, ...fields } = p
  const projectId = randomUUID()
  const row = {
    ...fields,
    id: projectId,
    cover_image: await migrateUrl(p.cover_image, `projects/${projectId}`),
    specs: p.specs ?? null,
    tech_stack: p.tech_stack ?? null,
    sample: p.sample ?? false,
  }
  const { error: insErr } = await db.from('projects').insert(row)
  if (insErr) throw new Error(`Insert failed for project ${p.slug}: ${insErr.message}`)

  // Keep the file's order for same-date entries: later in the file = posted later.
  const mine = updates.filter((u) => u.project_id === p.id)
  for (const [i, u] of mine.entries()) {
    const { id: _uid, project_id: _pid, ...ufields } = u
    const updateId = randomUUID()
    const { error } = await db.from('updates').insert({
      ...ufields,
      id: updateId,
      project_id: projectId,
      media: await migrateMedia(u.media, `updates/${updateId}`),
      created_at: new Date(Date.now() + i).toISOString(),
    })
    if (error) throw new Error(`Insert failed for update "${u.title}": ${error.message}`)
    console.log(`  + update ${u.date} ${u.title}`)
  }
  created++
}

console.log(`\nDone: ${created} project(s) created, ${skipped} skipped, ${uploaded.size} file(s) uploaded.`)
