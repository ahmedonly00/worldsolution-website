import { safeHref } from '@/content'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

const glyphs: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V9c0-.6.4-1 1-1z" fill="currentColor" />,
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </g>
  ),
  LinkedIn: (
    <g fill="currentColor">
      <rect x="3" y="9" width="4" height="12" />
      <circle cx="5" cy="5" r="2.2" />
      <path d="M10 9h3.8v1.8c.6-1.1 2-2.1 4-2.1 3.6 0 4.2 2.3 4.2 5.3V21h-4v-6c0-1.4 0-3.2-2-3.2s-2.1 1.5-2.1 3.1V21H10z" />
    </g>
  ),
  YouTube: (
    <g>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="M10 9v6l5-3z" fill="var(--social-bg, #012355)" />
    </g>
  ),
}

/** Profiles with a link set in the admin; the icons hide until at least one is filled in. */
export const socialProfiles = site.social.map((s) => ({ ...s, href: safeHref(s.href) })).filter((s) => s.href && s.label in glyphs)

export function SocialLinks({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  if (!socialProfiles.length) return null
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {socialProfiles.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WorldSolution on ${s.label}`}
            className={cn(
              'inline-flex size-11 items-center justify-center rounded-full border transition-colors',
              tone === 'dark'
                ? 'border-white/25 text-white [--social-bg:#012355] hover:bg-white hover:text-primary hover:[--social-bg:#fff]'
                : 'border-line bg-surface text-primary [--social-bg:#fff] hover:bg-primary hover:text-white hover:[--social-bg:#012355]',
            )}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              {glyphs[s.label]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
