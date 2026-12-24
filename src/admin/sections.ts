import { FileQuestion, HandCoins, HandHeart, Handshake, House, Info, Layers, LayoutTemplate, LifeBuoy, Mail, MessageSquare, Newspaper, Settings2, ShieldCheck, Sparkles, Users, type LucideIcon } from 'lucide-react'
import type { ContentKey } from '@/content/defaults'
import { programs } from '@/content/programs'

export type SectionMeta = { key: ContentKey; label: string; icon: LucideIcon; about: string; path: string }

const firstProgram = programs[0] ? `/work/${programs[0].slug}` : '/'

export const sections: SectionMeta[] = [
  { key: 'site', label: 'Site details & contact', icon: Settings2, path: '/contact', about: 'Name, email, phone, address, office hours, social links and footer text used on every page.' },
  { key: 'home', label: 'Home page', icon: House, path: '/', about: 'The first page visitors see: hero, impact figures, story and calls to action.' },
  { key: 'programs', label: 'Programs', icon: Layers, path: firstProgram, about: 'Each program and its own page: photos, activities, impact figures and gallery.' },
  { key: 'programPage', label: 'Program page labels', icon: LayoutTemplate, path: firstProgram, about: 'Headings and button text shared by every program page.' },
  { key: 'about', label: 'About page', icon: Info, path: '/about', about: 'Your story, approach, board members and documents.' },
  { key: 'getInvolved', label: 'Get Involved page', icon: HandHeart, path: '/get-involved', about: 'Donate, volunteer and partner sections.' },
  { key: 'donations', label: 'Donation amounts', icon: HandCoins, path: '/get-involved', about: 'Currency and the suggested amount buttons on the donation form.' },
  { key: 'getSupport', label: 'Get Support page', icon: LifeBuoy, path: '/get-support', about: 'How people in need can ask for help.' },
  { key: 'contact', label: 'Contact page', icon: Mail, path: '/contact', about: 'Contact page headings, form text and map.' },
  { key: 'shared', label: 'Principles & partners', icon: Sparkles, path: '/about', about: 'Principles, audiences and partner logos used on several pages.' },
  { key: 'privacy', label: 'Privacy policy', icon: ShieldCheck, path: '/privacy', about: 'What the site collects and how people can ask you to delete it.' },
  { key: 'notFound', label: '“Page not found” page', icon: FileQuestion, path: '/this-page-does-not-exist', about: 'What visitors see when a link is broken.' },
]

export const submissionIcons: Record<string, LucideIcon> = {
  donations: HandCoins,
  volunteer_applications: Users,
  partner_inquiries: Handshake,
  support_requests: LifeBuoy,
  contact_messages: MessageSquare,
  newsletter_subscribers: Newspaper,
}
