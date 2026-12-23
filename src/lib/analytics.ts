/**
 * Anonymous, cookie-free website analytics (table `page_views`, see supabase/migrations/*_analytics.sql).
 * Stored: page path, a per-tab visit id (sessionStorage, gone when the tab closes), and on the first page of a
 * visit the referring site's host, device type and time zone. Never stored: IP, user agent, query strings, cookies.
 * Skipped for bots, Do Not Track / Global Privacy Control, the admin area, dev builds and admins' own browsers.
 */
import { supabaseConfigured, supabaseUrl } from './supabase'
import type { FormTable } from './submit'
import { deviceType, referrerHost } from './visit'

const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
const SESSION = 'ws-visit'
/** Set on this browser once an admin signs in, so admins' own browsing doesn't count. */
const OPT_OUT = 'ws-no-analytics'
export function optOut() {
  try {
    localStorage.setItem(OPT_OUT, '1')
  } catch {
    /* storage blocked: nothing is tracked then anyway */
  }
}
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i

type Row = { session_id: string; kind: 'view' | 'submit'; entry: boolean; path: string; referrer?: string | null; utm_source?: string | null; device?: string; tz?: string; form?: FormTable }

function enabled() {
  if (!supabaseConfigured || import.meta.env.DEV || typeof window === 'undefined') return false
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (nav.webdriver || BOT.test(nav.userAgent) || nav.doNotTrack === '1' || nav.globalPrivacyControl) return false
  try {
    return !localStorage.getItem(OPT_OUT) && !location.pathname.startsWith('/admin')
  } catch {
    return false // storage blocked: don't guess
  }
}

/** The tab's visit id; `entry` is true the first time it's created. */
function visit(): { id: string; entry: boolean } {
  const existing = sessionStorage.getItem(SESSION)
  if (existing) return { id: existing, entry: false }
  const id = crypto.randomUUID()
  sessionStorage.setItem(SESSION, id)
  return { id, entry: true }
}

function send(row: Row) {
  // keepalive lets the request finish if the visitor is leaving the page; failures are ignored on purpose.
  void fetch(`${supabaseUrl}/rest/v1/page_views`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: key!, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  }).catch(() => {})
}

export function trackPageView(path: string) {
  if (!enabled()) return
  try {
    const v = visit()
    const row: Row = { session_id: v.id, kind: 'view', entry: v.entry, path: path.slice(0, 200) }
    if (v.entry) {
      row.referrer = referrerHost(document.referrer, location.hostname)
      row.utm_source = new URLSearchParams(location.search).get('utm_source')?.slice(0, 60) || null
      row.device = deviceType(innerWidth, matchMedia('(pointer: coarse)').matches)
      row.tz = Intl.DateTimeFormat().resolvedOptions().timeZone?.slice(0, 64)
    }
    send(row)
  } catch {
    // analytics must never break the page
  }
}

export function trackSubmission(form: FormTable) {
  if (!enabled()) return
  try {
    send({ session_id: visit().id, kind: 'submit', entry: false, path: location.pathname.slice(0, 200), form })
  } catch {
    // ignore
  }
}
