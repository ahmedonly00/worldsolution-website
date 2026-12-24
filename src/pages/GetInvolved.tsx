import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { CheckCircle2, HandCoins, HandHeart, Handshake, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { confirmedGifts, content, money } from '@/content'
import { programs } from '@/content/programs'
import { ChoiceChips, Field, FieldError, inputClass, SelectWrap } from '@/components/site/Field'
import { Reveal } from '@/components/site/Reveal'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'
import {
  donationSchema,
  partnerSchema,
  volunteerSchema,
  type DonationValues,
  type PartnerValues,
  type VolunteerValues,
} from '@/lib/schemas'
import { submitForm } from '@/lib/submit'
import { cn } from '@/lib/utils'

const c = content.getInvolved
// At most 4 buttons: the donations table only accepts preset_tier 0–3. An amount left empty in the admin gets no button,
// and the tier saved is the amount's original position, so tiers stay comparable when one is cleared.
const presetAmounts = content.donations.presetAmounts.slice(0, 4)
const donateEmail = content.site.email.match(/[^\s@/:]+@[^\s@/]+\.[a-z]{2,}/i)?.[0] ?? ''
const presets = presetAmounts.flatMap((a, i) => (a === null ? [] : [{ tier: i, amount: a }]))
const defaultPreset = presets.length ? presets[Math.min(1, presets.length - 1)].tier : null // second amount when there is one
const designations = [{ value: 'most-needed', label: 'Where most needed' }, ...programs.map((p) => ({ value: p.slug, label: p.shortName }))]
const skills = ['Teaching & mentoring', 'Health & care', 'Agriculture', 'Trades & technical', 'Fundraising', 'Communications & media', 'IT & data', 'Logistics', 'Languages & translation']
const availability = ['Weekdays', 'Weekends', 'Evenings', 'Flexible', 'Remote only']
const failMsg = 'Sorry, something went wrong. Please try again in a moment.'

export default function GetInvolved() {
  return (
    <>
      <Seo
        path="/get-involved"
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
      />

      <nav aria-label="On this page" className="sticky top-[4.5rem] z-30 border-b border-line bg-background/95 backdrop-blur lg:top-20">
        <ul className="container-page flex gap-2 overflow-x-auto py-3">
          {[
            { href: '#donate', label: 'Donate', Icon: HandCoins },
            { href: '#volunteer', label: 'Volunteer', Icon: HandHeart },
            { href: '#partner', label: 'Partner', Icon: Handshake },
          ].map(({ href, label, Icon }) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 font-medium hover:border-primary">
                <Icon className="size-4 text-primary" aria-hidden /> {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="donate" className="section scroll-mt-36" aria-labelledby="donate-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <Reveal>
            <h2 id="donate-title">{c.donateTitle}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{c.donateText}</p>
            {donateEmail && (
              <p className="mt-4 flex items-start gap-2 text-muted-foreground">
                <Mail className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                <span>Prefer email? Write to <a href={`mailto:${donateEmail}?subject=Donation`} className="font-medium text-primary underline underline-offset-4 [overflow-wrap:anywhere]">{donateEmail}</a> and we’ll arrange your gift with you.</span>
              </p>
            )}
            {confirmedGifts.length > 0 && <ul className="mt-8 space-y-4">
              {confirmedGifts.map((g, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-display text-xl font-semibold text-primary">{money(g.amount)}</span>
                  <span className="pt-0.5">{g.text}</span>
                </li>
              ))}
            </ul>}
          </Reveal>
          <Reveal delay={0.1}>
            <DonatePanel />
          </Reveal>
        </div>
      </section>

      <section id="volunteer" className="section scroll-mt-36 bg-secondary" aria-labelledby="volunteer-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <Reveal>
            <h2 id="volunteer-title">{c.volunteerTitle}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{c.volunteerText}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <VolunteerForm />
          </Reveal>
        </div>
      </section>

      <section id="partner" className="section scroll-mt-36" aria-labelledby="partner-title">
        <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <Reveal>
            <h2 id="partner-title">{c.partnerTitle}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{c.partnerText}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <PartnerForm />
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ---------------- Donate ---------------- */

function DonatePanel() {
  const [done, setDone] = useState<null | { name: string; monthly: boolean }>(null)
  // ?fund=<program slug>&frequency=one-time come from the homepage action bar; unknown values fall back to defaults
  const [params] = useSearchParams()
  const fund = params.get('fund')
  const form = useForm<DonationValues>({
    resolver: zodResolver(donationSchema),
    defaultValues: { frequency: params.get('frequency') === 'one-time' ? 'one-time' : 'monthly', preset: defaultPreset,
      custom: '', designation: designations.some((d) => d.value === fund) ? fund! : 'most-needed', name: '', email: '' },
  })
  const { errors, isSubmitting } = form.formState
  const preset = form.watch('preset')

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('donations', {
        frequency: v.frequency,
        preset_tier: v.preset,
        amount: v.preset !== null ? presetAmounts[v.preset] : Number(v.custom),
        designation: v.designation,
        name: v.name,
        email: v.email,
      })
      setDone({ name: v.name.split(' ')[0], monthly: v.frequency === 'monthly' })
      toast.success('Thank you. We’ve received your pledge.')
    } catch {
      toast.error(failMsg)
    }
  })

  if (done) {
    return (
      <div className="card p-8 text-center md:p-12" role="status">
        <CheckCircle2 className="mx-auto size-14 text-primary" aria-hidden />
        <h3 className="mt-5 text-3xl">Thank you, {done.name}.</h3>
        <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
          We’ve received your {done.monthly ? 'monthly pledge' : 'pledge'}. Online payment isn’t available yet, so we’ll email you
          with the ways you can pay.
        </p>
        {/* TODO: replace this step with the payment provider's checkout once connected */}
        <Button variant="outline" className="mt-8" onClick={() => (form.reset(), setDone(null))}>
          Make another pledge
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-7 p-6 md:p-10" aria-label="Pledge form">
      <Controller
        control={form.control}
        name="frequency"
        render={({ field }) => (
          <div>
            <p id="freq-label" className="mb-3 text-base font-semibold">Gift type</p>
            <ToggleGroup
              type="single"
              aria-labelledby="freq-label"
              value={field.value}
              onValueChange={(v) => v && field.onChange(v)}
              className="grid w-full grid-cols-2 rounded-full bg-secondary p-1"
            >
              {(['monthly', 'one-time'] as const).map((f) => (
                <ToggleGroupItem
                  key={f}
                  value={f}
                  className="min-h-11 rounded-full! text-base font-semibold data-[state=on]:bg-primary data-[state=on]:text-white"
                >
                  {f === 'monthly' ? 'Monthly' : 'One-time'}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
      />

      <div className="space-y-3">
        {presets.length > 0 && <ChoiceChips
          legend="Amount"
          layout="grid"
          name="amount-preset"
          type="radio"
          options={presets.map((p) => ({ value: String(p.tier), label: money(p.amount) }))}
          isChecked={(v) => preset === Number(v)}
          onToggle={(v) => {
            form.setValue('preset', Number(v))
            form.setValue('custom', '')
            form.clearErrors('custom')
          }}
        />}
        <div className="space-y-2">
          <label htmlFor="custom-amount" className={cn('font-medium', presets.length ? 'text-sm text-muted-foreground' : 'text-base font-semibold')}>{presets.length ? 'Or enter another amount' : 'Amount'}</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" aria-hidden>{content.donations.currency}</span>
            <Input
              id="custom-amount"
              inputMode="decimal"
              placeholder="0.00"
              aria-invalid={!!errors.custom}
              aria-describedby={errors.custom ? 'custom-amount-error' : undefined}
              className={cn(inputClass, 'pl-8')}
              {...form.register('custom', { onChange: () => form.setValue('preset', null) })}
            />
          </div>
          <FieldError id="custom-amount-error" error={errors.custom?.message} />
        </div>
      </div>

      <Controller
        control={form.control}
        name="designation"
        render={({ field }) => (
          <Field id="designation" label="Direct my gift to">
            <SelectWrap value={field.value} onChange={field.onChange} options={designations} />
          </Field>
        )}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="donor-name" label="Full name" error={errors.name?.message}>
          <Input autoComplete="name" className={inputClass} {...form.register('name')} />
        </Field>
        <Field id="donor-email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" className={inputClass} {...form.register('email')} />
        </Field>
      </div>

      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : pledgeLabel(preset !== null ? presetAmounts[preset] : Number(form.watch('custom')) || null, form.watch('frequency'))}
      </Button>
      <p className="flex items-start justify-center gap-2 text-center text-sm text-muted-foreground">
        <Mail className="mt-0.5 size-4 shrink-0" aria-hidden /> No payment is taken on this site. We’ll email you with the ways you can pay.
      </p>
    </form>
  )
}

/** "Pledge $50 monthly" once an amount is chosen; "Pledge my gift" before that. */
function pledgeLabel(amount: number | null, frequency: DonationValues['frequency']) {
  if (!amount) return 'Pledge my gift'
  return `Pledge ${money(amount)}${frequency === 'monthly' ? ' monthly' : ''}`
}

/* ---------------- Volunteer ---------------- */

function VolunteerForm() {
  const form = useForm<VolunteerValues>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: { name: '', email: '', phone: '', skills: [], availability: '', message: '' },
  })
  const { errors, isSubmitting } = form.formState
  const chosen = form.watch('skills')

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('volunteer_applications', { ...v, phone: v.phone || null, message: v.message || null })
      toast.success('Thank you for offering to volunteer! We’ll be in touch soon.')
      form.reset()
    } catch {
      toast.error(failMsg)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6 md:p-10" aria-label="Volunteer form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="vol-name" label="Full name" error={errors.name?.message}>
          <Input autoComplete="name" className={inputClass} {...form.register('name')} />
        </Field>
        <Field id="vol-email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" className={inputClass} {...form.register('email')} />
        </Field>
      </div>
      <Field id="vol-phone" label="Phone" optional error={errors.phone?.message}>
        <Input type="tel" autoComplete="tel" className={inputClass} {...form.register('phone')} />
      </Field>
      <ChoiceChips
        legend="Skills you can offer"
        name="skills"
        type="checkbox"
        options={skills.map((s) => ({ value: s, label: s }))}
        isChecked={(v) => chosen.includes(v)}
        onToggle={(v) =>
          form.setValue('skills', chosen.includes(v) ? chosen.filter((s) => s !== v) : [...chosen, v], { shouldValidate: form.formState.isSubmitted })
        }
        error={errors.skills?.message}
      />
      <Controller
        control={form.control}
        name="availability"
        render={({ field }) => (
          <Field id="vol-availability" label="Availability" error={errors.availability?.message}>
            <SelectWrap value={field.value} onChange={field.onChange} options={availability.map((a) => ({ value: a, label: a }))} />
          </Field>
        )}
      />
      <Field id="vol-message" label="Anything else you’d like us to know?" optional error={errors.message?.message}>
        <Textarea rows={4} className="rounded-xl border-input bg-surface px-4 py-3 text-base" {...form.register('message')} />
      </Field>
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Apply to volunteer'}
      </Button>
    </form>
  )
}

/* ---------------- Partner ---------------- */

function PartnerForm() {
  const form = useForm<PartnerValues>({
    resolver: zodResolver(partnerSchema),
    defaultValues: { organization: '', contactPerson: '', email: '', type: undefined, message: '' },
  })
  const { errors, isSubmitting } = form.formState
  const type = form.watch('type')

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submitForm('partner_inquiries', {
        organization: v.organization,
        contact_person: v.contactPerson,
        email: v.email,
        partnership_type: v.type,
        message: v.message,
      })
      toast.success('Thank you! Our partnerships team will reply soon.')
      form.reset()
    } catch {
      toast.error(failMsg)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6 md:p-10" aria-label="Partnership form">
      <Field id="p-org" label="Organization" error={errors.organization?.message}>
        <Input autoComplete="organization" className={inputClass} {...form.register('organization')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="p-person" label="Contact person" error={errors.contactPerson?.message}>
          <Input autoComplete="name" className={inputClass} {...form.register('contactPerson')} />
        </Field>
        <Field id="p-email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" className={inputClass} {...form.register('email')} />
        </Field>
      </div>
      <ChoiceChips
        legend="Partnership type"
        name="partnership-type"
        type="radio"
        options={(['Funding', 'Technical', 'In-kind', 'Implementation'] as const).map((t) => ({ value: t, label: t }))}
        isChecked={(v) => type === v}
        onToggle={(v) => form.setValue('type', v as PartnerValues['type'], { shouldValidate: form.formState.isSubmitted })}
        error={errors.type?.message}
      />
      <Field id="p-message" label="How would you like to work together?" error={errors.message?.message}>
        <Textarea rows={5} className="rounded-xl border-input bg-surface px-4 py-3 text-base" {...form.register('message')} />
      </Field>
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send partnership enquiry'}
      </Button>
    </form>
  )
}
