import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { images } from '@/content/images'
import { Seo } from '@/components/site/Seo'
import { PageHero } from '@/components/site/sections'

export default function NotFound() {
  return (
    <>
      <Seo path="/404" title="Page not found" description="The page you’re looking for has moved or no longer exists." />
      <meta name="robots" content="noindex" />
      <PageHero
        img={images.landscape}
        height="full"
        eyebrow="404 · Page not found"
        title="This path doesn’t lead anywhere — yet."
        subtitle="The page you’re looking for may have moved. Let’s get you back on the road."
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
