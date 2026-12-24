import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Img } from '@/content/images'
import type { Program } from '@/content/programs'
import { content, safeHref } from '@/content'
import { audiences, principles } from '@/content/site'
import { cn } from '@/lib/utils'
import { Counter } from './Counter'
import { Photo } from './Photo'
import { Reveal } from './Reveal'
import { SectionHeading } from './Section'

/* ---------- Page hero (one per page, holds the page's only <h1>) ---------- */

export function PageHero({
  img,
  title,
  eyebrow,
  subtitle,
  children,
  height = 'tall',
  breadcrumb,
  tag,
  overlap,
}: {
  img: Img
  title: ReactNode
  eyebrow?: ReactNode
  subtitle?: ReactNode
  children?: ReactNode
  height?: 'full' | 'tall' | 'short'
  breadcrumb?: { label: string; to?: string }[]
  tag?: { label: string; className: string }
  /** extra bottom space for a card that overlaps the hero's bottom edge */
  overlap?: boolean
}) {
  return (
    <section
      className={cn(
        'relative isolate flex items-end overflow-hidden bg-charcoal text-white',
        height === 'full' && 'min-h-[100svh]',
        height === 'tall' && 'min-h-[70svh]',
        height === 'short' && 'min-h-[52svh]',
      )}
    >
      <Photo img={img} priority sizes="100vw" className="absolute inset-0 -z-20" />
      {/* Layered gradient keeps white text above 4.5:1 on any photo region */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/50 to-black/35" aria-hidden />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" aria-hidden />
      <div className={cn('container-page pt-32', overlap ? 'pb-44 md:pb-48' : 'pb-16 md:pb-20')}>
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-white/85">
              {breadcrumb.map((b, i) => (
                <li key={b.label} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                  {b.to ? (
                    <Link to={b.to} className="rounded py-1 hover:text-white hover:underline">{b.label}</Link>
                  ) : (
                    <span aria-current="page">{b.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="max-w-4xl">
          {tag && <span className={cn('mb-5 inline-block rounded-full px-4 py-1.5 text-sm font-semibold', tag.className)}>{tag.label}</span>}
          {eyebrow && <p className="eyebrow mb-5 text-accent-soft">{eyebrow}</p>}
          <h1 className="text-white">{title}</h1>
          {subtitle && <p className="mt-6 max-w-2xl text-lg text-white/90 md:text-xl">{subtitle}</p>}
          {children && <div className="mt-9 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </section>
  )
}

/* ---------- Principles ---------- */

export function Principles({ className }: { className?: string }) {
  return (
    <section className={cn('section', className)} aria-labelledby="principles-title">
      <div className="container-page">
        <SectionHeading id="principles-title" title={content.shared.principlesTitle} />
        <ol className="mt-10 grid md:mt-12 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {principles.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.06} className="h-full border-t-2 border-primary/15 pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-medium text-primary/75" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <p.icon className="size-6 text-primary" aria-hidden />
                </div>
                <h3 className="mt-5 text-2xl lg:max-xl:text-xl">{p.title}</h3>
                <p className="mt-2 text-base text-muted-foreground">{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- Who we serve ---------- */

export function WhoWeServe({ className }: { className?: string }) {
  return (
    <section className={cn('section', className)} aria-labelledby="serve-title">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
        <SectionHeading
          id="serve-title"
          title={content.shared.whoWeServeTitle}
          intro={content.shared.whoWeServeIntro}
        />
        <Reveal>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {audiences.map((a) => (
              <li key={a.label} className="flex min-h-14 items-center gap-3 rounded-full border border-line bg-surface py-2 pr-6 pl-2 text-base font-medium shadow-[var(--shadow-soft)]">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#e8f5e3] text-[#17691a]">
                  <a.icon className="size-5" aria-hidden />
                </span>
                {a.label}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Program card ---------- */

export function ProgramCard({ program, large, fill, headingLevel = 3 }: { program: Program; large?: boolean; /** photo grows to fill a stretched grid cell */ fill?: boolean; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3'
  return (
    <article className="group card relative flex h-full flex-col overflow-hidden">
      <Photo
        img={program.image}
        zoom
        sizes={large ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
        className={cn('aspect-[16/10]', large && 'lg:aspect-[16/7]', fill && 'lg:aspect-auto lg:min-h-48 lg:flex-1')}
      />
      <div className="relative flex flex-1 flex-col p-6 pt-10 md:p-7 md:pt-11">
        <span className={cn('absolute -top-7 left-6 inline-flex size-14 items-center justify-center rounded-full ring-4 ring-surface md:left-7', program.theme.tag)}>
          <program.symbol className="size-6" aria-hidden />
        </span>
        <H className={cn(large ? 'text-[clamp(1.6rem,1.3rem+1vw,2.1rem)]' : 'text-2xl')}>{program.shortName}</H>
        <p className="mt-2 text-muted-foreground">{program.cardLine}</p>
        <Link
          to={`/work/${program.slug}`}
          className="mt-auto inline-flex items-center gap-1.5 self-start pt-5 font-semibold text-primary after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          <span className="sr-only">about {program.name}</span>
        </Link>
      </div>
    </article>
  )
}

/* ---------- Impact counters ---------- */

export function ImpactBand({
  items,
  className = 'bg-primary',
  title = 'Our impact',
  id = 'impact-title',
  intro,
  icons,
}: {
  items: { label: string; value: number | null; suffix: string }[]
  /** optional icon per item, same order */
  icons?: LucideIcon[]
  /** background class; must be dark enough for white text */
  className?: string
  title?: string
  id?: string
  intro?: string
}) {
  // Figures not confirmed yet (empty in the admin) are left out; with none, the band is hidden.
  const shown = items.map((it, i) => ({ ...it, icon: icons?.[i] })).filter((it) => it.value !== null)
  if (!shown.length) return null
  return (
    <section className={cn('py-20 text-white md:py-24', className)} aria-labelledby={id}>
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <h2 id={id} className="text-white">{title}</h2>
          {intro && <p className="mt-5 text-lg text-white/85">{intro}</p>}
        </Reveal>
        <div className={cn('mt-10 grid md:mt-12 gap-10 sm:grid-cols-2', shown.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
          {shown.map((it, i) => (
            <Counter key={i} value={it.value} label={it.label} suffix={it.suffix} icon={it.icon} />
          ))}
        </div>
        {content.shared.impactNote && <p className="mt-12 text-sm text-white">{content.shared.impactNote}</p>}
      </div>
    </section>
  )
}

/* ---------- CTA band ---------- */

export function CtaBand({
  title,
  text,
  className = 'bg-[#e8f5e3]',
  light = false,
  children,
}: {
  title: ReactNode
  text?: ReactNode
  className?: string
  /** true when the band is dark and needs white text */
  light?: boolean
  children: ReactNode
}) {
  return (
    <section className={cn('py-20 md:py-24', className, light ? 'text-white' : 'text-ink')}>
      <Reveal className="container-page flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className={light ? 'text-white' : 'text-ink'}>{title}</h2>
          {text && <p className={cn('mt-5 text-lg', light ? 'text-white' : 'text-ink/85')}>{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </Reveal>
    </section>
  )
}

/* ---------- Story spotlight ---------- */

/** Hidden while the story is marked as a sample or has no quote: only real stories shared with consent are shown. */
export function StorySpotlight({ img, quote, attribution, isSample }: { img: Img; quote: string; attribution: string; isSample: boolean }) {
  if (isSample || !quote.trim()) return null
  return (
    <section className="section" aria-labelledby="story-title">
      <div className="container-page">
        <h2 id="story-title" className="sr-only">Story spotlight</h2>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-0">
          <Reveal animate>
            <Photo img={img} className="aspect-[4/3] rounded-[1.5rem] lg:aspect-[4/5]" />
          </Reveal>
          <Reveal animate delay={0.1} className="lg:-ml-32 lg:self-end lg:mb-16">
            <figure className="card relative p-8 md:p-12">
              <Quote className="size-10 text-brand-green" aria-hidden />
              <blockquote className="mt-4 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-snug font-semibold tracking-tight text-ink">
                “{quote}”
              </blockquote>
              {attribution && <figcaption className="mt-6 font-semibold text-primary">{attribution}</figcaption>}
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- Partners ---------- */

export function Partners() {
  // Only partners with a name or logo are shown; with none, the section is hidden.
  const partners = content.shared.partners.filter((p) => p.name.trim() || p.logo?.src)
  if (!partners.length) return null
  return (
    <section className="section pt-0" aria-labelledby="partners-title">
      <div className="container-page">
        <SectionHeading id="partners-title" title={content.shared.partnersTitle} />
        <ul className="mt-10 grid md:mt-12 grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
          {partners.map((p, i) => {
            const logo = p.logo?.src ? <img src={p.logo.src} alt={p.name || p.logo.alt} loading="lazy" className="max-h-full max-w-full object-contain" /> : <span>{p.name}</span>
            const href = safeHref(p.url)
            return (
              <li key={i} className="flex aspect-[3/2] items-center justify-center rounded-2xl border border-line bg-surface p-4 text-center text-xs text-muted-foreground sm:text-sm">
                {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="flex size-full items-center justify-center">{logo}</a> : logo}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function CtaButtons({ donateVariant = 'accent', secondary }: { donateVariant?: 'accent' | 'default'; secondary: { to: string; label: string; variant?: 'outline' | 'light' } }) {
  return (
    <>
      <Button asChild size="lg" variant={donateVariant}>
        <Link to="/get-involved#donate" className="pr-2">
          Donate
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-ink/90 text-accent-soft" aria-hidden>
            <ArrowRight className="size-4" />
          </span>
        </Link>
      </Button>
      <Button asChild size="lg" variant={secondary.variant ?? 'outline'}>
        <Link to={secondary.to}>{secondary.label}</Link>
      </Button>
    </>
  )
}
