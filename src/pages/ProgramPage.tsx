import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { getProgram, programs } from '@/content/programs'
import { Photo } from '@/components/site/Photo'
import { Reveal } from '@/components/site/Reveal'
import { SectionHeading } from '@/components/site/Section'
import { Seo } from '@/components/site/Seo'
import { CtaBand, ImpactBand, PageHero, ProgramCard } from '@/components/site/sections'
import { cn } from '@/lib/utils'
import NotFound from './NotFound'

export default function ProgramPage() {
  const { slug } = useParams()
  const p = getProgram(slug)
  if (!p) return <NotFound />
  const others = programs.filter((o) => o.slug !== p.slug)
  const amberBand = p.theme.band === 'bg-accent'

  return (
    <>
      <Seo path={`/work/${p.slug}`} title={p.name} description={`${p.subtitle} ${p.mission}`.slice(0, 158)} image={p.image.src} />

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
            <h2 id="vision-title" className="eyebrow font-sans text-primary">{p.vision ? 'Our vision' : 'Our focus'}</h2>
            <blockquote className="mt-5 border-l-4 border-accent pl-6 font-serif text-[clamp(1.75rem,1.3rem+1.8vw,2.85rem)] leading-tight font-medium text-ink">
              {p.vision ?? p.subtitle}
            </blockquote>
          </Reveal>
          <Reveal delay={0.1} className="lg:pt-10">
            <h3 className="eyebrow font-sans text-primary">Our mission</h3>
            <p className="mt-5 text-lg">{p.mission}</p>
          </Reveal>
        </div>
      </section>

      {/* 3. What we do */}
      <section className="section bg-[#f4efe5]" aria-labelledby="whatwedo-title">
        <div className="container-page">
          <SectionHeading id="whatwedo-title" eyebrow="What we do" title={p.whatWeDoTitle} />
          <ul className={cn('mt-12 grid gap-5 sm:grid-cols-2 sm:max-lg:[&>li:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-6 lg:[&>li]:col-span-2', p.activities.length === 5 && 'lg:[&>li:nth-child(n+4)]:col-span-3')}>
            {p.activities.map((a, i) => (
              <li key={a.title}>
                <Reveal delay={i * 0.05} className="card h-full p-7">
                  <span className={cn('inline-flex size-12 items-center justify-center rounded-2xl', p.theme.icon)}>
                    <a.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl">{a.title}</h3>
                  <p className="mt-2 text-base text-muted-foreground">{a.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Why it matters */}
      <section className="section" aria-labelledby="why-title">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow text-primary">Why it matters</p>
            <h2 id="why-title" className="mt-4">{p.whyTitle}</h2>
            <p className="mt-6 text-lg text-muted-foreground">{p.whyItMatters}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className={cn('rounded-[1.5rem] p-8 md:p-12', p.theme.tint)}>
              <p className="eyebrow text-ink/70">We believe</p>
              <p className="mt-4 font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.2rem)] leading-snug font-medium text-ink">{p.belief}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Impact */}
      <ImpactBand labels={p.impact} title={`${p.shortName} in numbers`} className={amberBand ? 'bg-primary' : p.theme.band} />

      {/* 6. Gallery */}
      <section className="section" aria-labelledby="gallery-title">
        <div className="container-page">
          <SectionHeading id="gallery-title" eyebrow="Gallery" title="Moments from the field." />
          <div className="mt-12 grid gap-5 md:grid-cols-2 md:grid-rows-2">
            {p.gallery.map((img, i) => (
              <Reveal key={i} delay={i * 0.08} className={cn(i === 0 && 'md:row-span-2')}>
                <Photo
                  img={img}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className={cn('rounded-[1.375rem]', i === 0 ? 'aspect-[4/5] md:aspect-auto md:h-full' : 'aspect-[16/10]')}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Other programs */}
      <section className="section bg-[#f4efe5]" aria-labelledby="others-title">
        <div className="container-page">
          <Carousel opts={{ align: 'start' }} aria-label="Other programs">
            <div className="flex items-end justify-between gap-6">
              <SectionHeading id="others-title" eyebrow="Keep exploring" title="Explore other programs." />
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
        title={`Support ${p.shortName}`}
        text="Your gift or partnership helps communities move from immediate need to lasting independence."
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
