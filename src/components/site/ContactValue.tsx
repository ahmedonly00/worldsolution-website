import { Fragment } from 'react'

// The email and phone fields can hold several values separated by "/"; each becomes its own link.
const parts = (v: string) => v.split('/').map((p) => p.trim()).filter(Boolean)
const isEmail = (v: string) => /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(v.trim())
const isPhone = (v: string) => !v.includes('[') && v.replace(/\D/g, '').length >= 6

/** Real phone numbers only; a placeholder like "[+000 …]" yields none. */
export const phoneNumbers = (v: string) => parts(v).filter(isPhone)
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, '')}`

// Long addresses must be able to wrap (emails prefer to break after the @): narrow cards and footer columns would otherwise scroll sideways.
const linkClass = 'underline decoration-accent/60 decoration-2 underline-offset-4 hover:decoration-accent'

/** Emails or phones shown as tappable links; placeholders like "[email@…]" stay plain text. */
export function ContactValue({ kind, value }: { kind: 'email' | 'phone'; value: string }) {
  const items = parts(value)
  const ok = kind === 'email' ? isEmail : isPhone
  if (!items.length || !items.every(ok)) return <>{value}</>
  return items.map((v, i) => (
    <Fragment key={i}>
      {i > 0 && ' / '}
      <a className={`${linkClass} [overflow-wrap:anywhere]`} href={kind === 'email' ? `mailto:${v}` : telHref(v)}>
        {kind === 'email' ? <>{v.slice(0, v.indexOf('@') + 1)}<wbr />{v.slice(v.indexOf('@') + 1)}</> : v}
      </a>
    </Fragment>
  ))
}
