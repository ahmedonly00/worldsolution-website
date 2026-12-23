import { Fragment } from 'react'

// The phone field can hold several numbers separated by "/"; each becomes its own link.
export const phoneNumbers = (phone: string) => phone.split('/').map((p) => p.trim()).filter(Boolean)
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, '')}`

const isEmail = (v: string) => /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(v.trim())
const isPhone = (v: string) => !v.includes('[') && v.replace(/\D/g, '').length >= 6

const linkClass = 'underline decoration-accent/60 decoration-2 underline-offset-4 hover:decoration-accent'

/** Email or phone shown as tappable links; placeholders like "[email@…]" stay plain text. */
export function ContactValue({ kind, value }: { kind: 'email' | 'phone'; value: string }) {
  if (kind === 'email') {
    return isEmail(value) ? <a className={linkClass} href={`mailto:${value.trim()}`}>{value.trim()}</a> : <>{value}</>
  }
  const numbers = phoneNumbers(value)
  if (!numbers.every(isPhone)) return <>{value}</>
  return numbers.map((n, i) => (
    <Fragment key={n}>
      {i > 0 && ' / '}
      <a className={`${linkClass} whitespace-nowrap`} href={telHref(n)}>{n}</a>
    </Fragment>
  ))
}
