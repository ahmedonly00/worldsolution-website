import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { content } from '@/content'
import { getProgram, programs } from '@/content/programs'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, ImpactBand, PageHero, ProgramCard } from '@/components/site/sections'
import { clip, cn } from '@/lib/utils'
import NotFound from './NotFound'

export default function ProgramPage() {
  const { slug } = useParams()
  const p = getProgram(slug)
  if (!p) return <NotFound />
  const others = programs.filter((o) => o.slug !== p.slug)
  const gallery = p.gallery.filter((g) => g.src).slice(0, 3)
  const amberBand = p.theme.band === 'bg-accent'
  const t = content.programPage
  const fill = (s: string) => s.replaceAll('{program}', p.shortName)

  return (
    <>
      <Seo path={`/work/${p.slug}`} title={p.name} description={clip(`${p.subtitle} ${p.mission}`)} image={p.image.src} />

      {/* 1. Hero */}
      <PageHero
        img={p.image}
        height="tall"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Our Work' }, { label: p.shortName }]}
        tag={{ label: p.shortName, className: p.theme.tag }}
        title={p.name}
        subtitle={p.subtitle}
      />

      {/* 2. Vision & mission */}
      <section className="section" aria-labelledby="vision-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <Reveal>
            <h2 id="vision-title" className="eyebrow font-sans text-primary">{p.vision ? t.visionLabel : t.focusLabel}</h2>
            <blockquote className="mt-5 border-l-4 border-accent pl-6 font-display text-[clamp(1.6rem,1.25rem+1.5vw,2.5rem)] leading-tight font-semibold tracking-tight text-ink">
              {p.vision ?? p.subtitle}
            </blockquote>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="eyebrow font-sans text-primary">{t.missionLabel}</h3>
            <p className="mt-5 text-lg">{p.mission}</p>
          </Reveal>
        </div>
      </section>

      {/* 3. What we do */}
      <section className="section bg-secondary" aria-labelledby="whatwedo-title">
        <div className="container-page">
          <SectionHeading id="whatwedo-title" title={p.whatWeDoTitle} />
          {/* A plain list rather than icon cards: the site already leans on card grids elsewhere */}
          <ul className="mt-10 grid gap-x-10 gap-y-8 md:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {p.activities.map((a) => (
              <li key={a.title} className="flex gap-4 border-t border-ink/15 pt-5">
                <a.icon className="mt-1 size-6 shrink-0 text-ink/70" aria-hidden />
                <div>
                  <h3 className="text-xl">{a.title}</h3>
                  <p className="mt-1.5 text-base text-muted-foreground">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Why it matters */}
      <section className="section" aria-labelledby="why-title">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <h2 id="why-title">{p.whyTitle}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{p.whyItMatters}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className={cn('rounded-[1.5rem] p-8 md:p-12', p.theme.tint)}>
              <p className="eyebrow text-ink/70">{t.beliefLabel}</p>
              <p className="mt-4 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.2rem)] leading-snug font-semibold tracking-tight text-ink">{p.belief}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Impact */}
      <ImpactBand items={p.impact} title={fill(t.impactTitle)} className={amberBand ? 'bg-primary' : p.theme.band} />

      {/* 6. Gallery */}
      {gallery.length > 0 && (
      <section className="section" aria-labelledby="gallery-title">
        <div className="container-page">
          <SectionHeading id="gallery-title" title={t.galleryTitle} />
          <div className={cn('mt-10 grid md:mt-12 gap-5 md:grid-cols-2', gallery.length === 3 && 'md:grid-rows-2')}>
            {gallery.map((img, i) => (
              // 3 photos: the first is tall beside the other two. 2: side by side. 1: centred, uncropped.
              <Reveal key={i} delay={i * 0.08} className={cn(i === 0 && gallery.length === 3 && 'md:row-span-2', gallery.length === 1 && 'mx-auto w-full max-w-xl md:col-span-2')}>
                <Photo
                  img={img}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className={cn('rounded-[1.375rem]', gallery.length === 1 ? '' : i === 0 && gallery.length === 3 ? 'aspect-[4/5] md:aspect-auto md:h-full' : 'aspect-[16/10]')}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 7. Other programs */}
      <section className="section bg-secondary" aria-labelledby="others-title">
        <div className="container-page">
          <Carousel opts={{ align: 'start' }} aria-label="Program cards">
            <div className="flex items-end justify-between gap-6">
              <SectionHeading id="others-title" title={t.othersTitle} />
              <div className="hidden gap-2 md:flex">
                <CarouselPrevious className="static size-12 translate-y-0 rounded-full" />
                <CarouselNext className="static size-12 translate-y-0 rounded-full" />
              </div>
            </div>
            <CarouselContent className="mt-10">
              {others.map((o) => (
                <CarouselItem key={o.slug} className="basis-[85%] sm:basis-1/2 lg:basis-1/3">
                  <ProgramCard program={o} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-6 flex justify-center gap-2 md:hidden">
              <CarouselPrevious className="static size-12 translate-y-0 rounded-full" />
              <CarouselNext className="static size-12 translate-y-0 rounded-full" />
            </div>
          </Carousel>
        </div>
      </section>

      {/* 8. CTA */}
      <CtaBand
        className={p.theme.band}
        light={!amberBand}
        title={fill(t.ctaTitle)}
        text={t.ctaText}
      >
        <Button asChild size="lg" variant={amberBand ? 'default' : 'accent'}>
          <Link to="/get-involved#donate">Donate</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant={amberBand ? 'outline' : 'light'}
          className={amberBand ? 'border-ink/30 bg-transparent text-ink hover:border-ink hover:bg-ink/5' : undefined}
        >
          <Link to="/get-involved#partner">Partner with us</Link>
        </Button>
      </CtaBand>
    </>
  )
}
