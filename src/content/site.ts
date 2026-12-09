import {
  Baby,
  Footprints,
  HandHeart,
  Handshake,
  Home,
  Leaf,
  PersonStanding,
  Scale,
  Sparkles,
  Tent,
  UserRound,
  Sprout,
} from 'lucide-react'

export const site = {
  name: 'WorldSolution',
  url: 'https://www.worldsolution.org', // TODO: replace with the real domain (also in index.html, public/sitemap.xml, public/robots.txt)
  taglineShort: 'Pioneer • Empower • Transform',
  taglineLong: 'Responding to Needs. Building Solutions. Transforming Communities.',
  mission: 'To transform lives and strengthen communities through humanitarian assistance, sustainable development and community empowerment.',
  vision: 'A world where every community has the opportunity, resources and capacity to thrive independently and sustainably.',
  // Placeholders — replace with real contact details
  email: '[email@worldsolution.org]',
  phone: '[+000 000 000 000]',
  address: '[Street address, City, Country]',
  hours: '[Mon–Fri, 00:00–00:00]',
  social: [
    { label: 'Facebook', href: '#' }, // TODO: real profile URLs
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'YouTube', href: '#' },
  ],
}

export const principles = [
  { title: 'Dignity', text: 'Respecting the rights and dignity of every individual.', icon: HandHeart },
  { title: 'Empowerment', text: 'Equipping people with skills, resources and opportunities.', icon: Sparkles },
  { title: 'Sustainability', text: 'Developing solutions that create lasting benefits.', icon: Leaf },
  { title: 'Partnership', text: 'Working with communities and local institutions.', icon: Handshake },
  { title: 'Accountability', text: 'Promoting transparency, responsibility and measurable impact.', icon: Scale },
]

export const audiences = [
  { label: 'Children', icon: Baby },
  { label: 'Women', icon: UserRound },
  { label: 'Youth', icon: Footprints },
  { label: 'Refugees & displaced people', icon: Tent },
  { label: 'Older persons', icon: PersonStanding },
  { label: 'Families living in poverty', icon: Home },
]

export const approaches = [
  {
    key: 'relief',
    title: 'Humanitarian Relief',
    lead: 'Responding to immediate needs',
    icon: HandHeart,
    items: [
      'Emergency food & water',
      'Shelter & household supplies',
      'Emergency health & medical support',
      'Refugees & displaced communities',
      'Vulnerable families & children',
    ],
  },
  {
    key: 'development',
    title: 'Sustainable Development',
    lead: 'Building long-term solutions',
    icon: Sprout,
    items: [
      'Sustainable agriculture & food security',
      'Clean water & sanitation',
      'Education & vocational skills',
      'Entrepreneurship & small business',
      'Livelihoods & job creation',
      'Community capacity & leadership',
    ],
  },
]

export const SAMPLE_STORY_LABEL = 'Sample story — replace with a real story shared with consent.'
