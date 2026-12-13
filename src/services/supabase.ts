import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Quita espacios, saltos de línea y comillas que a veces se pegan al copiar las variables.
const clean = (v?: string) => (v ?? '').replace(/\s+/g, '').replace(/^["']|["']$/g, '')

export const SUPABASE_URL = clean(import.meta.env.VITE_SUPABASE_URL)
  .replace(/\/+$/, '')
  .replace(/\/(rest|auth)\/v1.*$/, '')
export const SUPABASE_KEY = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)

console.info('[supabase] url:', SUPABASE_URL, '| key:', SUPABASE_KEY.slice(0, 15) + '…', `(${SUPABASE_KEY.length} caracteres)`)

export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null
export const supabaseEnabled = supabase !== null