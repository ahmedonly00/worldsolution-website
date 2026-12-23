import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Download, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getSupabase } from '@/lib/supabase'

export const submissionTables = [
  { table: 'donations', label: 'Donations', columns: ['frequency', 'amount', 'designation', 'name', 'email'] },
  { table: 'volunteer_applications', label: 'Volunteers', columns: ['name', 'email', 'phone', 'skills', 'availability', 'message'] },
  { table: 'partner_inquiries', label: 'Partners', columns: ['organization', 'contact_person', 'email', 'partnership_type', 'message'] },
  { table: 'support_requests', label: 'Support requests', columns: ['name', 'contact', 'location', 'need', 'message'] },
  { table: 'contact_messages', label: 'Contact messages', columns: ['name', 'email', 'subject', 'message'] },
  { table: 'newsletter_subscribers', label: 'Newsletter', columns: ['email'] },
] as const
export type SubmissionTable = (typeof submissionTables)[number]['table']

type Row = Record<string, unknown> & { id: string; created_at: string }
const PAGE = 200

const cell = (v: unknown) => (v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : String(v))
const heading = (c: string) => (c === 'designation' ? 'Program' : c.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase()))
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function Submissions({ table }: { table: SubmissionTable }) {
  const cfg = submissionTables.find((t) => t.table === table)!
  const [rows, setRows] = useState<Row[]>()
  const [total, setTotal] = useState(0)

  const load = useCallback(async () => {
    setRows(undefined)
    const sb = await getSupabase()
    const { data, error, count } = await sb.from(table).select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(0, PAGE - 1)
    if (error) return toast.error(`Could not load submissions: ${error.message}`)
    setRows(data as Row[])
    setTotal(count ?? 0)
  }, [table])

  useEffect(() => void load(), [load])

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
  }

  const remove = async (r: Row) => {
    if (!confirm('Delete this submission permanently?')) return
    const sb = await getSupabase()
    const { error } = await sb.from(table).delete().eq('id', r.id)
    if (error) return toast.error(error.message)
    setRows((rs) => rs?.filter((x) => x.id !== r.id))
    setTotal((t) => t - 1)
    toast.success('Deleted.')
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-muted-foreground" role="status">
          {rows ? `${total} ${total === 1 ? 'entry' : 'entries'}${total > PAGE ? ` (showing the latest ${PAGE}; export for all)` : ''}` : 'Loading…'}
        </p>
        <Button variant="outline" size="sm" onClick={load}><RefreshCw aria-hidden /> Refresh</Button>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!total}><Download aria-hidden /> Export CSV</Button>
      </div>
      {rows && rows.length === 0 && <p className="mt-10 rounded-xl border border-dashed border-line p-10 text-center text-muted-foreground">Nothing here yet.</p>}
      {rows && rows.length > 0 && (
        <div className="relative mt-5 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-secondary text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Received</th>
                {cfg.columns.map((c) => <th key={c} className="px-4 py-3 font-semibold">{heading(c)}</th>)}
                <th className="px-2 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{when(r.created_at)}</td>
                  {cfg.columns.map((c) => (
                    <td key={c} className="max-w-md px-4 py-3 whitespace-pre-line [overflow-wrap:anywhere]">
                      {c === 'email' && r[c] ? <a className="text-primary underline" href={`mailto:${cell(r[c])}`}>{cell(r[c])}</a> : cell(r[c])}
                    </td>
                  ))}
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => remove(r)} aria-label="Delete this submission" className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-destructive">
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
