import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AlertCircle, CheckCheck, Download, Inbox, Mail, RefreshCw, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { getSupabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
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

type Row = Record<string, unknown> & { id: string; created_at: string; read_at: string | null }
const PAGE = 200

const cell = (v: unknown) => (v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : String(v))
const who = (r: Row) => cell(r.name ?? r.organization ?? r.email) || 'this entry'
// Visitors type the address, and the database allows ?, & and # in it: encode them so it can't add cc/bcc/body.
const mailto = (addr: string) => `mailto:${addr.replace(/[%?&#]/g, (ch) => encodeURIComponent(ch))}`
const replyHref = (r: Row) =>
  `${mailto(cell(r.email))}?subject=${encodeURIComponent(r.subject ? `Re: ${cell(r.subject)}` : 'Your message to WorldSolution')}`
const heading = (c: string) => (c === 'designation' ? 'Program' : c.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase()))

/** onRead: called after entries are marked read, so the sidebar's unread badges can refresh. */
export function Submissions({ table, onRead }: { table: SubmissionTable; onRead?: () => void }) {
  const cfg = submissionTables.find((t) => t.table === table)!
  const [rows, setRows] = useState<Row[]>()
  const [total, setTotal] = useState(0)
  const [failed, setFailed] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Row>()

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

  const markRead = async (ids?: string[]) => {
    const sb = await getSupabase()
    const now = new Date().toISOString()
    let q = sb.from(table).update({ read_at: now }).is('read_at', null)
    // "All" means everything up to the newest entry on screen, so one that arrived since isn't marked unseen.
    q = ids ? q.in('id', ids) : q.lte('created_at', rows![0].created_at)
    const { error } = await q
    if (error) return toast.error(`Couldn’t mark as read: ${error.message}`)
    setRows((rs) => rs?.map((x) => (!x.read_at && (!ids || ids.includes(x.id)) ? { ...x, read_at: now } : x)))
    onRead?.()
  }

  const openEntry = (r: Row) => {
    setOpen(r)
    if (!r.read_at) void markRead([r.id])
  }
  const unread = rows?.filter((r) => !r.read_at).length ?? 0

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
    if (!(await askConfirm({ title: 'Delete this submission?', body: <>The entry from <strong className="text-ink">{who(r)}</strong> will be removed permanently. Export a CSV first if you need a copy.</>, confirm: 'Delete', danger: true }))) return
    const sb = await getSupabase()
    const { error } = await sb.from(table).delete().eq('id', r.id)
    if (error) return toast.error(error.message)
    setRows((rs) => rs?.filter((x) => x.id !== r.id))
    setTotal((t) => t - 1)
    setOpen(undefined)
    if (!rows?.find((x) => x.id === r.id)?.read_at) onRead?.() // the open panel's copy of r can be out of date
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
        {unread > 0 && <Button variant="outline" size="sm" onClick={() => markRead()}><CheckCheck aria-hidden /> Mark all as read</Button>}
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!total}><Download aria-hidden /> Export CSV</Button>
      </div>
      <p className="mt-4 text-sm text-muted-foreground" role="status">
        {!rows
          ? 'Loading…'
          : query.trim()
            ? `${shown!.length} of ${rows.length} match “${query.trim()}”${total > rows.length ? ` (searching the latest ${rows.length}; export the CSV to search everything)` : ''}`
            : `${total} ${total === 1 ? 'entry' : 'entries'}${unread ? ` · ${unread} unread` : ''}${total > PAGE ? ` · showing the latest ${PAGE}; export for all` : ''}`}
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
                const fresh = !r.read_at
                return (
                  <tr key={r.id} onClick={() => openEntry(r)} className={cn('cursor-pointer border-t border-line align-top first:border-t-0 hover:bg-secondary/30', fresh && 'bg-accent/5 font-semibold')}>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <time dateTime={r.created_at} title={new Date(r.created_at).toLocaleString()} className="text-muted-foreground">{timeAgo(r.created_at)}</time>
                      {fresh && <span className="ml-2 rounded-full bg-accent/25 px-1.5 py-0.5 text-[0.68rem] font-bold tracking-wide text-[#7a4f0c] uppercase">New</span>}
                    </td>
                    {cfg.columns.map((c) => (
                      <td key={c} className="max-w-md px-4 py-3 [overflow-wrap:anywhere]">
                        <span className="line-clamp-2">{cell(r[c]) || <span className="text-muted-foreground/60">—</span>}</span>
                      </td>
                    ))}
                    <td className="px-2 py-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <Button variant="outline" size="sm" onClick={() => openEntry(r)} aria-label={`Open the entry from ${who(r)}${fresh ? ' (unread)' : ''}`}>Open</Button>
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

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(undefined)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <SheetHeader className="border-b border-line">
                <SheetTitle className="pr-8 font-display text-2xl">{who(open)}</SheetTitle>
                <SheetDescription>
                  {cfg.label} · received {new Date(open.created_at).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
                </SheetDescription>
              </SheetHeader>
              <dl className="space-y-5 px-4">
                {cfg.columns.map((c) => (
                  <div key={c}>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{heading(c)}</dt>
                    <dd className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">
                      {c === 'email' && open[c] ? <a className="text-primary underline underline-offset-2" href={mailto(cell(open[c]))}>{cell(open[c])}</a> : cell(open[c]) || <span className="text-muted-foreground/60">—</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <SheetFooter className="mt-auto border-t border-line sm:flex-row sm:justify-between">
                {open.email ? <Button asChild><a href={replyHref(open)}><Mail aria-hidden /> Reply by email</a></Button> : <span />}
                <Button variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => remove(open)}><Trash2 aria-hidden /> Delete</Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
