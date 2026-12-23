import saved from 'virtual:site-content'
import { defaults, type Content } from './defaults'
import { merge } from './merge'

export const content: Content = merge(defaults, saved)

/** "[$__]" until a real amount is set. */
export const money = (amount: number | null) => (amount === null ? '[$__]' : `${content.donations.currency}${amount.toLocaleString()}`)

export { safeHref } from './merge'
