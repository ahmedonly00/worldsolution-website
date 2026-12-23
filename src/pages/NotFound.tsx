import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { content } from '@/content'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'

export default function NotFound() {
  return (
    <>
      <Seo path="/404" title="Page not found" description="The page you’re looking for has moved or no longer exists." />
      <meta name="robots" content="noindex" />
      <PageHero
        img={content.notFound.heroImage}
        height="full"
        eyebrow={content.notFound.heroEyebrow}
        title={content.notFound.heroTitle}
        subtitle={content.notFound.heroSubtitle}
      >
        <Button asChild size="lg" variant="accent">
          <Link to="/">Back to home</Link>
        </Button>
        <Button asChild size="lg" variant="light">
          <Link to="/contact">Contact us</Link>
        </Button>
      </PageHero>
    </>
  )
}
