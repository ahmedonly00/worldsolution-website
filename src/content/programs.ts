import type { LucideIcon } from 'lucide-react'
import { content } from './index'
import { icon } from './icons'
import type { Img } from './images'

/** Static Tailwind classes per program colour — kept literal so Tailwind can detect them. */
export const themes = {
  charcoal: { tag: 'bg-charcoal text-white', band: 'bg-charcoal', bandText: 'text-white', tint: 'bg-[#eceeee]', icon: 'text-charcoal bg-[#eceeee]' },
  amber: { tag: 'bg-accent text-ink', band: 'bg-accent', bandText: 'text-ink', tint: 'bg-[#fbf0dc]', icon: 'text-[#8a5a10] bg-[#fbf0dc]' },
  green: { tag: 'bg-brand-green text-white', band: 'bg-brand-green', bandText: 'text-white', tint: 'bg-[#e8f5e3]', icon: 'text-[#17691a] bg-[#e8f5e3]' },
  navy: { tag: 'bg-primary text-white', band: 'bg-primary', bandText: 'text-white', tint: 'bg-[#e6edf7]', icon: 'text-primary bg-[#e6edf7]' },
  sky: { tag: 'bg-sky text-white', band: 'bg-sky', bandText: 'text-white', tint: 'bg-[#e3eefa]', icon: 'text-sky bg-[#e3eefa]' },
  terracotta: { tag: 'bg-terracotta-deep text-white', band: 'bg-terracotta-deep', bandText: 'text-white', tint: 'bg-[#f6e6e1]', icon: 'text-terracotta bg-[#f6e6e1]' },
}
export type ThemeName = keyof typeof themes

type Raw = (typeof content.programs)[number]
export type Activity = { title: string; text: string; icon: LucideIcon }
export type Program = Omit<Raw, 'symbol' | 'activities' | 'vision' | 'image' | 'gallery'> & {
  symbol: LucideIcon
  activities: Activity[]
  vision?: string
  image: Img
  gallery: Img[]
  theme: (typeof themes)[ThemeName]
}

export const programs: Program[] = content.programs
  .filter((p) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) // a program needs a valid web address to get a page
  .map((p) => ({
    ...p,
    symbol: icon(p.symbol),
    activities: p.activities.map((a) => ({ ...a, icon: icon(a.icon) })),
    vision: p.vision || undefined,
    theme: themes[p.color as ThemeName] ?? themes.green,
  }))

export const getProgram = (slug?: string) => programs.find((p) => p.slug === slug)
