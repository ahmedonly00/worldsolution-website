import { Link } from 'react-router-dom'
import { Compass, Download, Eye, FileText, LifeBuoy, ShieldCheck, Sprout, Target, TrendingUp, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { images } from '@/content/images'
import { site } from '@/content/site'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, PageHero, Principles, WhoWeServe } from '@/components/site/sections'

const steps = [
  { title: 'Respond', text: 'Timely, dignified relief — food, water, shelter and health support — when crisis strikes.', icon: LifeBuoy },
  { title: 'Recover', text: 'Restoring stability: rebuilding households, health and access to essential services.', icon: Sprout },
  { title: 'Thrive', text: 'Skills, livelihoods and education that let communities shape their own futures.', icon: TrendingUp },
]

const docs = [
  { title: 'Annual Report [year]', icon: FileText },
  { title: 'Audited Financials [year]', icon: FileText },
  { title: 'Safeguarding Policy', icon: ShieldCheck },
]

export default function About() {
  return (
    <>
      <Seo
        path="/about"
        title="About us"
        description="WorldSolution is a humanitarian and sustainable development organization improving lives, strengthening communities and creating lasting solutions."
        image={images.community.src}
      />
      <PageHero
        img={images.community}
        height="short"
        eyebrow="About WorldSolution"
        title="Who we are"
        subtitle="WorldSolution is a humanitarian and sustainable development organization committed to improving lives, strengthening communities and creating lasting solutions to social and economic challenges."
      />

      {/* Mission & vision */}
      <section className="section" aria-labelledby="mv-title">
        <h2 id="mv-title" className="sr-only">Mission and vision</h2>
        <div className="container-page grid gap-5 md:grid-cols-2">
          {[
            { label: 'Our mission', text: site.mission, icon: Target, tint: 'bg-[#e4eee7] text-primary' },
            { label: 'Our vision', text: site.vision, icon: Eye, tint: 'bg-[#fbf0dc] text-[#8a5a10]' },
          ].map((b, i) => (
            <Reveal key={b.label} delay={i * 0.1} className="card h-full p-8 md:p-12">
              <span className={`inline-flex size-14 items-center justify-center rounded-2xl ${b.tint}`}>
                <b.icon className="size-7" aria-hidden />
              </span>
              <h3 className="eyebrow mt-6 font-sans text-primary">{b.label}</h3>
              <p className="mt-4 font-serif text-[clamp(1.4rem,1.15rem+1vw,2rem)] leading-snug font-medium">{b.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Approach timeline */}
      <section className="section bg-[#f4efe5]" aria-labelledby="approach-title">
        <div className="container-page">
          <SectionHeading
            id="approach-title"
            eyebrow="Our approach"
            title="From relief to resilience."
            intro="We believe humanitarian relief and sustainable development should complement one another. We respond to immediate needs while creating pathways toward long-term recovery, resilience and independence."
          />
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            <span aria-hidden className="absolute top-7 left-7 hidden h-0.5 w-[calc(100%-3.5rem)] bg-gradient-to-r from-charcoal/40 via-accent to-primary md:block" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <Reveal delay={i * 0.1}>
                  <span className="relative inline-flex size-14 items-center justify-center rounded-full border-4 border-[#f4efe5] bg-primary text-white">
                    <s.icon className="size-6" aria-hidden />
                  </span>
                  <p className="eyebrow mt-5 text-muted-foreground">Step {i + 1}</p>
                  <h3 className="mt-1 text-2xl">{s.title}</h3>
                  <p className="mt-2 max-w-sm text-muted-foreground">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Principles />
      <WhoWeServe className="bg-surface" />

      {/* Commitment */}
      <section className="section" aria-labelledby="commit-title">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Photo img={images.farm} className="aspect-[4/3] rounded-[1.5rem]" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-primary">Our commitment</p>
            <h2 id="commit-title" className="mt-4">Beyond temporary assistance.</h2>
            <p className="mt-6 text-lg text-muted-foreground">
              We are committed to moving beyond temporary assistance toward lasting transformation. Meaningful development happens when
              communities are not only supported during difficult times, but also empowered to shape their own futures.
            </p>
            <p className="mt-6 font-serif text-xl text-primary">{site.taglineLong}</p>
          </Reveal>
        </div>
      </section>

      {/* Team */}
      <section className="section bg-[#f4efe5]" aria-labelledby="team-title">
        <div className="container-page">
          <SectionHeading id="team-title" eyebrow="Our team" title="The people behind the work." />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* TODO: replace with real team members (photo, name, role) */}
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="card flex items-center gap-5 p-6">
                <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground" aria-hidden>
                  <UserRound className="size-9" />
                </span>
                <div>
                  <p className="font-serif text-xl font-semibold">[Name]</p>
                  <p className="text-muted-foreground">[Role]</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Accountability */}
      <section id="accountability" className="section" aria-labelledby="acc-title">
        <div className="container-page">
          <SectionHeading
            id="acc-title"
            eyebrow="Accountability & transparency"
            title="Open about how we work."
            intro="We promote transparency, responsibility and measurable impact. Our reports and policies are available to everyone."
          />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {docs.map((d) => (
              <li key={d.title} className="card flex h-full flex-col p-7">
                <d.icon className="size-8 text-primary" aria-hidden />
                <h3 className="mt-5 text-xl">{d.title}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">PDF · [size]</p>
                {/* TODO: link to the real PDF; button disabled until the document is published */}
                <Button variant="outline" className="mt-6 self-start" disabled aria-label={`Download ${d.title} (coming soon)`}>
                  <Download aria-hidden /> Coming soon
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Walk with us from crisis to independence." text="Give, volunteer or partner — every contribution builds lasting change.">
        <Button asChild size="lg">
          <Link to="/get-involved">Get involved</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="border-ink/30 bg-transparent text-ink hover:border-ink hover:bg-ink/5">
          <Link to="/contact"><Compass aria-hidden /> Contact us</Link>
        </Button>
      </CtaBand>
    </>
  )
}
