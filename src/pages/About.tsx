import { Link } from 'react-router-dom'
import { Compass, Download, Eye, Target, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { content, safeHref } from '@/content'
import { icon } from '@/content/icons'
import { site } from '@/content/site'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, PageHero, Principles, WhoWeServe } from '@/components/site/sections'

const c = content.about

export default function About() {
  return (
    <>
      <Seo
        path="/about"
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

      {/* Mission & vision */}
      <section className="section" aria-labelledby="mv-title">
        <h2 id="mv-title" className="sr-only">Mission and vision</h2>
        <div className="container-page grid gap-5 md:grid-cols-2">
          {[
            { label: c.missionLabel, text: site.mission, icon: Target, tint: 'bg-[#e4eee7] text-primary' },
            { label: c.visionLabel, text: site.vision, icon: Eye, tint: 'bg-[#fbf0dc] text-[#8a5a10]' },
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

      {/* Story */}
      {c.story.length > 0 && (
        <section className="section pt-0" aria-labelledby="story-title">
          <div className="container-page">
            {/* Left-aligned with every other section; the narrower column keeps lines readable. */}
            <Reveal className="max-w-3xl">
              <h2 id="story-title">{c.storyTitle}</h2>
              {c.story.map((p, i) => <p key={i} className="mt-5 text-lg text-muted-foreground">{p}</p>)}
            </Reveal>
          </div>
        </section>
      )}

      {/* Approach timeline */}
      <section className="section bg-secondary" aria-labelledby="approach-title">
        <div className="container-page">
          <SectionHeading
            id="approach-title"
            title={c.approachTitle}
            intro={c.approachIntro}
          />
          <ol className="relative mt-10 grid md:mt-12 gap-10 md:grid-cols-3 md:gap-6">
            <span aria-hidden className="absolute top-7 left-7 hidden h-0.5 w-[calc(100%-3.5rem)] bg-gradient-to-r from-charcoal/40 via-accent to-primary md:block" />
            {c.steps.map((s, i) => {
              const StepIcon = icon(s.icon)
              return (
              <li key={i} className="relative">
                <Reveal delay={i * 0.1}>
                  <span className="relative inline-flex size-14 items-center justify-center rounded-full border-4 border-secondary bg-primary text-white">
                    <StepIcon className="size-6" aria-hidden />
                  </span>
                  <p className="eyebrow mt-5 text-muted-foreground">Step {i + 1}</p>
                  <h3 className="mt-1 text-2xl">{s.title}</h3>
                  <p className="mt-2 max-w-sm text-muted-foreground">{s.text}</p>
                </Reveal>
              </li>
              )
            })}
          </ol>
        </div>
      </section>

      <Principles />
      <WhoWeServe className="bg-surface" />

      {/* Commitment */}
      <section className="section" aria-labelledby="commit-title">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Photo img={c.commitmentImage} className="aspect-[4/3] rounded-[1.5rem]" />
          </Reveal>
          <Reveal delay={0.1}>
            <h2 id="commit-title">{c.commitmentTitle}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{c.commitmentText}</p>
            <p className="mt-6 font-serif text-xl text-primary">{site.taglineLong}</p>
          </Reveal>
        </div>
      </section>

      {/* Team */}
      <section className="section bg-secondary" aria-labelledby="team-title">
        <div className="container-page">
          <SectionHeading id="team-title" title={c.teamTitle} />
          <ul className="mt-10 grid md:mt-12 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.team.map((m, i) => (
              <li key={i} className="card flex items-center gap-5 p-6">
                {m.photo?.src ? (
                  <img src={m.photo.src} alt="" width={80} height={80} loading="lazy" className="size-20 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground" aria-hidden>
                    <UserRound className="size-9" />
                  </span>
                )}
                <div>
                  <p className="font-serif text-xl font-semibold">{m.name}</p>
                  <p className="text-muted-foreground">{m.role}</p>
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
            title={c.accountabilityTitle}
            intro={c.accountabilityIntro}
          />
          <ul className="mt-10 grid md:mt-12 gap-5 md:grid-cols-3">
            {c.documents.map((d, i) => {
              const DocIcon = icon(d.icon)
              const href = safeHref(d.fileUrl)
              return (
                <li key={i} className="card flex h-full flex-col p-7">
                  <DocIcon className="size-8 text-primary" aria-hidden />
                  <h3 className="mt-5 text-xl">{d.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">PDF{d.size && ` · ${d.size}`}</p>
                  {href ? (
                    <Button asChild variant="outline" className="mt-6 self-start">
                      <a href={href} target="_blank" rel="noopener noreferrer"><Download aria-hidden /> Download<span className="sr-only"> {d.title}</span></a>
                    </Button>
                  ) : (
                    <Button variant="outline" className="mt-6 self-start" disabled>
                      <Download aria-hidden /> Coming soon<span className="sr-only">: {d.title}</span>
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <CtaBand title={c.ctaTitle} text={c.ctaText}>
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
