import { trackSubmission } from './analytics'
import { getSupabase, supabaseConfigured } from './supabase'

export type FormTable =
  | 'donations'
  | 'volunteer_applications'
  | 'partner_inquiries'
  | 'support_requests'
  | 'contact_messages'
  | 'newsletter_subscribers'

/** Inserts one row. Tables are insert-only for anonymous visitors (see supabase/migrations). */
export async function submitForm(table: FormTable, row: Record<string, unknown>) {
  if (!supabaseConfigured) {
    // shortcut: without Lovable Cloud env vars, dev builds log instead of saving; production builds fail loudly.
    if (import.meta.env.DEV) {
      console.info(`[dev] would insert into ${table}`, row)
      return
    }
    throw new Error('The form service is not configured yet.')
  }
  const { error } = await (await getSupabase()).from(table).insert(row)
  // 23505 = unique violation: an existing newsletter subscriber signing up again is fine.
  if (error && error.code !== '23505') throw new Error(error.message)
  trackSubmission(table)
}
