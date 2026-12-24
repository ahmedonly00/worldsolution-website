import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { AlertCircle, ArrowDown, ArrowUp, ChevronRight, CircleCheck, FileUp, ImageUp, Plus, RefreshCw, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { defaults, type ContentKey } from '@/content/defaults'
import { icons } from '@/content/icons'
import { isImg, merge } from '@/content/merge'
import { safeHref } from '@/content'
import { getSupabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { askConfirm } from './confirm'
import { humanize, isObj, itemTitle, type J, type Obj } from './labels'
import { formatSize, uploadFile, uploadImage } from './media'

const ICON_KEYS = new Set(['icon', 'symbol'])
const IMAGE_KEYS = new Set(['photo', 'logo'])
const LONG = /text|intro|subtitle|mission|vision|quote|whyItMatters|belief|description|lead/i

const HELP: Record<string, string> = {
  seoTitle: 'Shown in Google results and on the browser tab.',
  seoDescription: 'Shown under the title in Google results. Aim for about 150 characters.',
  heroTitleHighlight: 'Shown in amber right after the hero title. Leave empty for a single-colour title.',
  mapLocation: 'Address or place name for the map on the Contact page, e.g. "Marka, Somalia". Leave empty to hide the map; the address and hours then show with the other contact details.',
  email: 'For more than one address, separate them with " / ". Add a label before a colon, e.g. "President: name@worldsolution.org". Each address gets its own line and link.',
  phone: 'For more than one number, separate them with " / ". Add a label before a colon, e.g. "Somalia office: +252 …". Each number gets its own line and link; "Call us" dials the first.',
  whatsapp: 'The number that takes WhatsApp messages, with country code. Shows a WhatsApp button on Get Support and Contact. Leave empty to hide it.',
  slug: 'The page address: /work/<this>. Lowercase letters, numbers and dashes only. Changing it changes the link.',
  color: 'Colour used for this program’s badge, tag and bands.',
  value: 'The number to count up to. Leave empty to hide this figure until it is confirmed.',
  suffix: 'Optional, e.g. "+" or "%".',
  amount: 'What this gift really costs. Gifts without an amount are not shown on the site.',
  presetAmounts: 'The amount buttons on the donation form (up to 4; extra ones are not shown). An empty amount gets no button.',
  storyIsSample: 'While ticked, the story is hidden from the site. Untick once this is a real story shared with consent.',
  href: 'Full link, e.g. https://facebook.com/yourpage. Leave empty to hide this icon.',
  url: 'Optional full link, e.g. https://partner.org',
  fileUrl: 'Upload the PDF. Documents without a file are not listed on the site.',
  vision: 'Leave empty to show the subtitle in its place.',
  link: 'Page this card links to, e.g. /work/youth-empowerment.',
  privacyPolicyUrl: 'Optional link to a privacy policy hosted elsewhere. Leave empty to use the site’s own Privacy policy page.',
  eligibilityText: 'Who can get help, which areas you serve and any documents people need. Leave empty to hide this box.',
  heroEyebrow: 'Short line above the page title.',
  impactTitle: '{program} is replaced by the program’s short name.',
  ctaTitle: 'On program pages, {program} is replaced by the program’s short name.',
  alt: 'Describe the photo for people who can’t see it.',
}
const COLORS = ['charcoal', 'navy', 'green', 'sky', 'terracotta', 'amber']
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Google shows roughly this many characters before cutting text off.
const LIMITS: Record<string, number> = { seoTitle: 60, seoDescription: 160 }

type Kind = 'icon' | 'color' | 'file' | 'image' | 'number' | 'boolean' | 'long' | 'text' | 'list' | 'group'
function kindOf(name: string, tpl: J): Kind {
  if (ICON_KEYS.has(name)) return 'icon'
  if (name === 'color') return 'color'
  if (name === 'fileUrl') return 'file'
  if (IMAGE_KEYS.has(name) || isImg(tpl)) return 'image'
  if (tpl === null || typeof tpl === 'number') return 'number'
  if (typeof tpl === 'boolean') return 'boolean'
  if (typeof tpl === 'string') return LONG.test(name) || tpl.length > 90 ? 'long' : 'text'
  if (Array.isArray(tpl)) return 'list'
  return 'group'
}

/** An empty value shaped like `tpl`, for a new list item. Icons and colours keep the template's choice. */
function blank(tpl: J, name = ''): J {
  if (ICON_KEYS.has(name) || name === 'color') return tpl
  if (isImg(tpl)) return { src: '', alt: '', width: 1600, height: 1067 }
  if (typeof tpl === 'string') return ''
  if (typeof tpl === 'number' || tpl === null) return null
  if (typeof tpl === 'boolean') return false
  if (Array.isArray(tpl)) return []
  if (isObj(tpl)) return Object.fromEntries(Object.entries(tpl).map(([k, v]) => [k, blank(v, k)]))
  return tpl
}

const inputCls = 'w-full rounded-xl border border-input bg-surface px-3.5 py-2.5 text-base outline-none transition focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10'

/* ------------------------------------------------------------------ section editor */

export function SectionEditor({ sectionKey, onDirtyChange, onSaved }: { sectionKey: ContentKey; onDirtyChange: (dirty: boolean) => void; onSaved?: () => void }) {
  const def = defaults[sectionKey] as J
  const [saved, setSaved] = useState<J>()
  const [value, setValue] = useState<J>()
  const [busy, setBusy] = useState(false)
  const [hasRow, setHasRow] = useState(false)
  const [version, setVersion] = useState<string | null>(null) // updated_at when loaded: detects another admin's save
  const [failed, setFailed] = useState('')
  const [attempt, setAttempt] = useState(0)
  const dirty = value !== undefined && JSON.stringify(value) !== JSON.stringify(saved)

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])

  useEffect(() => {
    let live = true
    setValue(undefined)
    setFailed('')
    ;(async () => {
      const sb = await getSupabase()
      const { data, error } = await sb.from('site_content').select('value, updated_at').eq('key', sectionKey).maybeSingle()
      if (!live) return
      if (error) return setFailed(error.message)
      const v = merge(def, data?.value)
      setHasRow(!!data)
      setVersion(data?.updated_at ?? null)
      setSaved(v)
      setValue(v)
    })()
    return () => {
      live = false
    }
  }, [sectionKey, def, attempt])

  const problem = sectionKey === 'programs' ? checkPrograms(value) : null

  const save = async () => {
    if (problem) return toast.error(problem)
    setBusy(true)
    const sb = await getSupabase()
    const current = await sb.from('site_content').select('updated_at').eq('key', sectionKey).maybeSingle()
    if (
      (current.data?.updated_at ?? null) !== version &&
      !(await askConfirm({ title: 'Someone else saved this section', body: 'Another admin saved changes here after you opened it. Saving now will replace their changes with yours.', confirm: 'Replace their changes', cancel: 'Cancel', danger: true }))
    ) {
      setBusy(false)
      return
    }
    const { data, error } = await sb.from('site_content').upsert({ key: sectionKey, value }).select('updated_at').single()
    setBusy(false)
    if (error) return toast.error(`Not saved: ${error.message}`)
    setVersion(data.updated_at)
    setSaved(value)
    setHasRow(true)
    onSaved?.()
    toast.success('Saved. Click “Publish” when you’re ready to put your changes on the live site.')
  }

  const restore = async () => {
    if (!(await askConfirm({ title: 'Restore the original content?', body: 'Every saved edit in this section will be removed and the original text and photos come back. Publish afterwards to update the live site.', confirm: 'Restore original', danger: true }))) return
    setBusy(true)
    const sb = await getSupabase()
    const { error } = await sb.from('site_content').delete().eq('key', sectionKey)
    setBusy(false)
    if (error) return toast.error(error.message)
    setSaved(def)
    setValue(def)
    setHasRow(false)
    setVersion(null)
    onSaved?.()
    toast.success('Original content restored. Publish to apply it to the live site.')
  }

  // Ctrl/Cmd+S saves, like a document.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (dirty && !busy) void save()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  if (failed) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
        <p className="flex gap-2.5 text-destructive"><AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden /> Couldn’t load this section: {failed}</p>
        <Button variant="outline" onClick={() => setAttempt((a) => a + 1)}><RefreshCw aria-hidden /> Try again</Button>
      </div>
    )
  }
  if (value === undefined) {
    return (
      <div className="space-y-4 rounded-2xl border border-line bg-surface p-6" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map((i) => <div key={i} className="space-y-2"><div className="h-4 w-32 animate-pulse rounded bg-secondary" /><div className="h-11 animate-pulse rounded-xl bg-secondary" /></div>)}
      </div>
    )
  }

  return (
    <div>
      <div className="space-y-7 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(28_37_38/0.04)] md:p-8">
        {isObj(def) ? (
          Object.keys(def).map((k) => (
            <FieldEditor key={k} name={k} tpl={def[k]} value={(value as Obj)[k]} onChange={(v) => setValue({ ...(value as Obj), [k]: v })} />
          ))
        ) : (
          <FieldEditor name={sectionKey} tpl={def} value={value} onChange={setValue} />
        )}
      </div>
      {/* Sticky save bar */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 px-4 pb-4 md:-mx-8 md:px-8">
        <div
          className={cn(
            'flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur transition-colors',
            problem ? 'border-destructive/30 bg-surface/95' : dirty ? 'border-accent/60 bg-[#fff8ea]/95' : 'border-line bg-surface/95',
          )}
        >
          <span className={cn('flex min-w-0 flex-1 items-center gap-2 text-sm', problem ? 'text-destructive' : dirty ? 'font-medium text-ink' : 'text-muted-foreground')} role="status">
            {problem ? <AlertCircle className="size-4 shrink-0" aria-hidden /> : dirty ? <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden /> : <CircleCheck className="size-4 shrink-0 text-primary" aria-hidden />}
            <span>{problem ?? (dirty ? 'Unsaved changes' : 'All changes saved')}</span>
            {dirty && !problem && <kbd className="hidden rounded border border-line bg-surface px-1.5 text-xs text-muted-foreground lg:inline">Ctrl S</kbd>}
          </span>
          {hasRow && !dirty && (
            <Button variant="ghost" size="sm" onClick={restore} disabled={busy}>
              <RotateCcw aria-hidden /> Restore original
            </Button>
          )}
          {dirty && <Button variant="ghost" size="sm" onClick={() => setValue(saved)} disabled={busy}>Discard</Button>}
          <Button size="sm" onClick={save} disabled={!dirty || busy || !!problem}>{busy ? 'Saving…' : 'Save changes'}</Button>
        </div>
      </div>
    </div>
  )
}

function checkPrograms(v: J): string | null {
  if (!Array.isArray(v)) return null
  const slugs = v.map((p) => (isObj(p) ? String(p.slug) : ''))
  const bad = slugs.find((s) => !SLUG.test(s))
  if (bad !== undefined) return `Program web address “${bad}” isn’t valid: use lowercase letters, numbers and dashes.`
  const dup = slugs.find((s, i) => slugs.indexOf(s) !== i)
  if (dup) return `Two programs use the web address “${dup}”. Each needs its own.`
  return null
}

/* ------------------------------------------------------------------ fields */

function FieldEditor({ name, tpl, value, onChange, onFileSize }: { name: string; tpl: J; value: J; onChange: (v: J) => void; onFileSize?: (s: string) => void }) {
  const kind = kindOf(name, tpl)
  const id = `f-${name}-${useStableId()}`
  const label = humanize(name)
  const help = HELP[name]

  if (kind === 'group') return <GroupField name={name} tpl={tpl as Obj} value={value as Obj} onChange={onChange} />
  if (kind === 'list') return <ListField name={name} tpl={tpl as J[]} value={value as J[]} onChange={onChange} />
  if (kind === 'image') return <ImageField label={label} value={value as Obj | null} nullable={IMAGE_KEYS.has(name)} onChange={onChange} />

  return (
    <div className="space-y-1.5">
      {kind === 'boolean' ? (
        <label className="flex items-center gap-3 font-medium">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[var(--color-primary)]" /> {label}
        </label>
      ) : (
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={id} className="block font-medium">{label}</label>
          {LIMITS[name] && <Counter n={String(value ?? '').length} max={LIMITS[name]} />}
        </div>
      )}
      {help && <p className="text-sm text-muted-foreground">{help}</p>}
      {kind === 'text' && <input id={id} className={inputCls} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />}
      {kind === 'long' && (
        <textarea id={id} className={cn(inputCls, 'min-h-24')} rows={Math.min(8, Math.ceil(String(value ?? '').length / 90) + 1)} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
      )}
      {kind === 'number' && (
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={cn(inputCls, 'max-w-48')}
          value={value === null || value === undefined ? '' : String(value)}
          placeholder="Not set"
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        />
      )}
      {kind === 'icon' && <IconPicker id={id} value={String(value)} onChange={onChange} />}
      {kind === 'color' && (
        <select id={id} className={cn(inputCls, 'max-w-60')} value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {COLORS.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
      )}
      {kind === 'file' && <FileField id={id} value={String(value ?? '')} onChange={onChange} onSize={onFileSize} />}
    </div>
  )
}

function Counter({ n, max }: { n: number; max: number }) {
  return <span className={cn('text-xs tabular-nums', n > max ? 'font-semibold text-[#8a5a10]' : 'text-muted-foreground')}>{n} / {max}{n > max ? ' · may be cut off' : ''}</span>
}

let seq = 0
function useStableId() {
  const [id] = useState(() => ++seq)
  return id
}

function GroupField({ name, tpl, value, onChange }: { name: string; tpl: Obj; value: Obj; onChange: (v: J) => void }) {
  const set = (k: string, v: J) => onChange({ ...value, [k]: v })
  return (
    <fieldset className="space-y-5 rounded-xl border border-line bg-background/60 p-4 md:p-5">
      <legend className="px-1 font-semibold">{humanize(name)}</legend>
      <GroupFields tpl={tpl} value={value} set={set} />
    </fieldset>
  )
}

function GroupFields({ tpl, value, set }: { tpl: Obj; value: Obj; set: (k: string, v: J) => void }) {
  return (
    <>
      {Object.keys(tpl).map((k) => (
        <FieldEditor
          key={k}
          name={k}
          tpl={tpl[k]}
          value={value?.[k]}
          onChange={(v) => set(k, v)}
          // A document's size label fills itself in when its PDF is uploaded.
          onFileSize={'size' in tpl ? (s) => set('size', s) : undefined}
        />
      ))}
    </>
  )
}

function ListField({ name, tpl, value, onChange }: { name: string; tpl: J[]; value: J[]; onChange: (v: J) => void }) {
  const itemTpl = tpl[0] ?? ''
  const list = Array.isArray(value) ? value : []
  const move = (i: number, d: number) => {
    const next = [...list]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  const title = itemTitle
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">{humanize(name)}</legend>
      {HELP[name] && <p className="text-sm text-muted-foreground">{HELP[name]}</p>}
      {list.map((item, i) => {
        const controls = (
          <div className="flex shrink-0 gap-1">
            <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></IconButton>
            <IconButton label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown /></IconButton>
            <IconButton label="Remove" onClick={async () => (await askConfirm({ title: `Remove “${title(item, i)}”?`, body: 'It disappears from the list when you save. Until then you can still discard your changes.', confirm: 'Remove', danger: true })) && onChange(list.filter((_, j) => j !== i))}><Trash2 /></IconButton>
          </div>
        )
        const t = tpl[i] ?? itemTpl
        if (isObj(itemTpl) && !isImg(itemTpl)) {
          return (
            // Controls sit beside the summary, not inside it: buttons inside a <summary> confuse screen readers.
            <div key={i} className="relative">
              <details className="group rounded-xl border border-line bg-background/60 open:bg-surface open:shadow-sm" open={list.length <= 3}>
                <summary className="flex min-h-[3.75rem] cursor-pointer list-none items-center gap-2.5 rounded-xl py-3 pr-36 pl-4 font-medium hover:bg-secondary/40 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden />
                  <span className="truncate">{i + 1}. {title(item, i)}</span>
                </summary>
                <div className="space-y-5 border-t border-line p-4 md:p-5">
                  <GroupFields tpl={t as Obj} value={item as Obj} set={(k, v) => onChange(list.map((x, j) => (j === i ? { ...(x as Obj), [k]: v } : x)))} />
                </div>
              </details>
              <div className="absolute top-3 right-3">{controls}</div>
            </div>
          )
        }
        return (
          <div key={i} className="flex items-start gap-2 rounded-xl border border-line bg-background/60 p-3">
            <div className="min-w-0 flex-1">
              <FieldEditor name={isImg(itemTpl) ? `${humanize(name)} ${i + 1}` : name === 'presetAmounts' ? 'amount' : 'item'} tpl={t} value={item} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} />
            </div>
            {controls}
          </div>
        )
      })}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...list, blank(itemTpl)])}>
        <Plus aria-hidden /> Add {name === 'presetAmounts' ? 'amount' : 'item'}
      </Button>
    </fieldset>
  )
}

function IconButton({ label, children, ...rest }: { label: string; children: ReactNode; disabled?: boolean; onClick: () => unknown }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-ink disabled:opacity-30 [&_svg]:size-4"
      onClick={(e) => (e.preventDefault(), rest.onClick())}
      disabled={rest.disabled}
    >
      {children}
    </button>
  )
}

function IconPicker({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const Current = icons[value]
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">{Current && <Current className="size-5" aria-hidden />}</span>
      <select id={id} className={cn(inputCls, 'max-w-60')} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.keys(icons).map((n) => <option key={n} value={n}>{n.replace(/([a-z])([A-Z])/g, '$1 $2')}</option>)}
      </select>
    </div>
  )
}

function ImageField({ label, value, nullable, onChange }: { label: string; value: Obj | null; nullable: boolean; onChange: (v: J) => void }) {
  const [busy, setBusy] = useState(false)
  const img = isImg(value) ? (value as Obj & { src: string; alt: string }) : null
  const pick = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const up = await uploadImage(file, img?.alt ?? '')
      onChange({ ...up, ...(img?.position ? { position: img.position } : {}) })
      toast.success('Photo uploaded. Remember to describe it and save.')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <fieldset className="rounded-xl border border-line bg-background/60 p-4">
      <legend className="px-1 font-semibold">{label}</legend>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="aspect-[3/2] w-full shrink-0 overflow-hidden rounded-lg bg-secondary sm:w-48">
          {img?.src && <img src={img.src} alt="" className="size-full object-cover" style={img.position ? { objectPosition: String(img.position) } : undefined} />}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <label className={cn('inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-medium hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30', busy && 'pointer-events-none opacity-60')}>
              <ImageUp className="size-4" aria-hidden /> {busy ? 'Uploading…' : img?.src ? 'Replace photo' : 'Upload photo'}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            {nullable && img?.src && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Remove</Button>
            )}
          </div>
          {img && (
            <>
              <label className="block text-sm font-medium">
                Description (alt text)
                <input className={cn(inputCls, 'mt-1')} value={img.alt} placeholder={HELP.alt} onChange={(e) => onChange({ ...img, alt: e.target.value })} />
              </label>
              <label className="block text-sm font-medium">
                Keep in frame when cropped
                <select className={cn(inputCls, 'mt-1 max-w-60')} value={String(img.position ?? 'center')} onChange={(e) => onChange({ ...img, position: e.target.value })}>
                  <option value="center 15%">Top</option>
                  <option value="center">Middle</option>
                  <option value="center 85%">Bottom</option>
                  {/* Built-in photos can carry a finer position; show it instead of silently displaying "Top" */}
                  {typeof img.position === 'string' && !['center 15%', 'center', 'center 85%'].includes(String(img.position)) && (
                    <option value={String(img.position)}>As set ({String(img.position)})</option>
                  )}
                </select>
              </label>
            </>
          )}
        </div>
      </div>
    </fieldset>
  )
}

function FileField({ id, value, onChange, onSize }: { id: string; value: string; onChange: (v: J) => void; onSize?: (s: string) => void }) {
  const [busy, setBusy] = useState(false)
  const pick = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(await uploadFile(file))
      onSize?.(formatSize(file.size))
      toast.success('PDF uploaded. Save to keep it.')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {safeHref(value) && <a href={safeHref(value)} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary underline">View current PDF</a>}
      <label htmlFor={id} className={cn('inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-medium hover:border-primary', busy && 'pointer-events-none opacity-60')}>
        <FileUp className="size-4" aria-hidden /> {busy ? 'Uploading…' : value ? 'Replace PDF' : 'Upload PDF'}
      </label>
      <input id={id} type="file" accept="application/pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>Remove</Button>}
    </div>
  )
}
