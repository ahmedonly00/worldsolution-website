import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

let client: Promise<SupabaseClient> | undefined
// Loaded on first submit so the Supabase SDK stays out of the initial page bundle.
const getClient = () => (client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url!, key!)))

export type FormTable =
  | 'donations'
  | 'volunteer_applications'
  | 'partner_inquiries'
  | 'support_requests'
  | 'contact_messages'
  | 'newsletter_subscribers'

/** Inserts one row. Tables are insert-only for anonymous visitors (see supabase/migrations). */
export async function submitForm(table: FormTable, row: Record<string, unknown>) {
  if (!url || !key) {
    // shortcut: without Lovable Cloud env vars, dev builds log instead of saving; production builds fail loudly.
    if (import.meta.env.DEV) {
      console.info(`[dev] would insert into ${table}`, row)
      return
    }
    throw new Error('The form service is not configured yet.')
  }
  const { error } = await (await getClient()).from(table).insert(row)
  // 23505 = unique violation: an existing newsletter subscriber signing up again is fine.
  if (error && error.code !== '23505') throw new Error(error.message)
}
