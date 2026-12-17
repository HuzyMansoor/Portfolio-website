// "Reach out" letters. Visitors can only SEND; reading happens in the admin Inbox.
// Sending goes through the database function public.send_message, which validates,
// filters bots and rate-limits on the server (see supabase/migrations/*_messages.sql).
import { PostgrestClient } from '@supabase/postgrest-js'
import { supabaseConfig } from './config'

export type LetterKind = 'idea' | 'request' | 'feedback' | 'hello' | 'other'

export const LETTER_KINDS: { value: LetterKind; label: string; prompt: string }[] = [
  { value: 'idea', label: 'An idea for your next project', prompt: 'I think you should build…' },
  { value: 'request', label: 'Something I need built', prompt: 'I need something that…' },
  { value: 'feedback', label: 'Thoughts on your work', prompt: 'I was looking at your…' },
  { value: 'hello', label: 'Just saying hi', prompt: 'I came across your site and…' },
  { value: 'other', label: 'Other', prompt: 'I wanted to tell you…' },
]

export interface LetterInput {
  name: string
  email: string
  kind: LetterKind
  body: string
  website: string // honeypot: must stay empty
  elapsedMs: number
}

/** False in the artifact preview and when Supabase isn't set up. */
export const canSendLetters = Boolean(supabaseConfig)

export async function sendLetter(l: LetterInput): Promise<void> {
  if (!supabaseConfig) throw new Error("Letters can't be sent from this preview.")
  const db = new PostgrestClient(`${supabaseConfig.url}/rest/v1`, { headers: { apikey: supabaseConfig.key } })
  const { error } = await db.rpc('send_message', {
    p_name: l.name,
    p_email: l.email,
    p_kind: l.kind,
    p_body: l.body,
    p_website: l.website,
    p_elapsed_ms: Math.round(l.elapsedMs),
  })
  if (error) throw new Error(error.code === 'P0001' ? error.message : "Your letter couldn't be sent. Please try again in a moment.")
}
