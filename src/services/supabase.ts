import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Solo claves públicas (anon). Nunca pongas la service_role key en el frontend.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const supabaseEnabled = supabase !== null
