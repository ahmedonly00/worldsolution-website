// Plain-language names for content fields, shared by the editor and the publish summary.

export type J = unknown
export type Obj = Record<string, J>

export const LABELS: Record<string, string> = {
  seoTitle: 'Google title', seoDescription: 'Google description', href: 'Link', url: 'Link', fileUrl: 'PDF file', cardLine: 'Card text',
  shortName: 'Short name', taglineShort: 'Short tagline', taglineLong: 'Long tagline', heroTitleHighlight: 'Hero title (amber part)',
  presetAmounts: 'Suggested amounts', mapLocation: 'Map location', symbol: 'Icon', whyItMatters: 'Why it matters',
}

export const humanize = (k: string) =>
  LABELS[k] ?? k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()).replace(/\bseo\b/i, 'SEO')

export const isObj = (v: J): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v)

/** A readable name for a list item: its title, name or label when it has one. */
export function itemTitle(v: J, i: number) {
  if (isObj(v)) for (const k of ['shortName', 'title', 'name', 'label', 'text']) if (typeof v[k] === 'string' && v[k]) return String(v[k]).slice(0, 60)
  return `Item ${i + 1}`
}
