// Full Supabase client (auth, storage). Only the admin portal imports this, so public
// visitors never download it; the public site reads through a lighter client in sources/supabase.ts.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseConfig } from './config'

export { MEDIA_BUCKET } from './config'

export const supabase: SupabaseClient | null = supabaseConfig ? createClient(supabaseConfig.url, supabaseConfig.key) : null
