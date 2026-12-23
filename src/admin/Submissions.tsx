import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AlertCircle, Download, Inbox, RefreshCw, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getSupabase } from '@/lib/supabase'
import { askConfirm } from './confirm'
import { timeAgo } from './publish'

export const submissionTables = [
  { table: 'donations', label: 'Donations', columns: ['frequency', 'amount', 'designation', 'name', 'email'], about: 'Donation pledges made through the Get Involved page.', empty: 'When someone fills in the donation form, it will appear here.' },
  { table: 'volunteer_applications', label: 'Volunteers', columns: ['name', 'email', 'phone', 'skills', 'availability', 'message'], about: 'People who offered their time on the Get Involved page.', empty: 'Volunteer sign-ups will appear here.' },
  { table: 'partner_inquiries', label: 'Partners', columns: ['organization', 'contact_person', 'email', 'partnership_type', 'message'], about: 'Organisations that want to work with you.', empty: 'Partnership enquiries will appear here.' },
  { table: 'support_requests', label: 'Support requests', columns: ['name', 'contact', 'location', 'need', 'message'], about: 'People asking for help through the Get Support page. Handle with care: this is personal information.', empty: 'Requests for help will appear here.' },
  { table: 'contact_messages', label: 'Contact messages', columns: ['name', 'email', 'subject', 'message'], about: 'Messages sent from the Contact page.', empty: 'Messages from the Contact page will appear here.' },
  { table: 'newsletter_subscribers', label: 'Newsletter', columns: ['email'], about: 'Email addresses signed up in the website footer.', empty: 'Newsletter sign-ups will appear here.' },
] as const
export type SubmissionTable = (typeof submissionTables)[number]['table']

type Row = Record<string, unknown> & { id: string; created_at: string }
const PAGE = 200
const WEEK = 7 * 24 * 3600 * 1000

const cell = (v: unknown) => (v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : String(v))
const heading = (c: string) => (c === 'designation' ? 'Program' : c.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase()))

export function Submissions({ table }: { table: SubmissionTable }) {
  const cfg = submissionTables.find((t) => t.table === table)!
  const [rows, setRows] = useState<Row[]>()
  const [total, setTotal] = useState(0)
  const [failed, setFailed] = useState('')
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    setRows(undefined)
    setFailed('')
    const sb = await getSupabase()
    const { data, error, count } = await sb.from(table).select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(0, PAGE - 1)
    if (error) return setFailed(error.message)
    setRows(data as Row[])
    setTotal(count ?? 0)
  }, [table])

  useEffect(() => void load(), [load])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return !q || !rows ? rows : rows.filter((r) => cfg.columns.some((c) => cell(r[c]).toLowerCase().includes(q)))
  }, [rows, query, cfg])

  const exportCsv = async () => {
    const sb = await getSupabase()
    // Supabase returns at most 1,000 rows per request (API "Max rows"), so read in pages.
    const data: Row[] = []
    for (let from = 0; ; from += 1000) {
      const { data: page, error } = await sb.from(table).select('*').order('created_at', { ascending: false }).order('id').range(from, from + 999)
      if (error) return toast.error(error.message)
      data.push(...(page as Row[]))
      if (page.length < 1000) break
    }
    const cols = ['created_at', ...cfg.columns]
    // Quote every cell; prefix formula-like values so spreadsheets don't execute them.
    const esc = (v: unknown) => `"${cell(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`
    const csv = [cols.map((c) => esc(c === 'created_at' ? 'Received' : heading(c))).join(','), ...data.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `${table}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000) // revoking at once can cancel the download in some browsers
    toast.success(`Downloaded ${data.length} ${data.length === 1 ? 'entry' : 'entries'}.`)
  }

  const remove = async (r: Row) => {
    const who = cell(r.name ?? r.organization ?? r.email) || 'this entry'
    if (!(await askConfirm({ title: 'Delete this submission?', body: <>The entry from <strong className="text-ink">{who}</strong> will be removed permanently. Export a CSV first if you need a copy.</>, confirm: 'Delete', danger: true }))) return
    const sb = await getSupabase()
    const { error } = await sb.from(table).delete().eq('id', r.id)
    if (error) return toast.error(error.message)
    setRows((rs) => rs?.filter((x) => x.id !== r.id))
    setTotal((t) => t - 1)
    toast.success('Deleted.')
  }

  if (failed) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
        <p className="flex gap-2.5 text-destructive"><AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden /> Couldn’t load these submissions: {failed}</p>
        <Button variant="outline" onClick={load}><RefreshCw aria-hidden /> Try again</Button>
      </div>
    )
  }

  return (
    <div className="pb-12">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${cfg.label.toLowerCase()}…`}
            aria-label={`Search ${cfg.label.toLowerCase()}`}
            className="h-10 w-full rounded-full border border-input bg-surface pr-4 pl-10 text-sm outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10"
            disabled={!rows?.length}
          />
        </div>
        <Button variant="outline" size="sm" onClick={load} aria-label="Refresh"><RefreshCw aria-hidden /> <span className="hidden sm:inline">Refresh</span></Button>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!total}><Download aria-hidden /> Export CSV</Button>
      </div>
      <p className="mt-4 text-sm text-muted-foreground" role="status">
        {!rows
          ? 'Loading…'
          : query.trim()
            ? `${shown!.length} of ${rows.length} match “${query.trim()}”${total > rows.length ? ` (searching the latest ${rows.length}; export the CSV to search everything)` : ''}`
            : `${total} ${total === 1 ? 'entry' : 'entries'}${total > PAGE ? ` · showing the latest ${PAGE}; export for all` : ''}`}
      </p>

      {!rows ? (
        <div className="mt-3 space-y-2" aria-hidden>
          {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-line bg-surface/50 p-10 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Inbox className="size-6" aria-hidden /></span>
          <p className="mt-4 font-semibold">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted-foreground">{cfg.empty}</p>
        </div>
      ) : (
        <div className="relative mt-3 overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-secondary/60 text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Received</th>
                {cfg.columns.map((c) => <th key={c} className="px-4 py-3 font-semibold">{heading(c)}</th>)}
                <th className="px-2 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown!.map((r) => {
                const fresh = Date.now() - new Date(r.created_at).getTime() < WEEK
                return (
                  <tr key={r.id} className="border-t border-line align-top first:border-t-0 hover:bg-secondary/30">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <time dateTime={r.created_at} title={new Date(r.created_at).toLocaleString()} className="text-muted-foreground">{timeAgo(r.created_at)}</time>
                      {fresh && <span className="ml-2 rounded-full bg-accent/25 px-1.5 py-0.5 text-[0.68rem] font-bold tracking-wide text-[#7a4f0c] uppercase">New</span>}
                    </td>
                    {cfg.columns.map((c) => (
                      <td key={c} className="max-w-md px-4 py-3 whitespace-pre-line [overflow-wrap:anywhere]">
                        {c === 'email' && r[c] ? <a className="text-primary underline underline-offset-2" href={`mailto:${cell(r[c])}`}>{cell(r[c])}</a> : cell(r[c]) || <span className="text-muted-foreground/60">—</span>}
                      </td>
                    ))}
                    <td className="px-2 py-2">
                      <button type="button" onClick={() => remove(r)} aria-label="Delete this submission" title="Delete" className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {shown!.length === 0 && <p className="p-8 text-center text-muted-foreground">No entries match your search.</p>}
        </div>
      )}
    </div>
  )
}
