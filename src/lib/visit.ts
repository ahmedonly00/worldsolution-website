/** Pure helpers for src/lib/analytics.ts, kept free of app imports so scripts/check-analytics.ts can test them. */

/** The referring site's host, or null for direct visits and links from this site. */
export function referrerHost(referrer: string, ownHost: string): string | null {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '')
    return host && host !== ownHost.replace(/^www\./, '') ? host.slice(0, 100) : null
  } catch {
    return null
  }
}

export const deviceType = (width: number, coarsePointer: boolean): 'mobile' | 'tablet' | 'desktop' =>
  width < 768 ? 'mobile' : coarsePointer && width < 1280 ? 'tablet' : 'desktop'
