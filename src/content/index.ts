import saved from 'virtual:site-content'
import { defaults, type Content } from './defaults'
import { merge } from './merge'

export const content: Content = merge(defaults, saved)

/** Gifts whose cost has been confirmed in the admin; the others are not shown. */
export const confirmedGifts = content.donations.gifts.filter((g) => g.amount !== null)

/** "[$__]" until a real amount is set. */
export const money = (amount: number | null) => (amount === null ? '[$__]' : `${content.donations.currency}${amount.toLocaleString('en-US')}`)

export { safeHref } from './merge'
