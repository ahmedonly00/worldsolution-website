import { Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { BookOpen, Clock, HandHeart, HeartPulse, Mail, MapPin, MessageSquareText, Phone, PhoneCall, ShieldCheck, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { images } from '@/content/images'
import { site } from '@/content/site'
import { Field, inputClass, SelectWrap } from '@/components/site/Field'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'
import { supportSchema, type SupportValues } from '@/lib/schemas'
import { submitForm } from '@/lib/submit'

const help = [
  { value: 'relief', title: 'Emergency relief', text: 'Food, water, shelter and household items when you are facing a crisis.', icon: HandHeart, to: '/work/humanitarian-relief' },
  { value: 'health', title: 'Health support', text: 'Health information and help reaching care for mothers, children and older persons.', icon: HeartPulse, to: '/work/health-community-care' },
  { value: 'skills', title: 'Skills training', text: 'Practical training for young people, in trades, farming and small business.', icon: Wrench, to: '/work/youth-empowerment' },
  { value: 'education', title: 'Education', text: 'Reading, writing and learning support for youth and adults.', icon: BookOpen, to: '/work/education-literacy' },
]

const steps = [
  { title: 'Tell us what you need', text: 'Fill in the short form below, call us, or visit our office. You can ask someone to help you.', icon: MessageSquareText },
  { title: 'We contact you', text: 'A member of our team will reach you to understand your situation. Your information stays private.', icon: PhoneCall },
  { title: 'We find the right help', text: 'We connect you with our programs or with trusted partners who can help.', icon: HandHeart },
]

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
      toast.error(`Sorry, we could not send your request. Please try again, or call us on ${site.phone}.`)
    }
  })

  return (
    <div className="text-lg md:text-xl">
      <Seo
        path="/get-support"
        title="Get support"
        description="Need help? Learn how WorldSolution can support you with emergency relief, health, skills training and education, and how to ask for assistance."
        image={images.waterCarry.src}
      />
      <PageHero
        img={images.waterCarry}
        height="short"
        eyebrow="Get support"
        title="We are here to help."
        subtitle="If you or your family need support, you can ask us. It is free, and we will treat you with respect."
      >
        <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
          <a href="#request">Ask for help</a>
        </Button>
        <Button asChild size="lg" variant="light">
          <a href={`tel:${site.phone}`}><Phone aria-hidden /> Call us</a>
        </Button>
      </PageHero>

      <p className="border-b border-line bg-[#fbf0dc] py-4 text-center text-base">
        <strong>In an emergency</strong> where someone is in danger, please contact your local emergency services first.
      </p>

      <section className="section" aria-labelledby="how-title">
        <div className="container-page">
          <SectionHeading id="how-title" title="How we can help" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {help.map((h) => (
              <li key={h.value} className="card flex gap-5 p-7">
                <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#e4eee7] text-primary">
                  <h.icon className="size-7" aria-hidden />
                </span>
                <div>
                  <h3 className="text-2xl">{h.title}</h3>
                  <p className="mt-2 text-muted-foreground">{h.text}</p>
                  <Link to={h.to} className="mt-3 inline-block py-1 text-base font-semibold text-primary underline underline-offset-4">
                    Learn more<span className="sr-only"> about {h.title}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-secondary" aria-labelledby="steps-title">
        <div className="container-page">
          <SectionHeading id="steps-title" title="Asking for help is simple" />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="card p-7">
                <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary font-serif text-2xl font-semibold text-white" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-2xl"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="card mt-8 flex gap-5 p-7">
            <ShieldCheck className="size-8 shrink-0 text-primary" aria-hidden />
            <div>
              <h3 className="text-2xl">Who can get help?</h3>
              {/* TODO: replace with WorldSolution's real eligibility criteria */}
              <p className="mt-2 text-muted-foreground">
                [Eligibility criteria — describe who can receive support, which areas we serve, and any documents people may need. Keep the language simple.]
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="request" className="section scroll-mt-24" aria-labelledby="request-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal>
            <h2 id="request-title">Ask for help</h2>
            <p className="mt-4 text-muted-foreground">We only need your name, how to reach you, and where you are. Write as much or as little as you like.</p>
            <form onSubmit={onSubmit} noValidate className="card mt-8 space-y-6 p-6 md:p-10" aria-labelledby="request-title">
              <Field large id="s-name" label="Your name" error={errors.name?.message}>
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
                      options={[...help.map((h) => ({ value: h.value, label: h.title })), { value: 'other', label: 'Something else' }]}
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
              <p className="text-base text-muted-foreground">We keep your information private and use it only to help you.</p>
            </form>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl md:text-4xl">Other ways to reach us</h2>
            <ul className="mt-8 space-y-6">
              <ContactLine icon={Phone} label="Call" value={site.phone} />
              <ContactLine icon={Mail} label="Email" value={site.email} />
              <ContactLine icon={MapPin} label="Visit" value={site.address} />
              <ContactLine icon={Clock} label="Opening hours" value={site.hours} />
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

function ContactLine({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fbf0dc] text-[#8a5a10]">
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <p className="text-base font-semibold text-muted-foreground">{label}</p>
        <p className="text-xl">{value}</p>
      </div>
    </li>
  )
}
