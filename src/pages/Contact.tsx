import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { images } from '@/content/images'
import { site } from '@/content/site'
import { Field, inputClass } from '@/components/site/Field'
import { Reveal } from '@/components/site/Reveal'
import { Seo } from '@/components/site/Seo'
import { SocialLinks } from '@/components/site/SocialLinks'
import { PageHero } from '@/components/site/sections'
import { contactSchema, type ContactValues } from '@/lib/schemas'
import { submitForm } from '@/lib/submit'

const info = [
  { label: 'Email', value: site.email, icon: Mail },
  { label: 'Phone', value: site.phone, icon: Phone },
  { label: 'Address', value: site.address, icon: MapPin },
  { label: 'Office hours', value: site.hours, icon: Clock },
]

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
      <Seo path="/contact" title="Contact us" description="Get in touch with WorldSolution — questions, partnerships, media or volunteering. We’d love to hear from you." image={images.community.src} />
      <PageHero img={images.landscape} height="short" eyebrow="Contact" title="Let’s talk." subtitle="Questions, partnership ideas, media requests: write to us and a real person will reply." />

      <section className="section" aria-label="Contact details and form">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <Reveal>
            <h2 className="text-3xl md:text-4xl">Get in touch</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {info.map((i) => (
                <li key={i.label} className="card p-6">
                  <i.icon className="size-6 text-primary" aria-hidden />
                  <h3 className="mt-4 font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase">{i.label}</h3>
                  <p className="mt-1 break-words">{i.value}</p>
                </li>
              ))}
            </ul>
            <h3 className="mt-10 font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase">Follow us</h3>
            <SocialLinks tone="light" className="mt-3" />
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
          {/* TODO: replace with an embedded map of the office location */}
          <div className="flex aspect-[16/9] items-center justify-center rounded-[1.5rem] border border-dashed border-[#cfc6b5] bg-secondary text-center text-muted-foreground md:aspect-[21/7]">
            <div>
              <MapPin className="mx-auto size-10" aria-hidden />
              <p className="mt-3">[Map placeholder]</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
