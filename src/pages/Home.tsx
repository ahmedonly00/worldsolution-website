import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, HandHeart, HeartPulse, Handshake, LifeBuoy, MapPin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { confirmedGifts as gifts, content, money } from '@/content'
import { icon } from '@/content/icons'
import { programs } from '@/content/programs'
import { approaches, principles, site } from '@/content/site'
import { Field, SelectWrap } from '@/components/site/Field'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, CtaButtons, ImpactBand, PageHero, Partners, ProgramCard, StorySpotlight, WhoWeServe } from '@/components/site/sections'
import { cn } from '@/lib/utils'

const c = content.home

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NGO',
  name: 'WorldSolution',
  url: site.url,
  logo: `${site.url}/brand/worldsolution-logo.png`,
  slogan: site.taglineLong,
  description: site.mission,
}

export default function Home() {
  return (
    <>
      <Seo
        path="/"
        title={c.seoTitle}
        description={c.seoDescription}
        image={c.heroImage.src}
      />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      {/* 1. Hero + overlapping action bar */}
      <PageHero
        img={c.heroImage}
        height="full"
        overlap
        eyebrow={c.heroEyebrow}
        title={<>{c.heroTitle} {c.heroTitleHighlight && <span className="text-accent-soft">{c.heroTitleHighlight}</span>}</>}
        subtitle={c.heroSubtitle}
      >
        <CtaButtons secondary={{ to: '#programs', label: 'Explore our work', variant: 'light' }} />
      </PageHero>
      <ActionBar />

      {/* 2. Programs */}
      <section id="programs" className="section" aria-labelledby="programs-title">
        <div className="container-page">
          <SectionHeading
            id="programs-title"
            title={c.programsTitle}
            intro={c.programsIntro}
          />
          {/* 2 columns, then 3 + 2 (five narrow columns squeezed the titles onto three lines); a lone last card spans the row on tablets */}
          <ul className="mt-10 grid md:mt-12 gap-x-5 gap-y-8 sm:grid-cols-2 sm:max-lg:[&>li:last-child]:col-span-2 lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3">
            {programs.map((p, i) => (
              <li key={p.slug}>
                <Reveal animate delay={i * 0.06} className="h-full">
                  <ProgramCard program={p} large={i >= 3} />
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
            title={c.approachesTitle}
            intro={c.approachesIntro}
          />
          <div className="mt-10 grid md:mt-12 lg:grid-cols-[1fr_8.5rem_1fr]">
            <Reveal>
              <ApproachCard index={0} />
            </Reveal>
            {/* Connector: amber line through an arrow badge; vertical when stacked, horizontal side by side */}
            <div className="relative flex items-center justify-center py-8 lg:py-0">
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-charcoal/30 via-accent to-primary/40 lg:inset-x-0 lg:inset-y-auto lg:top-1/2 lg:h-px lg:w-auto lg:translate-x-0 lg:bg-gradient-to-r" aria-hidden />
              <p className="relative flex flex-col items-center gap-2 bg-secondary px-3 py-2 text-center text-xs font-semibold tracking-wide text-primary uppercase">
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-ink shadow-[var(--shadow-soft)]">
                  <ArrowRight className="size-5 rotate-90 lg:rotate-0" aria-hidden />
                </span>
                <span className="max-w-[7rem]">{c.approachesConnector}</span>
              </p>
            </div>
            <Reveal delay={0.1}>
              <ApproachCard index={1} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Impact */}
      <ImpactBand items={c.impact} title={c.impactTitle} icons={[MapPin, Users, HeartPulse]} />

      {/* 5. Mission + principles split */}
      <MissionSplit />

      {/* 6. Who we serve */}
      <WhoWeServe />

      {/* 7. Story */}
      <StorySpotlight img={c.storyImage} quote={c.storyQuote} attribution={c.storyAttribution} isSample={c.storyIsSample} />

      {/* 8. Gift tiers: only gifts with a confirmed cost are shown; with none, the section is hidden */}
      {gifts.length > 0 && (
      <section className="section bg-surface" aria-labelledby="gift-title">
        <div className="container-page">
          <SectionHeading id="gift-title" title={c.giftsTitle} />
          <ul className="mt-10 grid md:mt-12 gap-5 md:grid-cols-3">
            {gifts.map((g, i) => {
              const GiftIcon = icon(g.icon)
              return (
              <li key={i}>
                <div className="card flex h-full flex-col p-8">
                  <GiftIcon className="size-8 text-primary" aria-hidden />
                  <p className="mt-6 font-display text-5xl font-semibold text-ink">{money(g.amount)}</p>
                  <p className="mt-3 flex-1 text-lg">{g.text}</p>
                  <Button asChild className="mt-8 self-start">
                    <Link to="/get-involved#donate">Give now</Link>
                  </Button>
                </div>
              </li>
              )
            })}
          </ul>
        </div>
      </section>
      )}

      {/* 9. Partners */}
      <Partners />

      {/* 10. Final CTA */}
      <CtaBand title={c.ctaTitle}>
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
  if (!a) return null
  const relief = index === 0
  return (
    <div className={cn('card h-full border-t-4 p-8 md:p-10', relief ? 'border-t-charcoal' : 'border-t-primary')}>
      <span className={cn('inline-flex size-14 items-center justify-center rounded-2xl', relief ? 'bg-[#eceeee] text-charcoal' : 'bg-[#e6edf7] text-primary')}>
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

const funds = [{ value: 'most-needed', label: 'Where most needed' }, ...programs.map((p) => ({ value: p.slug, label: p.shortName }))]
const frequencies = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'one-time', label: 'One-time' },
]
const otherWays = [
  { to: '/get-involved#volunteer', label: 'Volunteer', icon: HandHeart },
  { to: '/get-involved#partner', label: 'Partner with us', icon: Handshake },
  { to: '/get-support', label: 'Ask for help', icon: LifeBuoy },
]

/** Quick gift form that overlaps the bottom of the hero, with plain links to the other ways to help. */
function ActionBar() {
  const navigate = useNavigate()
  const [fund, setFund] = useState('most-needed')
  const [frequency, setFrequency] = useState('monthly')

  return (
    <div className="container-page relative z-10 -mt-32">
      <div className="rounded-[1.5rem] border border-line bg-surface p-5 shadow-[var(--shadow-lift)] md:p-8">
        <h2 id="give-title" className="font-sans text-lg font-semibold">Give to our work</h2>
        <form
          aria-labelledby="give-title"
          className="mt-4 grid gap-5 md:grid-cols-[1fr_1fr_auto] md:items-end"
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
            Continue <ArrowRight aria-hidden />
          </Button>
        </form>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-4" aria-label="Other ways to help">
          {otherWays.map((w) => (
            <li key={w.to}>
              <Link to={w.to} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
                <w.icon className="size-4" aria-hidden /> {w.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Photo beside the mission statement and the five principles. */
function MissionSplit() {
  return (
    <section className="grid bg-[#e6edf7] lg:grid-cols-2" aria-labelledby="mission-title">
      <Photo img={c.missionImage} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-full" />
      <div className="px-5 py-20 sm:px-8 md:py-24 lg:px-14 xl:px-20">
        <Reveal className="max-w-xl">
          <h2 id="mission-title">{c.missionTitle}</h2>
          <p className="mt-5 text-lg text-muted-foreground">{site.mission}</p>
        </Reveal>
        {/* Plain text list: the site already has many icon-tile grids */}
        <ul className="mt-10 grid max-w-2xl gap-x-8 gap-y-6 sm:grid-cols-2">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-primary/20 pt-4">
              <h3 className="text-xl">{p.title}</h3>
              <p className="mt-1 text-base text-muted-foreground">{p.text}</p>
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
