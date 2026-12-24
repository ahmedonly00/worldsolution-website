import { site } from '@/content/site'

type Props = { title: string; description: string; path: string; image?: string }

/** React 19 hoists these tags into <head>. */
export function Seo({ title, description, path, image = '/images/youth-mechanics-1600.webp' }: Props) {
  const fullTitle = path === '/' ? title : `${title} | WorldSolution`
  const url = site.url + path
  // WhatsApp shows no WebP/AVIF previews: our own photos have a JPG made by scripts/optimize-images.mjs,
  // Unsplash is asked for a 1200x630 JPG (auto=format would serve AVIF), admin uploads (WebP) use the default JPG.
  const jpg = image.startsWith('https://images.unsplash.com/')
    ? image.split('?')[0] + '?fm=jpg&fit=crop&crop=faces,center&w=1200&h=630&q=70'
    : image.replace(/-1600\.webp$/, '-share.jpg')
  const shareImage = /\.webp$/i.test(jpg) ? site.url + '/images/youth-mechanics-share.jpg' : jpg.startsWith('http') ? jpg : site.url + jpg
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="WorldSolution" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={shareImage} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  )
}
