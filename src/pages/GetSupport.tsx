import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { content, safeHref } from '@/content'
import { icon } from '@/content/icons'
import { site } from '@/content/site'
import { ContactValue, Hours, phoneNumbers, telHref, whatsappHref } from '@/components/site/ContactValue'
import { Field, inputClass, SelectWrap } from '@/components/site/Field'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'
import { supportSchema, type SupportValues } from '@/lib/schemas'
import { submitForm } from '@/lib/submit'

const c = content.getSupport

// The Call button dials the first number.
const firstNumber = phoneNumbers(site.phone)[0]
// WhatsApp is how many people in Somalia prefer to get in touch; hidden when no number is set.
const whatsapp = whatsappHref(site.whatsapp)

export default function GetSupport() {
  const form = useForm<SupportValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: { name: '', contact: '', location: '', need: '', message: '' },
  })
  const { errors, isSubmitting } = form.formState

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('support_requests', v)
      toast.success('Thank you. We have received your request and will contact you soon.')
      form.reset()
    } catch {
      toast.error(`Sorry, we could not send your request. Please try again${firstNumber ? `, or call us on ${firstNumber}` : ''}.`)
    }
  })

  return (
    <div className="text-lg md:text-xl">
      <Seo
        path="/get-support"
        title={c.seoTitle}
        description={c.seoDescription}
        image={c.heroImage.src}
      />
      <PageHero
        img={c.heroImage}
        height="short"
        eyebrow={c.heroEyebrow}
        title={c.heroTitle}
        subtitle={c.heroSubtitle}
      >
        <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
          <a href="#request">Ask for help</a>
        </Button>
        {firstNumber && (
          <Button asChild size="lg" variant="light">
            <a href={telHref(firstNumber)}><Phone aria-hidden /> Call us</a>
          </Button>
        )}
        {whatsapp && (
          <Button asChild size="lg" variant="light">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> WhatsApp us</a>
          </Button>
        )}
      </PageHero>

      <p className="border-b border-line bg-[#fbf0dc] py-4 text-center text-base">
        <strong>{c.emergencyTitle}</strong> {c.emergencyText}
      </p>

      <section className="section" aria-labelledby="how-title">
        <div className="container-page">
          <SectionHeading id="how-title" title={c.helpTitle} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {c.help.map((h, i) => {
              const HelpIcon = icon(h.icon)
              return (
                <li key={i} className="card flex gap-5 p-7">
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#e6edf7] text-primary">
                    <HelpIcon className="size-7" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-2xl">{h.title}</h3>
                    <p className="mt-2 text-muted-foreground">{h.text}</p>
                    {safeHref(h.link).startsWith('/') && (
                      <Link to={h.link} className="mt-3 inline-block py-1 text-base font-semibold text-primary underline underline-offset-4">
                        Learn more<span className="sr-only"> about {h.title}</span>
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section bg-secondary" aria-labelledby="steps-title">
        <div className="container-page">
          <SectionHeading id="steps-title" title={c.stepsTitle} />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {c.steps.map((s, i) => (
              <li key={i} className="card p-7">
                <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary font-display text-2xl font-semibold text-white" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-2xl"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          {/* Shown once WorldSolution has written its eligibility rules in the admin */}
          {c.eligibilityText.trim() && (
            <div className="card mt-8 flex gap-5 p-7">
              <ShieldCheck className="size-8 shrink-0 text-primary" aria-hidden />
              <div>
                <h3 className="text-2xl">{c.eligibilityTitle}</h3>
                <p className="mt-2 whitespace-pre-line text-muted-foreground">{c.eligibilityText}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="request" className="section scroll-mt-24" aria-labelledby="request-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal>
            <h2 id="request-title">{c.requestTitle}</h2>
            <p className="mt-4 text-muted-foreground">{c.requestIntro}</p>
            <form onSubmit={onSubmit} noValidate className="card mt-8 space-y-6 p-6 md:p-10" aria-labelledby="request-title">
              <Field large id="s-name" label="Your name" hint="A first name or nickname is fine." error={errors.name?.message}>
                <Input autoComplete="name" className={`${inputClass} min-h-14 text-lg`} {...form.register('name')} />
              </Field>
              <Field large id="s-contact" label="Phone number or email" hint="So we can reach you." error={errors.contact?.message}>
                <Input autoComplete="tel" className={`${inputClass} min-h-14 text-lg`} {...form.register('contact')} />
              </Field>
              <Field large id="s-location" label="Where are you?" hint="Your town, village or area." error={errors.location?.message}>
                <Input autoComplete="address-level2" className={`${inputClass} min-h-14 text-lg`} {...form.register('location')} />
              </Field>
              <Controller
                control={form.control}
                name="need"
                render={({ field }) => (
                  <Field large id="s-need" label="What kind of help do you need?" error={errors.need?.message}>
                    <SelectWrap
                      value={field.value}
                      onChange={field.onChange}
                      options={[...c.help.map((h) => ({ value: h.title, label: h.title })), { value: 'Something else', label: 'Something else' }]}
                    />
                  </Field>
                )}
              />
              <Field large id="s-message" label="Tell us a little about your situation" error={errors.message?.message}>
                <Textarea rows={4} className="rounded-xl border-input bg-surface px-4 py-3 text-lg" {...form.register('message')} />
              </Field>
              <Button type="submit" size="lg" className="w-full text-lg" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send my request'}
              </Button>
              <p className="text-base text-muted-foreground">{c.privacyNote}</p>
            </form>
          </Reveal>
          <Reveal delay={0.1}>
            <h2>{c.otherWaysTitle}</h2>
            <ul className="mt-8 space-y-6">
              <ContactLine icon={Phone} label="Call" value={<ContactValue kind="phone" value={site.phone} />} />
              {whatsapp && <ContactLine icon={MessageCircle} label="WhatsApp" value={<a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline decoration-current/35 decoration-2 underline-offset-4 hover:decoration-current">{site.whatsapp}</a>} />}
              <ContactLine icon={Mail} label="Email" value={<ContactValue kind="email" value={site.email} />} />
              <ContactLine icon={MapPin} label="Visit" value={site.address} />
              <ContactLine icon={Clock} label="Opening hours" value={<Hours value={site.hours} />} />
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

function ContactLine({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#e8f5e3] text-[#17691a]">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-muted-foreground">{label}</p>
        <div className="text-xl">{value}</div>
      </div>
    </li>
  )
}
