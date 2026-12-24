import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Shortens text for a search/link-preview description: ends on a whole word with "…", never mid-word or on "and". */
export function clip(text: string, max = 158) {
  const s = text.replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  const cut = s.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/(\s+(and|or|of|the|to|with|for|in|other))+$/i, '').replace(/[,;:\s]+$/, '')
  return (cut || s.slice(0, max - 1)) + '…'
}
