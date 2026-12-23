import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, CircleCheck, Inbox, Loader2, PenLine } from 'lucide-react'
import { money } from '@/content'
import type { ContentKey } from '@/content/defaults'
import { getSupabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { countChanges, PublishButton, timeAgo, type PublishStatus } from './publish'
import { sections, submissionIcons } from './sections'
import { submissionTables, type SubmissionTable } from './Submissions'

type Recent = { table: SubmissionTable; id: string; created_at: string; who: string; what: string }
type Counts = Record<string, { total: number; week: number }>

const WEEK = 7 * 24 * 3600 * 1000

/** A one-line summary of a submission for the activity feed. */
function summarize(table: SubmissionTable, r: Record<string, unknown>): Pick<Recent, 'who' | 'what'> {
  const s = (k: string) => (typeof r[k] === 'string' ? (r[k] as string) : '')
  switch (table) {
    case 'donations': return { who: s('name') || s('email'), what: `${s('frequency') === 'monthly' ? 'Monthly' : 'One-time'} donation${r.amount != null ? ` · ${money(Number(r.amount))}` : ''}` }
    case 'volunteer_applications': return { who: s('name'), what: 'Wants to volunteer' }
    case 'partner_inquiries': return { who: s('organization') || s('contact_person'), what: `Partnership enquiry${s('partnership_type') ? ` · ${s('partnership_type')}` : ''}` }
    case 'support_requests': return { who: s('name') || 'Someone', what: `Asked for help${s('need') ? ` · ${s('need')}` : ''}` }
    case 'contact_messages': return { who: s('name'), what: s('subject') || 'Sent a message' }
    case 'newsletter_subscribers': return { who: s('email'), what: 'Joined the newsletter' }
  }
}

export function useInbox() {
  const [counts, setCounts] = useState<Counts>()
  const [recent, setRecent] = useState<Recent[]>([])
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
      const sb = await getSupabase()
      const since = new Date(Date.now() - WEEK).toISOString()
      const res = await Promise.all(
        submissionTables.map(async ({ table }) => {
          const [latest, week] = await Promise.all([
            sb.from(table).select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(5),
            sb.from(table).select('id', { count: 'exact', head: true }).gte('created_at', since),
          ])
          return { table, latest, week }
        }),
      )
      const failed = res.find((x) => x.latest.error || x.week.error)
      if (failed) return setError((failed.latest.error ?? failed.week.error)!.message)
      setError('')
      const c: Counts = {}
      const r: Recent[] = []
      for (const { table, latest, week } of res) {
        c[table] = { total: latest.count ?? 0, week: week.count ?? 0 }
        for (const row of (latest.data ?? []) as Record<string, unknown>[]) r.push({ table, id: String(row.id), created_at: String(row.created_at), ...summarize(table, row) })
      }
      setCounts(c)
      setRecent(r.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8))
  }, [])
  useEffect(() => void reload(), [reload])
  return { counts, recent, error, reload }
}

export function Overview({ email, status, inbox, openContent, openTable }: {
  email: string
  status: PublishStatus
  inbox: ReturnType<typeof useInbox>
  openContent: (k: ContentKey) => void
  openTable: (t: SubmissionTable) => void
}) {
  const n = countChanges(status.changed)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const newThisWeek = inbox.counts ? Object.values(inbox.counts).reduce((s, c) => s + c.week, 0) : 0

  return (
    <div className="space-y-8 pb-12">
      <header>
        <p className="text-sm font-medium text-muted-foreground">{greet}{email ? `, ${email.split('@')[0]}` : ''}</p>
        <h1 className="mt-1 font-serif text-3xl md:text-4xl">Here’s what’s happening on your website.</h1>
      </header>

      {/* Publish status */}
      <section
        aria-label="Publish status"
        className={cn('flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center md:p-6', n && !status.building ? 'border-accent/50 bg-accent/10' : 'border-line bg-surface')}
      >
        <span className={cn('inline-flex size-12 shrink-0 items-center justify-center rounded-xl', n && !status.building ? 'bg-accent text-ink' : 'bg-primary/10 text-primary')}>
          {status.building ? <Loader2 className="size-6 animate-spin" aria-hidden /> : n ? <PenLine className="size-6" aria-hidden /> : <CircleCheck className="size-6" aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-lg font-semibold">
            {status.error ? 'Couldn’t check the live site' : status.loading ? 'Checking the live site…' : status.building ? 'Your latest changes are being published' : n ? `${n} saved ${n === 1 ? 'change isn’t' : 'changes aren’t'} live yet` : 'The live site is up to date'}
          </h2>
          <p className="text-muted-foreground">
            {status.error
              ? `${status.error}. It will try again shortly.`
              : status.building
              ? 'The update usually takes about 2 minutes.'
              : n
                ? `In ${status.changed.map((s) => s.label).join(', ')}. Publish to show ${n === 1 ? 'it' : 'them'} to visitors.`
                : status.lastPublished ? `Last published ${timeAgo(status.lastPublished)}.` : 'Edits you save will wait here until you publish them.'}
          </p>
        </div>
        {n > 0 && !status.building && <PublishButton status={status} className="h-11 px-5 text-base" />}
      </section>

      {/* Inbox */}
      <section aria-labelledby="inbox-title">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="inbox-title" className="font-serif text-2xl">Form submissions</h2>
          {inbox.counts && <p className="text-sm text-muted-foreground">{newThisWeek} new in the last 7 days</p>}
        </div>
        {inbox.error && (
          <p role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
            Couldn’t load the submission counts: {inbox.error}
            <button type="button" className="font-semibold underline" onClick={() => void inbox.reload()}>Try again</button>
          </p>
        )}
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {submissionTables.map(({ table, label }) => {
            const Icon = submissionIcons[table]
            const c = inbox.counts?.[table]
            return (
              <li key={table}>
                <button type="button" onClick={() => openTable(table)} className="group flex w-full items-center gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition hover:border-primary/40 hover:shadow-sm">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{label}</span>
                    <span className="block text-sm text-muted-foreground">
                      {c ? <><span className="font-semibold text-ink tabular-nums">{c.total}</span> total</> : '…'}
                    </span>
                  </span>
                  {!!c?.week && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-ink">+{c.week} new</span>}
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Activity */}
        <section aria-labelledby="activity-title">
          <h2 id="activity-title" className="font-serif text-2xl">Latest activity</h2>
          {inbox.error ? (
            <p className="mt-4 text-muted-foreground">Not available right now.</p>
          ) : !inbox.counts ? (
            <p className="mt-4 text-muted-foreground">Loading…</p>
          ) : inbox.recent.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center">
              <Inbox className="mx-auto size-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-medium">No submissions yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Donations, volunteer sign-ups and messages from the website will appear here.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
              {inbox.recent.map((r) => {
                const Icon = submissionIcons[r.table]
                return (
                  <li key={r.table + r.id}>
                    <button type="button" onClick={() => openTable(r.table)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50">
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{r.who || 'Anonymous'}</span>
                        <span className="block truncate text-sm text-muted-foreground">{r.what}</span>
                      </span>
                      <time dateTime={r.created_at} title={new Date(r.created_at).toLocaleString()} className="shrink-0 text-xs text-muted-foreground">{timeAgo(r.created_at)}</time>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Quick edits */}
        <section aria-labelledby="quick-title">
          <h2 id="quick-title" className="font-serif text-2xl">Quick edits</h2>
          <ul className="mt-4 space-y-2">
            {(['site', 'home', 'programs', 'donations'] as const).map((k) => {
              const s = sections.find((x) => x.key === k)!
              return (
                <li key={k}>
                  <button type="button" onClick={() => openContent(k)} className="group flex w-full items-start gap-3 rounded-xl p-3 text-left hover:bg-surface">
                    <s.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium group-hover:text-primary">{s.label}</span>
                      <span className="block text-sm text-muted-foreground">{s.about}</span>
                    </span>
                  </button>
                </li>
              )
            })}
            <li>
              <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 text-sm font-semibold text-primary hover:underline">
                Open the live website <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
