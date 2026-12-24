// The email and phone fields can hold several values separated by "/", each optionally labelled
// ("President: name@x.org"); each becomes its own line and link.
const parts = (v: string) =>
  v
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const m = /^([^:@]+):\s+(.+)$/.exec(p) // "Label: value" (a colon followed by a space; mailto:/tel: have none)
      return m ? { label: m[1].trim(), value: m[2].trim() } : { label: '', value: p }
    })
const isEmail = (v: string) => /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(v.trim())
const isPhone = (v: string) => !v.includes('[') && /^[+\d][\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 6

/** Real phone numbers only (labels stripped); a placeholder like "[+000 …]" yields none. */
export const phoneNumbers = (v: string) => parts(v).map((p) => p.value).filter(isPhone)
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, '')}`
/** WhatsApp click-to-chat link, or '' when the number isn't usable. */
export const whatsappHref = (number: string) => (isPhone(number) ? `https://wa.me/${number.replace(/\D/g, '')}` : '')

// Long addresses must be able to wrap (emails prefer to break after the @): narrow cards and footer columns would otherwise scroll sideways.
const linkClass = 'underline decoration-current/35 decoration-2 underline-offset-4 hover:decoration-current'

/** Emails or phones shown as tappable links, one per line; placeholders like "[email@…]" stay plain text. */
export function ContactValue({ kind, value }: { kind: 'email' | 'phone'; value: string }) {
  const items = parts(value)
  const ok = kind === 'email' ? isEmail : isPhone
  if (!items.length || !items.every((p) => ok(p.value))) return <>{value}</>
  return items.map(({ label, value: v }, i) => (
    <span key={i} className="block [&+&]:mt-1.5">
      {label && <span className="block text-[0.85em] opacity-75">{label}</span>}
      <a className={`${linkClass} [overflow-wrap:anywhere]`} href={kind === 'email' ? `mailto:${v}` : telHref(v)}>
        {kind === 'email' ? <>{v.slice(0, v.indexOf('@') + 1)}<wbr />{v.slice(v.indexOf('@') + 1)}</> : v}
      </a>
    </span>
  ))
}

/** Office hours: "Days, times" shows the days on one line and the time range on the next. */
export function Hours({ value }: { value: string }) {
  const i = value.lastIndexOf(', ') // last comma: "Mon, Wed, Fri, 9 am – 5 pm" keeps only the time unbroken
  if (i < 0) return <>{value}</>
  const time = value.slice(i + 2)
  return (
    <>
      <span className="block">{value.slice(0, i)}</span>
      {/* Keep a short time range on one line; a long tail may still wrap so narrow phones never scroll sideways. */}
      <span className={time.length <= 24 ? 'block whitespace-nowrap' : 'block'}>{time}</span>
    </>
  )
}
