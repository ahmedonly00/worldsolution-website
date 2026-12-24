import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { programs } from '@/content/programs'
import { content, safeHref } from '@/content'
import { site } from '@/content/site'
import { submitForm } from '@/lib/submit'
import { Wordmark } from './Logo'
import { ContactValue } from './ContactValue'
import { SocialLinks } from './SocialLinks'

// The reports link leads to About's documents, which only list uploaded files.
const hasDocuments = content.about.documents.some((d) => safeHref(d.fileUrl))

export function Footer() {
  // Plain form (no react-hook-form) keeps the footer out of the form-library bundle.
  const [email, setEmail] = useState('')
  const [err, setErr] = useState<string>()
  const [busy, setBusy] = useState(false)
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const v = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      ;(e.currentTarget as HTMLFormElement).querySelector('input')?.focus() // match the other forms: focus the invalid field
      return setErr(v ? 'Please enter a valid email address.' : 'Please enter your email address.')
    }
    setErr(undefined)
    setBusy(true)
    try {
      await submitForm('newsletter_subscribers', { email: v })
      toast.success('You’re subscribed. Thank you for following our work!')
      setEmail('')
    } catch {
      toast.error('Sorry, we couldn’t subscribe you right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <footer className="border-t-[3px] border-accent bg-[#001736] text-white">
      <div className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-16">
        <div className="lg:col-span-3">
          <Link to="/" className="inline-block rounded-lg" aria-label="WorldSolution home">
            <Wordmark onDark />
          </Link>
          <p className="mt-5 max-w-sm text-white/85">{site.mission}</p>
          <p className="mt-5 font-display text-base font-semibold italic text-accent-soft">{site.taglineShort}</p>
          <p className="mt-1 text-sm text-white/75">{site.taglineLong}</p>
          <SocialLinks className="mt-6" />
        </div>

        <FooterCol title="Our Work" className="lg:col-span-3">
          {programs.map((p) => (
            <FooterLink key={p.slug} to={`/work/${p.slug}`}>{p.shortName}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Get Involved" className="lg:col-span-2">
          <FooterLink to="/get-involved#donate">Donate</FooterLink>
          <FooterLink to="/get-involved#volunteer">Volunteer</FooterLink>
          <FooterLink to="/get-involved#partner">Partner with us</FooterLink>
          <FooterLink to="/get-support">Get support</FooterLink>
          <FooterLink to="/about">About us</FooterLink>
        </FooterCol>

        <div className="space-y-8 md:col-span-2 lg:col-span-4">
          <FooterCol title="Contact">
            <li className="flex gap-3 [overflow-wrap:anywhere]"><Mail className="mt-1 size-4 shrink-0 text-accent" aria-hidden /> <span><ContactValue kind="email" value={site.email} /></span></li>
            <li className="flex gap-3"><Phone className="mt-1 size-4 shrink-0 text-accent" aria-hidden /> <span><ContactValue kind="phone" value={site.phone} /></span></li>
            <li className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0 text-accent" aria-hidden /> {site.address}</li>
          </FooterCol>
          <form onSubmit={onSubmit} noValidate aria-labelledby="newsletter-title">
            <h2 id="newsletter-title" className="font-sans text-base font-semibold text-white">{site.footerNewsletterTitle}</h2>
            <p className="mt-1 text-sm text-white/75">{site.footerNewsletterText}</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row lg:flex-col">
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={!!err}
                aria-describedby={err ? 'newsletter-error' : undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-12 min-w-0 flex-1 rounded-full border border-white/30 bg-white/10 px-5 text-white placeholder:text-white/60 focus-visible:border-accent"
              />
              <Button type="submit" variant="accent" disabled={busy} className="min-h-12">
                Subscribe
              </Button>
            </div>
            {err && <p id="newsletter-error" role="alert" className="mt-2 text-sm text-[#ffd59a]">{err}</p>}
          </form>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-white/80 md:flex-row md:items-center md:justify-between">
          <p>{site.copyright}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {hasDocuments && (
              <li><Link className="inline-block py-2 hover:text-white hover:underline" to="/about#accountability">Reports &amp; policies</Link></li>
            )}
            <li>
              {safeHref(site.privacyPolicyUrl) ? (
                <a className="inline-block py-2 hover:text-white hover:underline" href={safeHref(site.privacyPolicyUrl)}>Privacy policy</a>
              ) : (
                <Link className="inline-block py-2 hover:text-white hover:underline" to="/privacy">Privacy policy</Link>
              )}
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="font-sans text-base font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-2 text-white/85">{children}</ul>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="inline-block py-1.5 hover:text-white hover:underline">{children}</Link>
    </li>
  )
}
