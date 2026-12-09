import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, GraduationCap, HandCoins, HandHeart, HeartPulse, Handshake, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { images } from '@/content/images'
import { getProgram } from '@/content/programs'
import { approaches, site } from '@/content/site'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, CtaButtons, ImpactBand, PageHero, Partners, Principles, ProgramCard, StorySpotlight, WhoWeServe } from '@/components/site/sections'
import { cn } from '@/lib/utils'

const featured = ['youth-empowerment', 'agriculture-fisheries', 'health-community-care', 'education-literacy'].map((s) => getProgram(s)!)

const gifts = [
  { text: 'Seeds and tools for a family farm', icon: Sprout },
  { text: 'A month of vocational training for a young person', icon: GraduationCap },
  { text: 'A community health education session', icon: HeartPulse },
]

const involve = [
  { title: 'Donate', text: 'Fund relief today and opportunity tomorrow.', icon: HandCoins, to: '/get-involved#donate', cta: 'Give now' },
  { title: 'Volunteer', text: 'Share your time and skills with communities.', icon: HandHeart, to: '/get-involved#volunteer', cta: 'Volunteer' },
  { title: 'Partner with us', text: 'Join forces as a foundation, business or institution.', icon: Handshake, to: '/get-involved#partner', cta: 'Partner' },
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

      {/* 1. Hero */}
      <div className="relative">
        <PageHero
          img={images.youth}
          height="full"
          eyebrow={site.taglineShort}
          title="Relief for today. Skills and livelihoods for tomorrow."
          subtitle="WorldSolution supports vulnerable families, youth, women, refugees and displaced communities through emergency assistance and long-term programs in skills training, farming and fisheries, health, and education."
        >
          <CtaButtons secondary={{ to: '#programs', label: 'Explore our work', variant: 'light' }} />
        </PageHero>
        <a
          href="#approaches"
          aria-label="Scroll to content"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 rounded-full p-2 text-white/80 hover:text-white md:block"
        >
          <ChevronDown className="size-7 animate-[nudge_2.4s_ease-in-out_infinite]" aria-hidden />
        </a>
      </div>

      {/* 2. Two approaches */}
      <section id="approaches" className="section" aria-labelledby="approaches-title">
        <div className="container-page">
          <SectionHeading
            id="approaches-title"
            align="center"
            eyebrow="Our approach"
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

      {/* 3. Programs bento */}
      <section id="programs" className="section bg-[#f4efe5]" aria-labelledby="programs-title">
        <div className="container-page">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="programs-title" eyebrow="Our programs" title="Long-term programs that build independence." />
            <Link to="/work/humanitarian-relief" className="inline-flex shrink-0 items-center gap-1.5 py-2 font-semibold text-primary hover:underline">
              Humanitarian Relief <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.06} className={cn(i === 0 && 'lg:col-span-2 lg:row-span-2', i === 1 && 'lg:col-span-2')}>
                <ProgramCard program={p} large={i === 0} fill />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Impact */}
      <ImpactBand labels={['Youth trained', 'Families supported', 'People reached with health education', 'Learners enrolled']} />

      {/* 5. Who we serve */}
      <WhoWeServe />

      {/* 6. Principles */}
      <Principles className="bg-[#f4efe5]" />

      {/* 7. Story */}
      <StorySpotlight
        img={images.waterCarry}
        quote="[A short quote from a program participant, in their own words, about the change in their life.]"
        attribution="[Name], [Role / community]"
      />

      {/* 8. Gift tiers */}
      <section className="section bg-surface" aria-labelledby="gift-title">
        <div className="container-page">
          <SectionHeading id="gift-title" align="center" eyebrow="Give" title="What your gift can do." />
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

      {/* 9. Get involved */}
      <section className="section" aria-labelledby="involve-title">
        <div className="container-page">
          <SectionHeading id="involve-title" eyebrow="Get involved" title="There’s a place for you in this work." />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {involve.map((c, i) => (
              <li key={c.title}>
                <Reveal delay={i * 0.08} className="card flex h-full flex-col p-8">
                  <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#fbf0dc] text-[#8a5a10]">
                    <c.icon className="size-7" aria-hidden />
                  </span>
                  <h3 className="mt-6">{c.title}</h3>
                  <p className="mt-2 flex-1 text-muted-foreground">{c.text}</p>
                  <Button asChild variant="outline" className="mt-6 self-start">
                    <Link to={c.to}>{c.cta}</Link>
                  </Button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10. Partners */}
      <Partners />

      {/* 11. Final CTA */}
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
