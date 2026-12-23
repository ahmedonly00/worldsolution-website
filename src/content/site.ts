import { content } from './index'
import { icon } from './icons'

export const site = {
  ...content.site,
  url: 'https://www.worldsolution.org', // also in public/robots.txt; the sitemap is generated at build
}

const withIcon = <T extends { icon: string }>(x: T) => ({ ...x, icon: icon(x.icon) })

export const principles = content.shared.principles.map(withIcon)
export const audiences = content.shared.audiences.map(withIcon)
export const approaches = content.shared.approaches.map(withIcon)

export const SAMPLE_STORY_LABEL = 'Sample story — replace with a real story shared with consent.'
