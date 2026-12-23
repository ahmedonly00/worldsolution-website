import type { Img } from '@/content/images'
import { cn } from '@/lib/utils'

type Props = {
  img: Img
  className?: string
  imgClassName?: string
  sizes?: string
  priority?: boolean
  /** Zoom to 1.04 when an ancestor with the `group` class is hovered. */
  zoom?: boolean
  decorative?: boolean
}

export function Photo({ img, className, imgClassName, sizes = '(min-width: 1024px) 50vw, 100vw', priority, zoom, decorative }: Props) {
  if (!img.src) return <div className={cn('overflow-hidden bg-secondary', className)} aria-hidden /> // photo slot not filled in yet
  return (
    <div className={cn('overflow-hidden bg-secondary', className)}>
      <img
        src={img.src}
        srcSet={img.srcSet}
        sizes={sizes}
        width={img.width}
        height={img.height}
        alt={decorative ? '' : img.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={img.position ? { objectPosition: img.position } : undefined}
        className={cn(
          'h-full w-full object-cover',
          zoom && 'transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-within:scale-[1.04]',
          imgClassName,
        )}
      />
    </div>
  )
}
