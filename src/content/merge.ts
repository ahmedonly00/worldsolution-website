/** Shared by the site build, the admin page and scripts/check-content.ts — keep it free of app imports. */

/**
 * Lays saved content over the defaults. A saved value is used only when its type matches the
 * default's, so a malformed edit can't break a page, and fields added in code later still get defaults.
 * Arrays take the saved length; each item is merged against the matching default item (or the first).
 */
export function merge<T>(def: T, val: unknown): T {
  if (val === undefined) return def
  if (def === null) return (val === null || typeof val === 'number' || (typeof val === 'object' && !Array.isArray(val)) ? val : def) as T
  if (Array.isArray(def)) return (Array.isArray(val) ? val.map((v, i) => merge(def[i] ?? def[0], v)) : def) as T
  // Photos are replaced whole: an uploaded photo has no srcSet, so a field-by-field merge would keep the old one's.
  if (isImg(def)) return (isImg(val) ? val : def) as T
  if (typeof def === 'object') {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return def
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(def)) out[k] = merge((def as Record<string, unknown>)[k], (val as Record<string, unknown>)[k])
    return out as T
  }
  // A number field can be cleared (null) in the admin to show its placeholder again.
  if (typeof def === 'number') return (val === null || typeof val === 'number' ? val : def) as T
  return (typeof val === typeof def ? val : def) as T
}

export const isImg = (v: unknown): v is { src: string; alt: string } =>
  !!v && typeof v === 'object' && typeof (v as { src?: unknown }).src === 'string' && typeof (v as { alt?: unknown }).alt === 'string'

/** Only http(s), mailto and tel links are rendered from editable content. */
// `/x` is internal, but `//host` is another site (protocol-relative), so it is refused.
export const safeHref = (href: string) => (/^(https?:\/\/|mailto:|tel:|\/(?![\/\\]))/i.test(href.trim()) ? href.trim() : '')
