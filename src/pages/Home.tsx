import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Tabs } from 'radix-ui'
import { ArrowRight, BookOpen, Check, GraduationCap, HandCoins, HandHeart, HeartPulse, Handshake, LifeBuoy, Sprout, Users, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { images } from '@/content/images'
import { programs } from '@/content/programs'
import { approaches, principles, site } from '@/content/site'
import { Field, SelectWrap } from '@/components/site/Field'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, CtaButtons, ImpactBand, PageHero, Partners, ProgramCard, StorySpotlight, WhoWeServe } from '@/components/site/sections'
import { cn } from '@/lib/utils'

const gifts = [
  { text: 'Seeds and tools for a family farm', icon: Sprout },
  { text: 'A month of vocational training for a young person', icon: GraduationCap },
  { text: 'A community health education session', icon: HeartPulse },
]


const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NGO',
  name: 'WorldSolution',
  url: site.url,
  logo: `${site.url}/favicon.svg`,
  slogan: site.taglineLong,
  description: site.mission,
  // TODO: add real email, telephone, address and sameAs (social URLs) once confirmed
}

export default function Home() {
  return (
    <>
      <Seo
        path="/"
        title="WorldSolution — Humanitarian Relief & Sustainable Development"
        description="WorldSolution supports vulnerable families, youth, women, refugees and displaced communities through emergency relief and long-term programs in skills, farming and fisheries, health and education."
      />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      {/* 1. Hero + overlapping action bar */}
      <PageHero
        img={images.youth}
        height="full"
        overlap
        eyebrow={site.taglineShort}
        title={<>Relief for today. <span className="text-accent-soft">Skills and livelihoods for tomorrow.</span></>}
        subtitle="We help families, young people, women and displaced communities through emergencies, then stay to support training, farming and fishing, health and education."
      >
        <CtaButtons secondary={{ to: '#programs', label: 'Explore our work', variant: 'light' }} />
      </PageHero>
      <ActionBar />

      {/* 2. Programs */}
      <section id="programs" className="section" aria-labelledby="programs-title">
        <div className="container-page">
          <SectionHeading
            id="programs-title"
            title="Our programs"
            intro="We start with emergency help, then stay on with training, farming support, health care and schooling until families can manage on their own."
          />
          {/* 2 / 3+2 / 5 columns; a lone last card spans the row on tablets */}
          <ul className="mt-14 grid gap-x-5 gap-y-8 sm:grid-cols-2 sm:max-lg:[&>li:last-child]:col-span-2 lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3 xl:grid-cols-5 xl:[&>li]:col-span-1 xl:[&>li:nth-child(n+4)]:col-span-1">
            {programs.map((p, i) => (
              <li key={p.slug}>
                <Reveal delay={i * 0.06} className="h-full">
                  <ProgramCard program={p} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Two approaches */}
      <section id="approaches" className="section bg-secondary" aria-labelledby="approaches-title">
        <div className="container-page">
          <SectionHeading
            id="approaches-title"
            title="Two approaches. One commitment."
            intro="Humanitarian relief and sustainable development should complement one another. We respond to immediate needs while creating pathways to long-term recovery, resilience and independence."
          />
          <div className="mt-14 grid lg:grid-cols-[1fr_8.5rem_1fr]">
            <Reveal>
              <ApproachCard index={0} />
            </Reveal>
            {/* Connector: amber line through an arrow badge; vertical when stacked, horizontal side by side */}
            <div className="relative flex items-center justify-center py-8 lg:py-0">
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-charcoal/30 via-accent to-primary/40 lg:inset-x-0 lg:inset-y-auto lg:top-1/2 lg:h-px lg:w-auto lg:translate-x-0 lg:bg-gradient-to-r" aria-hidden />
              <p className="relative flex flex-col items-center gap-2 bg-background px-3 py-2 text-center text-xs font-semibold tracking-wide text-primary uppercase">
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-ink shadow-[var(--shadow-soft)]">
                  <ArrowRight className="size-5 rotate-90 lg:rotate-0" aria-hidden />
                </span>
                <span>From relief<br />to resilience</span>
              </p>
            </div>
            <Reveal delay={0.1}>
              <ApproachCard index={1} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Impact */}
      <ImpactBand
        labels={['Youth trained', 'Families supported', 'People reached with health education', 'Learners enrolled']}
        icons={[Wrench, Users, HeartPulse, BookOpen]}
      />


      {/* 5. Mission + principles split */}
      <MissionSplit />

      {/* 6. Who we serve */}
      <WhoWeServe />

      {/* 7. Story */}
      <StorySpotlight
        img={images.waterCarry}
        quote="[A short quote from a program participant, in their own words, about the change in their life.]"
        attribution="[Name], [Role / community]"
      />

      {/* 8. Gift tiers */}
      <section className="section bg-surface" aria-labelledby="gift-title">
        <div className="container-page">
          <SectionHeading id="gift-title" title="What your gift can do" />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {gifts.map((g, i) => (
              <li key={g.text}>
                <Reveal delay={i * 0.08} className={cn('card flex h-full flex-col p-8', i === 1 && 'md:-translate-y-3 md:border-accent md:shadow-[var(--shadow-lift)]')}>
                  <g.icon className="size-8 text-primary" aria-hidden />
                  <p className="mt-6 font-serif text-5xl font-semibold text-ink">[$__]</p>
                  <p className="mt-3 flex-1 text-lg">{g.text}</p>
                  <Button asChild variant={i === 1 ? 'accent' : 'default'} className="mt-8 self-start">
                    <Link to="/get-involved#donate">Give now</Link>
                  </Button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9. Partners */}
      <Partners />

      {/* 10. Final CTA */}
      <CtaBand title="Help a community move from crisis to independence.">
        <Button asChild size="lg">
          <Link to="/get-involved#donate">Donate</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="border-ink/30 bg-transparent text-ink hover:border-ink hover:bg-ink/5">
          <Link to="/contact">Contact us</Link>
        </Button>
      </CtaBand>

    </>
  )
}

function ApproachCard({ index }: { index: number }) {
  const a = approaches[index]
  const relief = index === 0
  return (
    <div className={cn('card h-full border-t-4 p-8 md:p-10', relief ? 'border-t-charcoal' : 'border-t-primary')}>
      <span className={cn('inline-flex size-14 items-center justify-center rounded-2xl', relief ? 'bg-[#eceeee] text-charcoal' : 'bg-[#e4eee7] text-primary')}>
        <a.icon className="size-7" aria-hidden />
      </span>
      <h3 className="mt-6 text-[clamp(1.6rem,1.3rem+1vw,2.1rem)]">{a.title}</h3>
      <p className="mt-1 text-lg text-muted-foreground">{a.lead}</p>
      <ul className="mt-6 space-y-3">
        {a.items.map((it) => (
          <li key={it} className="flex gap-3">
            <Check className={cn('mt-1 size-5 shrink-0', relief ? 'text-charcoal' : 'text-primary')} aria-hidden />
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}

const helpOptions = [
  { value: 'donate', label: 'Donate', icon: HandCoins },
  { value: 'volunteer', label: 'Volunteer', icon: HandHeart },
  { value: 'partner', label: 'Partner', icon: Handshake },
  { value: 'support', label: 'Get support', icon: LifeBuoy },
] as const

const funds = [{ value: 'most-needed', label: 'Where most needed' }, ...programs.map((p) => ({ value: p.slug, label: p.shortName }))]
const frequencies = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'one-time', label: 'One-time' },
]

/** Tabbed "how do you want to help" card that overlaps the bottom of the hero. */
function ActionBar() {
  const navigate = useNavigate()
  const [fund, setFund] = useState('most-needed')
  const [frequency, setFrequency] = useState('monthly')
  const panel = 'grid gap-5 pt-6 md:grid-cols-[1fr_auto] md:items-end'

  return (
    <div className="container-page relative z-10 -mt-32">
      <Tabs.Root defaultValue="donate" className="rounded-[1.5rem] border border-line bg-surface p-5 shadow-[var(--shadow-lift)] md:p-8">
        <h2 className="sr-only">How would you like to help?</h2>
        <Tabs.List aria-label="How would you like to help?" className="grid grid-cols-2 gap-2 border-b border-line pb-4 sm:flex sm:gap-1">
          {helpOptions.map((o) => (
            <Tabs.Trigger
              key={o.value}
              value={o.value}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-semibold text-muted-foreground transition-colors hover:text-ink data-[state=active]:bg-primary data-[state=active]:text-white sm:px-5"
            >
              <o.icon className="size-4" aria-hidden /> {o.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="donate">
          <form
            className={cn(panel, 'md:grid-cols-[1fr_1fr_auto]')}
            onSubmit={(e) => {
              e.preventDefault()
              navigate(`/get-involved?fund=${fund}&frequency=${frequency}#donate`)
            }}
          >
            <Field id="ab-fund" label="Support a program">
              <SelectWrap value={fund} onChange={setFund} options={funds} />
            </Field>
            <Field id="ab-frequency" label="How often">
              <SelectWrap value={frequency} onChange={setFrequency} options={frequencies} />
            </Field>
            <Button type="submit" size="lg" variant="accent" className="min-h-12">
              Continue to donate <ArrowRight aria-hidden />
            </Button>
          </form>
        </Tabs.Content>
        <ActionPanel value="volunteer" className={panel} text="Teach, mentor, drive, translate or help with communications. We match volunteers to what communities actually need." to="/get-involved#volunteer" cta="Apply to volunteer" />
        <ActionPanel value="partner" className={panel} text="Foundations, businesses and institutions: join forces through funding, expertise or joint implementation." to="/get-involved#partner" cta="Start a partnership" />
        <ActionPanel value="support" className={panel} text="Facing a crisis or looking for training, health or learning support? Asking for help is simple and confidential." to="/get-support" cta="Ask for help" />
      </Tabs.Root>
    </div>
  )
}

function ActionPanel({ value, text, to, cta, className }: { value: string; text: string; to: string; cta: string; className: string }) {
  return (
    <Tabs.Content value={value} className={className}>
      <p className="max-w-2xl text-lg">{text}</p>
      <Button asChild size="lg" className="min-h-12">
        <Link to={to}>
          {cta} <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Tabs.Content>
  )
}

/** Photo beside the mission statement and the five principles. */
function MissionSplit() {
  return (
    <section className="grid bg-[#e4eee7] lg:grid-cols-2" aria-labelledby="mission-title">
      <Photo img={images.community} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-full" />
      <div className="px-5 py-20 sm:px-8 md:py-24 lg:px-14 xl:px-20">
        <Reveal className="max-w-xl">
          <h2 id="mission-title">Our mission</h2>
          <p className="mt-5 text-lg text-muted-foreground">{site.mission}</p>
        </Reveal>
        <ul className="mt-10 grid max-w-2xl gap-x-8 gap-y-7 sm:grid-cols-2">
          {principles.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.05} className="flex gap-4">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface text-primary shadow-[var(--shadow-soft)]">
                  <p.icon className="size-6" aria-hidden />
                </span>
                <div>
                  <h3 className="text-xl">{p.title}</h3>
                  <p className="mt-1 text-base text-muted-foreground">{p.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-10">
          <Link to="/about">More about us <ArrowRight aria-hidden /></Link>
        </Button>
      </div>
    </section>
  )
}
