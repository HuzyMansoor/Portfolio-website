// Supabase connection settings from the environment (.env.local locally, Vercel env vars in production).
// The publishable key is safe in the browser: Row Level Security decides what it can do.
// The artifact preview never reads them, so they aren't baked into that build at all.
const preview = import.meta.env.MODE === 'artifact'
const url = preview ? undefined : import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const key = preview ? undefined : import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Null when not configured, or in the artifact preview (which can't reach the network). */
export const supabaseConfig = import.meta.env.MODE !== 'artifact' && url && key ? { url, key } : null

export const MEDIA_BUCKET = 'media'
