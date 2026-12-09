import type { LucideIcon } from 'lucide-react'
import {
  Apple,
  Baby,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Compass,
  Droplets,
  Fish,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Home,
  Lightbulb,
  Megaphone,
  Package,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Store,
  Tent,
  Tractor,
  Users,
  UsersRound,
  Wrench,
  Handshake,
  PersonStanding,
} from 'lucide-react'
import { images, type Img } from './images'

export type Activity = { title: string; text: string; icon: LucideIcon }

export type Program = {
  slug: string
  name: string
  shortName: string
  /** one-word category chip on cards */
  tagLabel: string
  whatWeDoTitle: string
  whyTitle: string
  cardLine: string
  subtitle: string
  vision?: string
  mission: string
  activities: Activity[]
  whyItMatters: string
  belief: string
  impact: string[]
  /** badge icon on program cards */
  symbol: LucideIcon
  image: Img
  gallery: [Img, Img, Img]
  /** Static Tailwind classes — kept literal so Tailwind can detect them. */
  theme: { tag: string; band: string; bandText: string; tint: string; icon: string }
}

export const programs: Program[] = [
  {
    slug: 'humanitarian-relief',
    symbol: HandHeart,
    tagLabel: 'Relief',
    whatWeDoTitle: 'Help that arrives on time, and with respect.',
    whyTitle: 'Relief that opens a path forward.',
    name: 'Humanitarian Relief',
    shortName: 'Humanitarian Relief',
    cardLine: 'Timely, dignified assistance when crisis strikes.',
    subtitle: 'Responding to immediate needs with dignity.',
    mission:
      'We provide timely assistance to vulnerable populations affected by poverty, emergencies, displacement and other humanitarian challenges — creating pathways toward recovery, resilience and independence.',
    activities: [
      { title: 'Emergency food & water', text: 'Life-sustaining food and safe water when families need it most.', icon: Droplets },
      { title: 'Shelter & household supplies', text: 'Safe shelter and the essentials that make a house a home again.', icon: Home },
      { title: 'Emergency health & medical support', text: 'Urgent care and medical supplies in times of crisis.', icon: Stethoscope },
      { title: 'Refugees & displaced communities', text: 'Support for people forced from their homes as they rebuild.', icon: Tent },
      { title: 'Vulnerable families & children', text: 'Protection and practical help for those most at risk.', icon: HandHeart },
    ],
    whyItMatters:
      'Every person deserves dignity, opportunity and the resources to build a better future. When emergencies strike, timely help protects lives — and when it is delivered with respect, it becomes the first step toward recovery rather than dependence.',
    belief: 'Relief and development should complement one another: we respond to today’s needs while building pathways to long-term recovery.',
    impact: ['Families supported', 'Relief packages distributed', 'Displaced people assisted', 'Communities reached'],
    image: images.relief,
    gallery: [images.water, images.waterCarry, images.community],
    theme: { tag: 'bg-charcoal text-white', band: 'bg-charcoal', bandText: 'text-white', tint: 'bg-[#eceeee]', icon: 'text-charcoal bg-[#eceeee]' },
  },
  {
    slug: 'youth-empowerment',
    symbol: Wrench,
    tagLabel: 'Youth',
    whatWeDoTitle: 'Skills that lead to real work.',
    whyTitle: 'Young people are ready to lead.',
    name: 'Youth Empowerment',
    shortName: 'Youth Empowerment',
    cardLine: 'Equipping youth with skills for a changing world.',
    subtitle: 'Equipping Youth with Skills for a Changing World.',
    vision: 'Pioneering a new generation of empowered, skilled and innovative young people.',
    mission:
      'To equip youth with practical skills, knowledge and opportunities that prepare them for a changing world.',
    activities: [
      { title: 'Vocational & technical training', text: 'Hands-on trades that lead to real work.', icon: Wrench },
      { title: 'Practical skills development', text: 'Skills young people can use from day one.', icon: Lightbulb },
      { title: 'Mentorship', text: 'Guidance from people who have walked the path.', icon: Users },
      { title: 'Entrepreneurship & self-reliance', text: 'Support to start and grow small enterprises.', icon: Store },
      { title: 'Pathways to employment', text: 'Connections from training into decent jobs.', icon: Briefcase },
    ],
    whyItMatters:
      'Through skills development, vocational training and empowerment initiatives, we help young people unlock their potential and create opportunities for self-reliance — for themselves, their families and their communities.',
    belief: 'Unlocking young people’s potential transforms lives toward a better, more sustainable future.',
    impact: ['Youth trained', 'Trainees in work or business', 'Mentors engaged', 'Trades offered'],
    image: images.youth,
    gallery: [images.workshop, images.classroom, images.community],
    theme: { tag: 'bg-accent text-ink', band: 'bg-accent', bandText: 'text-ink', tint: 'bg-[#fbf0dc]', icon: 'text-[#8a5a10] bg-[#fbf0dc]' },
  },
  {
    slug: 'agriculture-fisheries',
    symbol: Sprout,
    tagLabel: 'Livelihoods',
    whatWeDoTitle: 'Farms and fisheries that feed families and futures.',
    whyTitle: 'More than food on the table.',
    name: 'Sustainable Agriculture, Fisheries & Poverty Reduction',
    shortName: 'Agriculture & Fisheries',
    cardLine: 'Smart farming and sustainable fisheries as pathways out of poverty.',
    subtitle: 'Empowering Youth and Vulnerable Families Through Smart Farming and Sustainable Fisheries.',
    vision:
      'Empowered, self-reliant communities where young people and disadvantaged families overcome poverty through sustainable agriculture and fisheries.',
    mission:
      'To equip youth and low-income families with practical skills and modern knowledge in smart farming, sustainable agriculture, aquaculture and fisheries management — using innovative, environmentally responsible practices.',
    activities: [
      { title: 'Smart & sustainable farming', text: 'Climate-aware methods that grow more with less.', icon: Sprout },
      { title: 'Aquaculture & fisheries management', text: 'Responsible fish farming and well-managed fisheries.', icon: Fish },
      { title: 'Hands-on training & mentorship', text: 'Learning in the field, alongside experienced growers.', icon: Users },
      { title: 'Agricultural & fisheries innovation', text: 'Practical tools and techniques that raise productivity.', icon: Tractor },
      { title: 'Small business & income generation', text: 'Turning harvests into enterprises and income.', icon: Store },
      { title: 'Food security & household resilience', text: 'Steady food supply that helps families weather shocks.', icon: Apple },
    ],
    whyItMatters:
      'By investing in sustainable farming and fisheries, communities can increase productivity, develop small businesses, create employment and build long-term economic independence — transforming natural resources into opportunities for prosperity.',
    belief: 'Agriculture and fisheries are more than food — they are pathways to economic empowerment, jobs and sustainable livelihoods.',
    impact: ['Farmers trained', 'Households food-secure', 'Fish farms supported', 'Small businesses started'],
    image: images.farm,
    gallery: [images.fishing, images.waterCarry, images.community],
    theme: { tag: 'bg-primary text-white', band: 'bg-primary', bandText: 'text-white', tint: 'bg-[#e4eee7]', icon: 'text-primary bg-[#e4eee7]' },
  },
  {
    slug: 'health-community-care',
    symbol: HeartPulse,
    tagLabel: 'Health',
    whatWeDoTitle: 'Care that starts in the community.',
    whyTitle: 'Healthy families, stronger communities.',
    name: 'Health & Community Care',
    shortName: 'Health & Community Care',
    cardLine: 'Prevention, care and dignity for mothers, children and older persons.',
    subtitle: 'Advancing Health, Preventing Disease, and Promoting Dignity for Mothers, Children, and Older Persons.',
    vision:
      'Healthy, resilient communities where every mother, child and older person can access essential healthcare and live with dignity.',
    mission:
      'To improve maternal and child health, promote healthy ageing and strengthen vulnerable families through health education, disease prevention, early intervention, community outreach and better access to essential services.',
    activities: [
      { title: 'Community health education', text: 'Knowledge that helps families stay well.', icon: Megaphone },
      { title: 'Maternal & child health', text: 'Care and support for mothers and their little ones.', icon: Baby },
      { title: 'Healthy ageing', text: 'Dignity, care and connection for older persons.', icon: PersonStanding },
      { title: 'Disease prevention & early intervention', text: 'Spotting risks early, before they become crises.', icon: ShieldCheck },
      { title: 'Community outreach', text: 'Bringing health services closer to home.', icon: HeartPulse },
      { title: 'Partnerships for access to care', text: 'Working with providers so no one is left out.', icon: Handshake },
    ],
    whyItMatters:
      'Informed communities are better equipped to prevent disease, embrace healthy lifestyles, identify health risks early and make informed decisions about their well-being. Community-driven health initiatives save lives and strengthen families.',
    belief: 'Prevention is better than cure — informed communities stay healthier.',
    impact: ['People reached with health education', 'Mothers & children supported', 'Older persons cared for', 'Outreach sessions held'],
    image: images.clinic,
    gallery: [images.community, images.waterCarry, images.water],
    theme: { tag: 'bg-sky text-white', band: 'bg-sky', bandText: 'text-white', tint: 'bg-[#e3edf3]', icon: 'text-sky bg-[#e3edf3]' },
  },
  {
    slug: 'education-literacy',
    symbol: GraduationCap,
    tagLabel: 'Education',
    whatWeDoTitle: 'Learning that opens every other door.',
    whyTitle: 'Literacy changes everything.',
    name: 'Education & Literacy',
    shortName: 'Education & Literacy',
    cardLine: 'Foundational literacy and lifelong learning for youth and underserved communities.',
    subtitle: 'Building Foundational Literacy, Expanding Knowledge, and Creating Opportunities for Lifelong Learning.',
    vision:
      'Every young person has a strong foundation in reading, writing, communicating and understanding basic information.',
    mission:
      'To promote access to foundational education and literacy for youth and underserved communities through community-based learning, educational support, mentorship and skills development.',
    activities: [
      { title: 'Foundational literacy', text: 'Reading, writing and communicating with confidence.', icon: BookOpen },
      { title: 'Community-based learning', text: 'Learning spaces rooted in the community.', icon: UsersRound },
      { title: 'Educational support', text: 'Materials and help that keep learners going.', icon: Package },
      { title: 'Mentorship', text: 'Encouragement from people who believe in learners.', icon: Compass },
      { title: 'Skills development', text: 'Practical skills that open doors.', icon: BookOpenCheck },
      { title: 'Pathways to further learning', text: 'Bridges to further education and vocational training.', icon: GraduationCap },
    ],
    whyItMatters:
      'Literacy is essential for accessing further education, acquiring vocational skills, securing employment and making informed life decisions. Strengthening it helps break cycles of poverty, promote equality and build confident, self-reliant communities.',
    belief: 'Education is the foundation of empowerment, social development and lasting transformation.',
    impact: ['Learners enrolled', 'Learning groups running', 'Mentors engaged', 'Learners progressing'],
    image: images.classroom,
    gallery: [images.workshop, images.community, images.youth],
    theme: { tag: 'bg-terracotta-deep text-white', band: 'bg-terracotta-deep', bandText: 'text-white', tint: 'bg-[#f6e6e1]', icon: 'text-terracotta bg-[#f6e6e1]' },
  },
]

export const getProgram = (slug?: string) => programs.find((p) => p.slug === slug)
