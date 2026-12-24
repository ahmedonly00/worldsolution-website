import { content } from '@/content'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'

const c = content.privacy

export default function Privacy() {
  return (
    <>
      <Seo path="/privacy" title={c.seoTitle} description={c.seoDescription} />
      {/* The header is light-on-dark until scrolled, so every page opens on a dark photo hero. */}
      <PageHero img={content.contact.heroImage} height="short" title={c.heroTitle} subtitle={c.updated} />
      <section className="section" aria-label="Privacy policy">
        <div className="container-page max-w-3xl">
          <p className="text-lg">{c.intro}</p>
          {c.sections.map((s, i) => (
            <div key={i} className="mt-10">
              <h2 className="text-2xl md:text-3xl">{s.title}</h2>
              <p className="mt-3 whitespace-pre-line text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
