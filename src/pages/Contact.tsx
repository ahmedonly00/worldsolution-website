import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react'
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
    ? [{ label: 'WhatsApp', value: <a href={whatsappHref(site.whatsapp)} target="_blank" rel="noopener noreferrer" className="underline decoration-current/35 decoration-2 underline-offset-4 hover:decoration-current">{site.whatsapp}</a>, icon: MessageCircle }]
    : []),
  // With a map, address and hours live in the "Visit our office" card below; without one, they're listed here.
  ...(!site.mapLocation && site.address.trim() ? [{ label: 'Address', value: site.address, icon: MapPin }] : []),
  ...(!site.mapLocation && site.hours.trim() ? [{ label: 'Office hours', value: <Hours value={site.hours} />, icon: Clock }] : []),
]

const c = content.contact
const MESSAGE_MAX = 4000 // same limit as contactSchema

// Browsers with `field-sizing: content` size the box natively (also after a resize or rotation); older ones use fitHeight.
const nativeFit = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content')

/** Grow the message box to fit what's typed (CSS caps it at 70% of the screen, then it scrolls). */
function fitHeight(el: HTMLTextAreaElement) {
  if (nativeFit) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
}

export default function Contact() {
  const form = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: '', email: '', subject: '', message: '' } })
  const { errors, isSubmitting } = form.formState
  const messageField = form.register('message')
  const messageRef = useRef<HTMLTextAreaElement | null>(null)
  const messageLength = form.watch('message').length
  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('contact_messages', v)
      toast.success('Thank you for your message. We’ll get back to you soon.')
      form.reset()
      if (messageRef.current) messageRef.current.style.height = '' // back to its starting size
    } catch {
      toast.error('Sorry, your message could not be sent. Please try again or email us directly.')
    }
  })

  return (
    <>
      <Seo path="/contact" title={c.seoTitle} description={c.seoDescription} image={c.heroImage.src} />
      <PageHero img={c.heroImage} height="short" eyebrow={c.heroEyebrow} title={c.heroTitle} subtitle={c.heroSubtitle} />

      <section className="section" aria-label="Contact details and form">
        {/* Heading above both columns so the details card and the form start level */}
        <div className="container-page">
          <h2>{c.detailsTitle}</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
            {/* Both columns stretch to the taller one, so the two cards are always the same height */}
            <Reveal className="flex flex-col">
              {/* One card, one row per detail. Side by side (lg), rows share the extra height evenly up to 12rem each
                  (so a long message never spreads them apart) but always grow to fit their own content. */}
              <ul className="card grid flex-1 content-start lg:auto-rows-[minmax(min-content,12rem)] divide-y divide-line px-6 py-2 md:px-8 md:py-3">
                {info.map((i) => (
                  <li key={i.label} className="flex flex-col justify-center py-5">
                    {/* Icon lines up with the label; the row as a whole is centred in its share of the card */}
                    <div className="flex items-start gap-4">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <i.icon className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <h3 className="font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase">{i.label}</h3>
                        <div className="mt-1 text-base break-words sm:text-lg">{i.value}</div>
                      </div>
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

            <Reveal delay={0.1} className="flex flex-col">
              <form onSubmit={onSubmit} noValidate className="card flex-1 space-y-6 p-6 md:p-8" aria-label="Contact form">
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
                <div>
                  <Field id="c-message" label="Message" error={errors.message?.message} describedBy="c-message-count">
                    <Textarea
                      rows={6}
                      maxLength={MESSAGE_MAX}
                      className="max-h-[70vh] min-h-[10.5rem] resize-none rounded-xl border-input bg-surface px-4 py-3 text-base [field-sizing:content]"
                      {...messageField}
                      ref={(el) => {
                        messageField.ref(el)
                        messageRef.current = el
                      }}
                      onInput={(e) => fitHeight(e.currentTarget)}
                    />
                  </Field>
                  <p id="c-message-count" className={`mt-2 text-right text-sm tabular-nums ${messageLength > MESSAGE_MAX * 0.9 ? 'font-medium text-terracotta-deep' : 'text-muted-foreground'}`}>
                    {messageLength.toLocaleString('en-US')} / {MESSAGE_MAX.toLocaleString('en-US')}<span className="sr-only"> characters</span>
                  </p>
                </div>
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending…' : 'Send message'}
                </Button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {site.mapLocation && (
      <section className="pb-14 md:pb-20" aria-label="Map">
        <div className="container-page">
          {/* Details beside the map, not over it, so Google's own place card and attribution stay visible. */}
          <div className="card grid overflow-hidden md:grid-cols-[minmax(17rem,1fr)_2fr]">
            <iframe
              title={`Map showing ${site.mapLocation}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapLocation)}&z=13&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="aspect-[4/3] w-full border-0 bg-secondary [filter:saturate(0.8)_sepia(0.12)] sm:aspect-[16/9] md:order-last md:aspect-auto md:h-full md:min-h-[26rem]"
            />
            <div className="flex flex-col gap-5 p-6 sm:p-8">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MapPin className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="text-2xl">Visit our office</h2>
                {site.address && <p className="mt-2 text-lg">{site.address}</p>}
              </div>
              {site.hours && (
                <p className="flex gap-3 text-muted-foreground">
                  <Clock className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                  <span><Hours value={site.hours} /></span>
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <Button asChild>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapLocation)}`} target="_blank" rel="noopener noreferrer">
                    <Navigation className="size-4" aria-hidden /> Get directions
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapLocation)}`} target="_blank" rel="noopener noreferrer">
                    Open in Google Maps
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  )
}
