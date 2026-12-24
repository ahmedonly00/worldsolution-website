import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { content } from '@/content'
import { site } from '@/content/site'
import { ContactValue, Hours, whatsappHref } from '@/components/site/ContactValue'
import { Field, inputClass } from '@/components/site/Field'
import { Reveal } from '@/components/site/Reveal'
import { Seo } from '@/components/site/Seo'
import { SocialLinks, socialProfiles } from '@/components/site/SocialLinks'
import { PageHero } from '@/components/site/sections'
import { contactSchema, type ContactValues } from '@/lib/schemas'
import { submitForm } from '@/lib/submit'

const info = [
  { label: 'Email', value: <ContactValue kind="email" value={site.email} />, icon: Mail },
  { label: 'Phone', value: <ContactValue kind="phone" value={site.phone} />, icon: Phone },
  ...(whatsappHref(site.whatsapp)
    ? [{ label: 'WhatsApp', value: <a href={whatsappHref(site.whatsapp)} target="_blank" rel="noopener noreferrer" className="underline decoration-accent/60 decoration-2 underline-offset-4 hover:decoration-accent">{site.whatsapp}</a>, icon: MessageCircle }]
    : []),
  { label: 'Address', value: site.address, icon: MapPin },
  { label: 'Office hours', value: <Hours value={site.hours} />, icon: Clock },
]

const c = content.contact

export default function Contact() {
  const form = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: '', email: '', subject: '', message: '' } })
  const { errors, isSubmitting } = form.formState
  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('contact_messages', v)
      toast.success('Thank you for your message. We’ll get back to you soon.')
      form.reset()
    } catch {
      toast.error('Sorry, your message could not be sent. Please try again or email us directly.')
    }
  })

  return (
    <>
      <Seo path="/contact" title={c.seoTitle} description={c.seoDescription} image={c.heroImage.src} />
      <PageHero img={c.heroImage} height="short" eyebrow={c.heroEyebrow} title={c.heroTitle} subtitle={c.heroSubtitle} />

      <section className="section" aria-label="Contact details and form">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <Reveal>
            <h2>{c.detailsTitle}</h2>
            {/* One card, one row per detail: reads the same on every screen width */}
            <ul className="card mt-8 divide-y divide-line px-5 sm:px-7">
              {info.map((i) => (
                <li key={i.label} className="flex gap-4 py-5">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <i.icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase">{i.label}</h3>
                    <div className="mt-1 text-lg break-words">{i.value}</div>
                  </div>
                </li>
              ))}
            </ul>
            {socialProfiles.length > 0 && (
              <>
                <h3 className="mt-10 font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase">{c.followTitle}</h3>
                <SocialLinks tone="light" className="mt-3" />
              </>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6 md:p-10" aria-label="Contact form">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="c-name" label="Name" error={errors.name?.message}>
                  <Input autoComplete="name" className={inputClass} {...form.register('name')} />
                </Field>
                <Field id="c-email" label="Email" error={errors.email?.message}>
                  <Input type="email" autoComplete="email" className={inputClass} {...form.register('email')} />
                </Field>
              </div>
              <Field id="c-subject" label="Subject" error={errors.subject?.message}>
                <Input className={inputClass} {...form.register('subject')} />
              </Field>
              <Field id="c-message" label="Message" error={errors.message?.message}>
                <Textarea rows={6} className="rounded-xl border-input bg-surface px-4 py-3 text-base" {...form.register('message')} />
              </Field>
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send message'}
              </Button>
            </form>
          </Reveal>
        </div>
      </section>

      <section className="pb-20 md:pb-28" aria-label="Map">
        <div className="container-page">
          {site.mapLocation ? (
            <>
              <iframe
                title={`Map showing ${site.mapLocation}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapLocation)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[16/9] w-full rounded-[1.5rem] border border-line md:aspect-[21/7]"
              />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapLocation)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 py-2 font-semibold text-primary hover:underline"
              >
                <MapPin className="size-4" aria-hidden /> Open in Google Maps
              </a>
            </>
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center rounded-[1.5rem] border border-dashed border-[#cfc6b5] bg-secondary text-center text-muted-foreground md:aspect-[21/7]">
              <div>
                <MapPin className="mx-auto size-10" aria-hidden />
                <p className="mt-3">[Map placeholder]</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
