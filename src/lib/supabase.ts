import type { SupabaseClient } from '@supabase/supabase-js'

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
export const supabaseConfigured = !!(supabaseUrl && key)

let client: Promise<SupabaseClient> | undefined
/** Loaded on first use so the Supabase SDK stays out of the initial page bundle. */
export const getSupabase = () => (client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(supabaseUrl!, key!)))
