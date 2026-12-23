import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { BarChart3, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { OPT_OUT } from '@/lib/analytics'
import { getSupabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { submissionTables } from './Submissions'

// Single-series chart colour: a lighter step of the brand green (validated with the dataviz palette checks;
// the brand's #14532d is too dark and grey to read as a data colour).
const SERIES = '#2f7a4a'

type Row<K extends string> = Record<K, string> & { visits: number }
type Summary = {
  days: number
  since: string
  totals: { views: number; visits: number; submissions: number; converting_visits: number; prev_views: number; prev_visits: number; prev_submissions: number }
  daily: { day: string; views: number; visits: number }[]
  top_pages: { path: string; views: number; visits: number }[]
  sources: Row<'source'>[]
  devices: Row<'device'>[]
  regions: Row<'tz'>[]
  forms: { form: string; submissions: number }[]
  converting_landings: Row<'path'>[]
}

const RANGES = [7, 30, 90] as const
const nf = new Intl.NumberFormat()
const dayFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })
const fullDayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const asDate = (day: string) => new Date(`${day}T12:00:00`) // noon: no time-zone edge flips the date
const formLabel = (t: string) => submissionTables.find((s) => s.table === t)?.label ?? t
const regionLabel = (tz: string) => (tz.includes('/') ? `${tz.split('/').pop()!.replace(/_/g, ' ')} (${tz.split('/')[0]})` : tz)
const deviceLabel = (d: string) => d.charAt(0).toUpperCase() + d.slice(1)

export function Analytics() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30)
  const [data, setData] = useState<Summary>()
  const [error, setError] = useState<'not_set_up' | string>()

  const load = useCallback(async () => {
    setData(undefined)
    setError(undefined)
    const sb = await getSupabase()
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    let { data, error } = await sb.rpc('analytics_summary', { p_days: days, p_tz: tz })
    // 22023: Postgres doesn't know this browser's time zone name; fall back to UTC days
    if (error?.code === '22023' && tz !== 'UTC')
      ({ data, error } = await sb.rpc('analytics_summary', { p_days: days, p_tz: 'UTC' }))
    if (error) return setError(error.code === 'PGRST202' || error.code === '42883' ? 'not_set_up' : error.message)
    setData(data as Summary)
  }, [days])

  useEffect(() => void load(), [load])

  useEffect(() => {
    // Admins' own visits to the site shouldn't count, and raw rows older than 13 months are removed.
    try {
      localStorage.setItem(OPT_OUT, '1')
    } catch {
      /* storage blocked */
    }
    void getSupabase().then((sb) => sb.rpc('analytics_prune'))
  }, [])

  if (error === 'not_set_up')
    return (
      <Notice title="Analytics isn’t switched on yet">
        Your developer needs to run <code className="rounded bg-secondary px-1.5 py-0.5 text-sm">supabase/migrations/20261223000200_analytics.sql</code> in Supabase. Visits are recorded from the next publish after that.
      </Notice>
    )
  if (error) return <Notice title="Couldn’t load analytics">{error} <Button variant="outline" size="sm" className="ml-2" onClick={load}>Try again</Button></Notice>

  const t = data?.totals
  const rate = t && t.visits ? (t.converting_visits / t.visits) * 100 : 0

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Date range" className="inline-flex rounded-full border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={days === r}
              onClick={() => setDays(r)}
              className={cn('min-h-9 rounded-full px-4 text-sm font-medium transition', days === r ? 'bg-primary text-white' : 'text-ink hover:bg-secondary')}
            >
              Last {r} days
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={load} className="ml-auto"><RefreshCw aria-hidden /> Refresh</Button>
      </div>

      {/* Headline numbers */}
      <section aria-label="Totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Visits" value={t?.visits} prev={t?.prev_visits} days={days} />
        <Kpi label="Page views" value={t?.views} prev={t?.prev_views} days={days} />
        <Kpi label="Forms sent" value={t?.submissions} prev={t?.prev_submissions} days={days} />
        <Kpi label="Visits that sent a form" value={t ? `${rate.toFixed(rate && rate < 10 ? 1 : 0)}%` : undefined} hint={t ? `${nf.format(t.converting_visits)} of ${nf.format(t.visits)} visits` : undefined} />
      </section>

      {data && t!.views === 0 && t!.submissions === 0 ? (
        <Notice title="No visits recorded in this period yet">
          Visits are counted from the first publish with analytics switched on. Your own browser isn’t counted while you’re signed in here.
        </Notice>
      ) : (
        <>
          <Card title="Visits per day">
            {data ? <DailyChart daily={data.daily} /> : <Skeleton className="h-56" />}
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Most viewed pages">
              <BarList loading={!data} empty="No page views yet." unit="views" rows={data?.top_pages.map((p) => ({ label: p.path, value: p.views, href: p.path }))} />
            </Card>
            <Card title="Where visitors come from" note="The site or campaign that sent each visit. “Direct” means typed in, a bookmark or an app.">
              <BarList loading={!data} empty="No visits yet." unit="visits" rows={data?.sources.map((s) => ({ label: s.source, value: s.visits }))} />
            </Card>
            <Card title="Forms sent">
              <BarList loading={!data} empty="No forms sent in this period." unit="sent" rows={data?.forms.map((f) => ({ label: formLabel(f.form), value: f.submissions }))} />
            </Card>
            <Card title="Pages that led to a form" note="The first page of each visit that went on to send a donation, sign-up or message.">
              <BarList loading={!data} empty="No forms sent in this period." unit="visits" rows={data?.converting_landings.map((p) => ({ label: p.path, value: p.visits, href: p.path }))} />
            </Card>
            <Card title="Devices">
              <BarList loading={!data} empty="No visits yet." unit="visits" rows={data?.devices.map((d) => ({ label: deviceLabel(d.device), value: d.visits }))} />
            </Card>
            <Card title="Regions" note="From each visitor’s time zone, so it’s approximate. No IP addresses are stored.">
              <BarList loading={!data} empty="No visits yet." unit="visits" rows={data?.regions.map((r) => ({ label: regionLabel(r.tz), value: r.visits }))} />
            </Card>
          </div>
        </>
      )}

      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <BarChart3 className="mt-0.5 size-4 shrink-0" aria-hidden />
        Anonymous and cookie-free: no IP addresses, names or lasting visitor IDs are stored. Bots, visitors who ask not to be tracked, and this browser are not counted.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ pieces */

function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-serif text-2xl">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center">
      <BarChart3 className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-xl text-sm text-muted-foreground">{children}</p>
    </div>
  )
}

const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-xl bg-secondary', className)} aria-hidden />

function Kpi({ label, value, prev, days, hint }: { label: string; value?: number | string; prev?: number; days?: number; hint?: string }) {
  const change = typeof value === 'number' && prev !== undefined ? delta(value, prev) : null
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 font-serif text-4xl tabular-nums">{value === undefined ? <span className="text-muted-foreground">…</span> : typeof value === 'number' ? nf.format(value) : value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint ?? (change && days ? `${change} vs the ${days} days before` : '\u00a0')}</p>
    </div>
  )
}

/** "+12%", "−5%", "new" or "no change"; plain text, so it never relies on colour. */
function delta(now: number, before: number) {
  if (before === 0) return now === 0 ? 'No change' : 'New'
  const pct = Math.round(((now - before) / before) * 100)
  return pct === 0 ? 'No change' : `${pct > 0 ? '+' : '−'}${Math.abs(pct)}%`
}

function BarList({ rows, unit, empty, loading }: { rows?: { label: string; value: number; href?: string }[]; unit: string; empty: string; loading: boolean }) {
  if (loading) return <Skeleton className="h-40" />
  if (!rows?.length) return <p className="text-sm text-muted-foreground">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <ol className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
          <span className="truncate text-sm" title={r.label}>
            {r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">{r.label}</a> : r.label}
          </span>
          <span className="text-sm font-semibold tabular-nums">{nf.format(r.value)}<span className="sr-only"> {unit}</span></span>
          <span className="col-span-2 h-2 rounded-full bg-secondary" aria-hidden>
            <span className="block h-full rounded-full" style={{ width: `${Math.max((r.value / max) * 100, 2)}%`, background: SERIES }} />
          </span>
        </li>
      ))}
    </ol>
  )
}

function DailyChart({ daily }: { daily: Summary['daily'] }) {
  const [active, setActive] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const max = Math.max(...daily.map((d) => d.visits), 1)
  const top = niceMax(max)
  const shown = active !== null ? daily[active] : null
  const ticks = daily.length <= 8 ? daily.map((_, i) => i) : [0, Math.floor((daily.length - 1) / 2), daily.length - 1]

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown ? <><span className="font-semibold text-ink">{fullDayFmt.format(asDate(shown.day))}</span>: {nf.format(shown.visits)} {shown.visits === 1 ? 'visit' : 'visits'}, {nf.format(shown.views)} page {shown.views === 1 ? 'view' : 'views'}</> : 'Hover or tab through the columns for daily numbers.'}
        </p>
        <button type="button" className="shrink-0 text-sm font-medium text-primary hover:underline" onClick={() => setTable((v) => !v)} aria-expanded={table}>
          {table ? 'Show chart' : 'Show as table'}
        </button>
      </div>

      {table ? (
        <div className="mt-4 max-h-80 overflow-y-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="sticky top-0 bg-secondary text-xs tracking-wide text-muted-foreground uppercase">
              <tr><th className="px-4 py-2 font-semibold">Day</th><th className="px-4 py-2 text-right font-semibold">Visits</th><th className="px-4 py-2 text-right font-semibold">Page views</th></tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line"><td className="px-4 py-2">{fullDayFmt.format(asDate(d.day))}</td><td className="px-4 py-2 text-right">{nf.format(d.visits)}</td><td className="px-4 py-2 text-right">{nf.format(d.views)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
          {/* y axis: 0, half and top, recessive */}
          <div className="flex h-48 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums" aria-hidden>
            <span>{nf.format(top)}</span><span>{nf.format(top / 2)}</span><span>0</span>
          </div>
          <div className="relative h-48" onMouseLeave={() => setActive(null)}>
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
              <span className="border-t border-line" /><span className="border-t border-dashed border-line" /><span className="border-t border-ink/30" />
            </div>
            <ol className="relative flex h-full items-stretch gap-[2px]" aria-label={`Visits per day, ${daily.length} days`}>
              {daily.map((d, i) => (
                <li key={d.day} className="flex min-w-0 flex-1 justify-center">
                  <button
                    type="button"
                    className="group flex h-full w-full items-end justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    aria-label={`${fullDayFmt.format(asDate(d.day))}: ${d.visits} visits, ${d.views} page views`}
                  >
                    <span
                      className={cn('block w-full max-w-6 rounded-t-[4px] transition-opacity', active !== null && active !== i && 'opacity-50')}
                      style={{ height: d.visits ? `${(d.visits / top) * 100}%` : 0, minHeight: d.visits ? 2 : 0, background: SERIES }}
                    />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <span />
          <div className="relative mt-1.5 h-4 text-xs text-muted-foreground" aria-hidden>
            {ticks.map((i) => (
              <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full" style={{ left: `${((i + 0.5) / daily.length) * 100}%` }}>
                {dayFmt.format(asDate(daily[i].day))}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** A round axis top just above the largest value: 1, 2, 5 × 10ⁿ. */
function niceMax(n: number) {
  const p = 10 ** Math.floor(Math.log10(Math.max(n, 1)))
  return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= n) ?? 10 * p
}
