import { isImg } from '@/content/merge'
import { humanize, isObj, itemTitle, type J } from './labels'

/** One edited field: where it is, and what it said before and after. */
export type Change = { path: string[]; before: string; after: string }

const show = (v: J): string => {
  if (v === null || v === undefined) return 'Not set'
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (typeof v === 'string') return v.trim() === '' ? 'Empty' : v.length > 90 ? v.slice(0, 87) + '…' : v
  if (isImg(v)) return (v as { alt?: string }).alt || 'Photo'
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? '' : 's'}`
  if (isObj(v)) return itemTitle(v, 0)
  return String(v)
}
const same = (a: J, b: J) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Field-by-field differences between the content that is live (`live`, baked into this build)
 * and what the admin has saved (`saved`). Paths use the same labels as the editor.
 */
export function diff(live: J, saved: J, path: string[] = []): Change[] {
  if (same(live, saved)) return []
  if (isImg(live) || isImg(saved)) {
    const l = live as { src?: string } | null, s = saved as { src?: string } | null
    if (l?.src !== s?.src) return [{ path, before: l?.src ? 'Photo' : 'No photo', after: s?.src ? 'New photo' : 'No photo' }]
    return [{ path: [...path, 'Description'], before: show(live), after: show(saved) }]
  }
  if (Array.isArray(live) && Array.isArray(saved)) {
    const out: Change[] = []
    for (let i = 0; i < Math.max(live.length, saved.length); i++) {
      const name = itemTitle(saved[i] ?? live[i], i)
      if (i >= live.length) out.push({ path: [...path, name], before: '—', after: 'Added' })
      else if (i >= saved.length) out.push({ path: [...path, name], before: 'Removed', after: '—' })
      else out.push(...diff(live[i], saved[i], [...path, isObj(saved[i]) ? name : `#${i + 1}`]))
    }
    return out
  }
  if (isObj(live) && isObj(saved)) {
    return [...new Set([...Object.keys(live), ...Object.keys(saved)])].flatMap((k) => diff(live[k], saved[k], [...path, humanize(k)]))
  }
  return [{ path, before: show(live), after: show(saved) }]
}
