import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Dialog } from 'radix-ui'
import { ArrowRight, CircleCheck, Globe, Loader2, Rocket, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { content } from '@/content'
import { defaults, type ContentKey } from '@/content/defaults'
import { merge } from '@/content/merge'
import { getSupabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { diff, type Change } from './changes'
import { sections } from './sections'

export type SectionChanges = { key: ContentKey; label: string; changes: Change[]; savedAt: string | null }
export type PublishStatus = {
  loading: boolean
  error: string // why the status couldn't be checked, if it couldn't
  changed: SectionChanges[] // saved edits that are not on the live site yet
  lastPublished: string | null
  building: boolean // a publish was requested recently and the site is probably still rebuilding
  refresh: () => Promise<void>
}

const BUILD_MINUTES = 10

/**
 * Compares what admins have saved with the content baked into this build, which is exactly what the live
 * site shows. Restoring a section to its original text counts as a change too.
 */
export function usePublishStatus(): PublishStatus {
  const [state, setState] = useState<Omit<PublishStatus, 'refresh'>>({ loading: true, error: '', changed: [], lastPublished: null, building: false })

  const refresh = useCallback(async () => {
    const sb = await getSupabase()
    const [rows, log] = await Promise.all([
      sb.from('site_content').select('key, value, updated_at'),
      sb.from('publish_log').select('requested_at').order('requested_at', { ascending: false }).limit(1),
    ])
    const failed = rows.error ?? log.error
    if (failed) return setState((s) => ({ ...s, loading: false, error: failed.message }))
    const data = rows.data ?? []
    const byKey = new Map(data.map((r) => [r.key as string, r]))
    const changed = sections
      .map(({ key, label }) => {
        const row = byKey.get(key)
        const saved = merge(defaults[key] as never, row?.value)
        return { key, label, changes: diff(content[key], saved), savedAt: (row?.updated_at as string) ?? null }
      })
      .filter((s) => s.changes.length)
    const lastPublished = (log.data?.[0]?.requested_at as string) ?? null
    const newest = data.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), '')
    const building = !!lastPublished && lastPublished >= newest && Date.now() - new Date(lastPublished).getTime() < BUILD_MINUTES * 60_000
    setState({ loading: false, error: '', changed, lastPublished, building })
  }, [])

  useEffect(() => {
    void refresh()
    const t = setInterval(() => document.visibilityState === 'visible' && void refresh(), 30_000)
    return () => clearInterval(t)
  }, [refresh])

  return { ...state, refresh }
}

export const countChanges = (s: SectionChanges[]) => s.reduce((n, x) => n + x.changes.length, 0)

/** The Publish button: opens a summary of every change before anything goes live. */
export function PublishButton({ status, className }: { status: PublishStatus; className?: string }) {
  const [open, setOpen] = useState(false)
  const n = countChanges(status.changed)
  const pending = n > 0 && !status.building
  return (
    <Dialog.Root open={open} onOpenChange={(o) => (setOpen(o), o && void status.refresh())}>
      <Dialog.Trigger asChild>
        <Button size="sm" variant={pending ? 'accent' : 'outline'} className={cn('relative', className)}>
          {status.building ? <Loader2 className="animate-spin" aria-hidden /> : <Rocket aria-hidden />}
          {status.building ? 'Publishing…' : 'Publish'}
          {pending && <span className="ml-0.5 rounded-full bg-ink/85 px-1.5 text-[0.7rem] leading-5 font-bold text-white tabular-nums" aria-label={`${n} unpublished changes`}>{n}</span>}
        </Button>
      </Dialog.Trigger>
      <PublishDialog status={status} onDone={() => setOpen(false)} />
    </Dialog.Root>
  )
}

function PublishDialog({ status, onDone }: { status: PublishStatus; onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  const n = countChanges(status.changed)

  const publish = async () => {
    setBusy(true)
    const { data, error } = await (await getSupabase()).rpc('request_publish')
    setBusy(false)
    if (error) return toast.error(`Could not publish: ${error.message}`)
    if (data === 'not_configured') return toast.error('Publishing isn’t connected to the hosting yet. Your developer needs to add the deploy hook (see README).', { duration: 10000 })
    if (data === 'too_soon') return toast.info('A publish started less than a minute ago. Your changes are already on their way.')
    toast.success('Publishing started. Your changes will be live in about 2 minutes.')
    await status.refresh()
    onDone()
  }

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
      <Dialog.Content onOpenAutoFocus={(e) => e.preventDefault()} className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(44rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-start gap-4 border-b border-line p-6">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-[#8a5a10]"><Globe className="size-5" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <Dialog.Title className="font-display text-2xl">{status.error ? 'Publish' : n ? 'Publish to the live website?' : 'Nothing new to publish'}</Dialog.Title>
            <Dialog.Description className="mt-1 text-muted-foreground">
              {status.error
                ? 'The list of changes couldn’t be loaded.'
                : n
                ? <>Once you publish, {n === 1 ? 'this change goes' : `these ${n} changes go`} live on <strong className="text-ink">www.worldsolution.org</strong> for every visitor. The update takes about 2 minutes.</>
                : 'The live website already shows everything that has been saved.'}
            </Dialog.Description>
          </div>
          <Dialog.Close className="-m-2 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-ink" aria-label="Close"><X className="size-5" /></Dialog.Close>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {status.error ? (
            <p role="alert" className="rounded-xl bg-destructive/5 p-4 text-destructive">Couldn’t check what has changed: {status.error}. Close this and try again in a moment.</p>
          ) : status.loading ? (
            <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden /> Checking for changes…</p>
          ) : n === 0 ? (
            <p className="flex items-center gap-3 rounded-xl bg-primary/5 p-4 text-primary"><CircleCheck className="size-5 shrink-0" aria-hidden /> The live site is up to date.</p>
          ) : (
            <ol className="space-y-5">
              {status.changed.map((s) => (
                <li key={s.key}>
                  <h3 className="flex items-baseline justify-between gap-3 font-sans text-sm font-semibold">
                    {s.label}
                    <span className="shrink-0 text-xs font-normal text-muted-foreground">{s.changes.length} {s.changes.length === 1 ? 'change' : 'changes'}</span>
                  </h3>
                  <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                    {s.changes.slice(0, 8).map((c, i) => (
                      <li key={i} className="px-4 py-3 text-sm">
                        <p className="font-medium text-ink">{c.path.join(' › ') || s.label}</p>
                        {c.before === '—' ? (
                          <p className="mt-1 text-primary">Added: {c.path.at(-1)}</p>
                        ) : c.after === '—' ? (
                          <p className="mt-1 text-destructive">Removed: {c.path.at(-1)}</p>
                        ) : (
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 [overflow-wrap:anywhere]">
                            <span className="text-muted-foreground line-through decoration-muted-foreground/40">{c.before}</span>
                            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-label="changed to" />
                            <span className="rounded bg-accent/15 px-1.5 text-ink">{c.after}</span>
                          </p>
                        )}
                      </li>
                    ))}
                    {s.changes.length > 8 && <li className="px-4 py-2.5 text-sm text-muted-foreground">and {s.changes.length - 8} more in this section</li>}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line p-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          {status.lastPublished && <p className="text-xs text-muted-foreground sm:mr-auto">Last published {timeAgo(status.lastPublished)}</p>}
          <Dialog.Close asChild><Button variant="outline">{n ? 'Not yet' : 'Close'}</Button></Dialog.Close>
          {n > 0 && (
            <Button variant="accent" onClick={publish} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Rocket aria-hidden />} {busy ? 'Publishing…' : 'Publish now'}
            </Button>
          )}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  )
}

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
/** "5 minutes ago", "yesterday", … */
export function timeAgo(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000
  for (const [unit, secs] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]] as const) {
    if (Math.abs(s) >= secs) return rtf.format(Math.round(s / secs), unit)
  }
  return 'just now'
}
