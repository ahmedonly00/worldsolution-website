import { images, type Img } from './images'

/**
 * Every editable piece of site content, with the values the site ships with.
 * The admin page saves overrides per top-level key into Supabase (`site_content`);
 * the build merges them over these defaults (see ./index.ts). Keep values JSON-only:
 * icons are names from ./icons.ts, photos are Img objects, unknown numbers are null.
 */

const impact = (...labels: string[]) => labels.map((label) => ({ label, value: null as number | null, suffix: '' }))
const person = (name: string, role: string) => ({ name, role, photo: null as Img | null })
const partner = () => ({ name: '', logo: null as Img | null, url: '' })

export const defaults = {
  site: {
    name: 'WorldSolution',
    taglineShort: 'Pioneer • Empower • Transform',
    taglineLong: 'Responding to Needs. Building Solutions. Transforming Communities.',
    mission: 'To transform lives and strengthen communities through humanitarian assistance, sustainable development and community empowerment.',
    vision: 'A world where every community has the opportunity, resources and capacity to thrive independently and sustainably.',
    email: 'abdiraghe@worldsolution.org',
    phone: '+252 61 223 7572 / +1 317 793 8730',
    address: 'Office: Marka, Somalia',
    hours: '[Mon–Fri, 00:00–00:00]',
    mapLocation: 'Marka, Somalia',
    social: [
      { label: 'Facebook', href: '' },
      { label: 'Instagram', href: '' },
      { label: 'LinkedIn', href: '' },
      { label: 'YouTube', href: '' },
    ],
    footerNewsletterTitle: 'Stay close to our work',
    footerNewsletterText: 'Occasional updates. Unsubscribe anytime.',
    copyright: '© 2026 WorldSolution',
    privacyPolicyUrl: '',
  },

  donations: {
    currency: '$',
    presetAmounts: [null, null, null, null] as (number | null)[],
    gifts: [
      { amount: null as number | null, text: 'Seeds and tools for a family farm', icon: 'Sprout' },
      { amount: null as number | null, text: 'A month of vocational training for a young person', icon: 'GraduationCap' },
      { amount: null as number | null, text: 'A community health education session', icon: 'HeartPulse' },
    ],
  },

  shared: {
    principlesTitle: 'Our principles',
    principles: [
      { title: 'Dignity', text: 'Respecting the rights and dignity of every individual.', icon: 'HandHeart' },
      { title: 'Empowerment', text: 'Equipping people with skills, resources and opportunities.', icon: 'Sparkles' },
      { title: 'Sustainability', text: 'Developing solutions that create lasting benefits.', icon: 'Leaf' },
      { title: 'Partnership', text: 'Working with communities and local institutions.', icon: 'Handshake' },
      { title: 'Accountability', text: 'Promoting transparency, responsibility and measurable impact.', icon: 'Scale' },
    ],
    whoWeServeTitle: 'Who we serve',
    whoWeServeIntro: 'Our programs are for the people with the fewest options. We work with them as partners, not as recipients.',
    audiences: [
      { label: 'Children', icon: 'Baby' },
      { label: 'Women', icon: 'UserRound' },
      { label: 'Youth', icon: 'Footprints' },
      { label: 'Refugees & displaced people', icon: 'Tent' },
      { label: 'Older persons', icon: 'PersonStanding' },
      { label: 'Families living in poverty', icon: 'Home' },
    ],
    approaches: [
      {
        title: 'Humanitarian Relief',
        lead: 'Responding to immediate needs',
        icon: 'HandHeart',
        items: ['Emergency food & water', 'Shelter & household supplies', 'Emergency health & medical support', 'Refugees & displaced communities', 'Vulnerable families & children'],
      },
      {
        title: 'Sustainable Development',
        lead: 'Building long-term solutions',
        icon: 'Sprout',
        items: ['Sustainable agriculture & food security', 'Clean water & sanitation', 'Education & vocational skills', 'Entrepreneurship & small business', 'Livelihoods & job creation', 'Community capacity & leadership'],
      },
    ],
    partnersTitle: 'Our partners',
    partners: [partner(), partner(), partner(), partner(), partner(), partner()],
    impactNote: 'Since our founding in 2017.',
  },

  home: {
    seoTitle: 'WorldSolution — Humanitarian Relief & Sustainable Development',
    seoDescription:
      'WorldSolution supports vulnerable families, youth, women, refugees and displaced communities through emergency relief and long-term programs in skills, farming and fisheries, health and education.',
    heroImage: images.youth,
    heroTitle: 'Relief for today.',
    heroTitleHighlight: 'Skills and livelihoods for tomorrow.',
    heroSubtitle: 'We help families, young people, women and displaced communities through emergencies, then stay to support training, farming and fishing, health and education.',
    volunteerTabText: 'Teach, mentor, drive, translate or help with communications. We match volunteers to what communities actually need.',
    partnerTabText: 'Foundations, businesses and institutions: join forces through funding, expertise or joint implementation.',
    supportTabText: 'Facing a crisis or looking for training, health or learning support? Asking for help is simple and confidential.',
    programsTitle: 'Our programs',
    programsIntro: 'We start with emergency help, then stay on with training, farming support, health care and schooling until families can manage on their own.',
    approachesTitle: 'Two approaches. One commitment.',
    approachesIntro:
      'Humanitarian relief and sustainable development should complement one another. We respond to immediate needs while creating pathways to long-term recovery, resilience and independence.',
    approachesConnector: 'From relief to resilience',
    impactTitle: 'Our impact',
    impact: [
      { label: 'Communities served', value: 20 as number | null, suffix: '' },
      { label: 'Volunteers engaged', value: 60 as number | null, suffix: '' },
      { label: 'Lives touched', value: 3000 as number | null, suffix: '+' },
    ],
    missionTitle: 'Our mission',
    missionImage: images.community,
    storyImage: images.waterCarry,
    storyQuote: '[A short quote from a program participant, in their own words, about the change in their life.]',
    storyAttribution: '[Name], [Role / community]',
    storyIsSample: true,
    giftsTitle: 'What your gift can do',
    ctaTitle: 'Help a community move from crisis to independence.',
  },

  programs: [
    {
      slug: 'humanitarian-relief',
      color: 'charcoal',
      symbol: 'HandHeart',
      name: 'Humanitarian Relief',
      shortName: 'Humanitarian Relief',
      cardLine: 'Timely, dignified assistance when crisis strikes.',
      subtitle: 'Responding to immediate needs with dignity.',
      image: images.relief,
      vision: '',
      mission:
        'We provide timely assistance to vulnerable populations affected by poverty, emergencies, displacement and other humanitarian challenges — creating pathways toward recovery, resilience and independence.',
      whatWeDoTitle: 'Help that arrives on time, and with respect.',
      activities: [
        { title: 'Emergency food & water', text: 'Life-sustaining food and safe water when families need it most.', icon: 'Droplets' },
        { title: 'Shelter & household supplies', text: 'Safe shelter and the essentials that make a house a home again.', icon: 'Home' },
        { title: 'Emergency health & medical support', text: 'Urgent care and medical supplies in times of crisis.', icon: 'Stethoscope' },
        { title: 'Refugees & displaced communities', text: 'Support for people forced from their homes as they rebuild.', icon: 'Tent' },
        { title: 'Vulnerable families & children', text: 'Protection and practical help for those most at risk.', icon: 'HandHeart' },
      ],
      whyTitle: 'Relief that opens a path forward.',
      whyItMatters:
        'Every person deserves dignity, opportunity and the resources to build a better future. When emergencies strike, timely help protects lives — and when it is delivered with respect, it becomes the first step toward recovery rather than dependence.',
      belief: 'Relief and development should complement one another: we respond to today’s needs while building pathways to long-term recovery.',
      impact: impact('Families supported', 'Relief packages distributed', 'Displaced people assisted', 'Communities reached'),
      gallery: [images.water, images.waterCarry, images.community],
    },
    {
      slug: 'youth-empowerment',
      color: 'amber',
      symbol: 'Wrench',
      name: 'Youth Empowerment',
      shortName: 'Youth Empowerment',
      cardLine: 'Equipping youth with skills for a changing world.',
      subtitle: 'Equipping Youth with Skills for a Changing World.',
      image: images.youth,
      vision: 'Pioneering a new generation of empowered, skilled and innovative young people.',
      mission: 'To equip youth with practical skills, knowledge and opportunities that prepare them for a changing world.',
      whatWeDoTitle: 'Skills that lead to real work.',
      activities: [
        { title: 'Vocational & technical training', text: 'Hands-on trades that lead to real work.', icon: 'Wrench' },
        { title: 'Practical skills development', text: 'Skills young people can use from day one.', icon: 'Lightbulb' },
        { title: 'Mentorship', text: 'Guidance from people who have walked the path.', icon: 'Users' },
        { title: 'Entrepreneurship & self-reliance', text: 'Support to start and grow small enterprises.', icon: 'Store' },
        { title: 'Pathways to employment', text: 'Connections from training into decent jobs.', icon: 'Briefcase' },
      ],
      whyTitle: 'Young people are ready to lead.',
      whyItMatters:
        'Through skills development, vocational training and empowerment initiatives, we help young people unlock their potential and create opportunities for self-reliance — for themselves, their families and their communities.',
      belief: 'Unlocking young people’s potential transforms lives toward a better, more sustainable future.',
      impact: impact('Youth trained', 'Trainees in work or business', 'Mentors engaged', 'Trades offered'),
      gallery: [images.workshop, images.classroom, images.community],
    },
    {
      slug: 'agriculture-fisheries',
      color: 'green',
      symbol: 'Sprout',
      name: 'Sustainable Agriculture, Fisheries & Poverty Reduction',
      shortName: 'Agriculture & Fisheries',
      cardLine: 'Smart farming and sustainable fisheries as pathways out of poverty.',
      subtitle: 'Empowering Youth and Vulnerable Families Through Smart Farming and Sustainable Fisheries.',
      image: images.farm,
      vision:
        'Empowered, self-reliant communities where young people and disadvantaged families overcome poverty through sustainable agriculture and fisheries.',
      mission:
        'To equip youth and low-income families with practical skills and modern knowledge in smart farming, sustainable agriculture, aquaculture and fisheries management — using innovative, environmentally responsible practices.',
      whatWeDoTitle: 'Farms and fisheries that feed families and futures.',
      activities: [
        { title: 'Smart & sustainable farming', text: 'Climate-aware methods that grow more with less.', icon: 'Sprout' },
        { title: 'Aquaculture & fisheries management', text: 'Responsible fish farming and well-managed fisheries.', icon: 'Fish' },
        { title: 'Hands-on training & mentorship', text: 'Learning in the field, alongside experienced growers.', icon: 'Users' },
        { title: 'Agricultural & fisheries innovation', text: 'Practical tools and techniques that raise productivity.', icon: 'Tractor' },
        { title: 'Small business & income generation', text: 'Turning harvests into enterprises and income.', icon: 'Store' },
        { title: 'Food security & household resilience', text: 'Steady food supply that helps families weather shocks.', icon: 'Apple' },
      ],
      whyTitle: 'More than food on the table.',
      whyItMatters:
        'By investing in sustainable farming and fisheries, communities can increase productivity, develop small businesses, create employment and build long-term economic independence — transforming natural resources into opportunities for prosperity.',
      belief: 'Agriculture and fisheries are more than food — they are pathways to economic empowerment, jobs and sustainable livelihoods.',
      impact: impact('Farmers trained', 'Households food-secure', 'Fish farms supported', 'Small businesses started'),
      gallery: [images.fishing, images.waterCarry, images.community],
    },
    {
      slug: 'health-community-care',
      color: 'sky',
      symbol: 'HeartPulse',
      name: 'Health & Community Care',
      shortName: 'Health & Community Care',
      cardLine: 'Prevention, care and dignity for mothers, children and older persons.',
      subtitle: 'Advancing Health, Preventing Disease, and Promoting Dignity for Mothers, Children, and Older Persons.',
      image: images.clinic,
      vision: 'Healthy, resilient communities where every mother, child and older person can access essential healthcare and live with dignity.',
      mission:
        'To improve maternal and child health, promote healthy ageing and strengthen vulnerable families through health education, disease prevention, early intervention, community outreach and better access to essential services.',
      whatWeDoTitle: 'Care that starts in the community.',
      activities: [
        { title: 'Merca Clinic', text: 'Essential medicine and care for families in Merca.', icon: 'Stethoscope' },
        { title: 'Training health workers', text: 'Nurse and community health worker training at Merca Technical School, plus seminars for local health workers.', icon: 'GraduationCap' },
        { title: 'Community health workshops', text: 'Workshops on disease prevention and preparedness that help families stay well.', icon: 'Megaphone' },
        { title: 'Maternal & child health', text: 'Care and support for mothers and their little ones.', icon: 'Baby' },
        { title: 'Healthy ageing', text: 'Dignity, care and connection for older persons.', icon: 'PersonStanding' },
        { title: 'Disease prevention & early intervention', text: 'Spotting risks early, before they become crises.', icon: 'ShieldCheck' },
        { title: 'Community outreach', text: 'Bringing health services closer to home.', icon: 'HeartPulse' },
        { title: 'Partnerships for access to care', text: 'Working with providers so no one is left out.', icon: 'Handshake' },
      ],
      whyTitle: 'Healthy families, stronger communities.',
      whyItMatters:
        'Informed communities are better equipped to prevent disease, embrace healthy lifestyles, identify health risks early and make informed decisions about their well-being. Community-driven health initiatives save lives and strengthen families.',
      belief: 'Prevention is better than cure — informed communities stay healthier.',
      impact: impact('People reached with health education', 'Mothers & children supported', 'Older persons cared for', 'Outreach sessions held'),
      gallery: [images.healthWorkshop, images.community, images.waterCarry],
    },
    {
      slug: 'education-literacy',
      color: 'terracotta',
      symbol: 'GraduationCap',
      name: 'Education & Literacy',
      shortName: 'Education & Literacy',
      cardLine: 'Foundational literacy and lifelong learning for youth and underserved communities.',
      subtitle: 'Building Foundational Literacy, Expanding Knowledge, and Creating Opportunities for Lifelong Learning.',
      image: images.classroom,
      vision: 'Every young person has a strong foundation in reading, writing, communicating and understanding basic information.',
      mission:
        'To promote access to foundational education and literacy for youth and underserved communities through community-based learning, educational support, mentorship and skills development.',
      whatWeDoTitle: 'Learning that opens every other door.',
      activities: [
        { title: 'Foundational literacy', text: 'Reading, writing and communicating with confidence.', icon: 'BookOpen' },
        { title: 'Community-based learning', text: 'Learning spaces rooted in the community.', icon: 'UsersRound' },
        { title: 'Educational support', text: 'Materials and help that keep learners going.', icon: 'Package' },
        { title: 'Mentorship', text: 'Encouragement from people who believe in learners.', icon: 'Compass' },
        { title: 'Skills development', text: 'Practical skills that open doors.', icon: 'BookOpenCheck' },
        { title: 'Pathways to further learning', text: 'Bridges to further education and vocational training.', icon: 'GraduationCap' },
        { title: 'Global Friendship Exchange', text: 'Connecting classrooms across the globe to build cross-cultural understanding and lifelong friendships.', icon: 'Globe' },
      ],
      whyTitle: 'Literacy changes everything.',
      whyItMatters:
        'Literacy is essential for accessing further education, acquiring vocational skills, securing employment and making informed life decisions. Strengthening it helps break cycles of poverty, promote equality and build confident, self-reliant communities.',
      belief: 'Education is the foundation of empowerment, social development and lasting transformation.',
      impact: impact('Learners enrolled', 'Learning groups running', 'Mentors engaged', 'Learners progressing'),
      gallery: [images.friendshipExchange, images.workshop, images.community],
    },
  ],

  programPage: {
    visionLabel: 'Our vision',
    focusLabel: 'Our focus',
    missionLabel: 'Our mission',
    beliefLabel: 'We believe',
    impactTitle: '{program} in numbers',
    galleryTitle: 'Moments from the field.',
    othersTitle: 'Explore other programs.',
    ctaTitle: 'Support {program}',
    ctaText: 'Your gift or partnership helps communities move from immediate need to lasting independence.',
  },

  about: {
    seoTitle: 'About us',
    seoDescription: 'WorldSolution is a humanitarian and sustainable development organization improving lives, strengthening communities and creating lasting solutions.',
    heroImage: images.community,
    heroEyebrow: 'About WorldSolution',
    heroTitle: 'Who we are',
    heroSubtitle:
      'WorldSolution is a humanitarian and sustainable development organization committed to improving lives, strengthening communities and creating lasting solutions to social and economic challenges.',
    missionLabel: 'Our mission',
    visionLabel: 'Our vision',
    storyTitle: 'Our story',
    story: [
      'WorldSolution was founded in 2017 by a group of professionals who shared a vision of humanitarian development and community empowerment. Headquartered in Merca, Somalia, we have grown from a local initiative into an independent, registered non-profit with national and international reach.',
      'Our founders brought years of experience with international institutions and non-profit organizations. That shaped how we work today: lasting change comes from genuine partnerships and grassroots participation.',
    ],
    approachTitle: 'From relief to resilience.',
    approachIntro:
      'We believe humanitarian relief and sustainable development should complement one another. We respond to immediate needs while creating pathways toward long-term recovery, resilience and independence.',
    steps: [
      { title: 'Respond', text: 'Food, water, shelter and health care when a crisis hits, delivered with respect.', icon: 'LifeBuoy' },
      { title: 'Recover', text: 'Restoring stability: rebuilding households, health and access to essential services.', icon: 'Sprout' },
      { title: 'Thrive', text: 'Skills, livelihoods and education that let communities shape their own futures.', icon: 'TrendingUp' },
    ],
    commitmentImage: images.farm,
    commitmentTitle: 'Beyond temporary assistance.',
    commitmentText:
      'We are committed to moving beyond temporary assistance toward lasting transformation. Meaningful development happens when communities are not only supported during difficult times, but also empowered to shape their own futures.',
    teamTitle: 'Our board.',
    team: [
      person('Abdi Raghe', 'President'),
      person('Mwiza Raghe', 'Vice President'),
      person('Abdulkarem D. Jamal', 'Area Director'),
      person('Abdikeys Farah', 'Country Representative'),
      person('Ahmed Ali Yusuf', 'Project Manager'),
    ],
    accountabilityTitle: 'Open about how we work.',
    accountabilityIntro: 'We promote transparency, responsibility and measurable impact. Our reports and policies are available to everyone.',
    documents: [
      { title: 'Annual Report [year]', size: '[size]', fileUrl: '', icon: 'FileText' },
      { title: 'Audited Financials [year]', size: '[size]', fileUrl: '', icon: 'FileText' },
      { title: 'Safeguarding Policy', size: '[size]', fileUrl: '', icon: 'ShieldCheck' },
    ],
    ctaTitle: 'Walk with us from crisis to independence.',
    ctaText: 'Give, volunteer or partner with us.',
  },

  getInvolved: {
    seoTitle: 'Get involved — donate, volunteer or partner',
    seoDescription: 'Give monthly or once, volunteer your skills, or partner with WorldSolution to help communities move from crisis to independence.',
    heroImage: images.relief,
    heroEyebrow: 'Get involved',
    heroTitle: 'Give, volunteer or partner with us.',
    heroSubtitle: 'However you help, it goes toward getting families through a crisis and back on their feet.',
    donateTitle: 'Make a donation',
    donateText: 'Monthly gifts let us plan ahead. We can respond quickly in an emergency and keep training, farming, health and school programs running in between.',
    volunteerTitle: 'Volunteer with us',
    volunteerText:
      'From teaching and mentoring to logistics and communications, volunteers strengthen every program. Tell us a little about yourself and we’ll be in touch.',
    partnerTitle: 'Partner with us',
    partnerText: 'We work with foundations, institutions, businesses and local organizations through funding, technical expertise, in-kind support and joint implementation. For partner institutions we offer program co-design, capacity building and community integration support.',
  },

  getSupport: {
    seoTitle: 'Get support',
    seoDescription: 'Need help? Learn how WorldSolution can support you with emergency relief, health, skills training and education, and how to ask for assistance.',
    heroImage: images.waterCarry,
    heroEyebrow: 'Get support',
    heroTitle: 'We are here to help.',
    heroSubtitle: 'If you or your family need support, you can ask us. It is free, and we will treat you with respect.',
    emergencyTitle: 'In an emergency',
    emergencyText: 'where someone is in danger, please contact your local emergency services first.',
    helpTitle: 'How we can help',
    help: [
      { title: 'Emergency relief', text: 'Food, water, shelter and household items when you are facing a crisis.', icon: 'HandHeart', link: '/work/humanitarian-relief' },
      { title: 'Health support', text: 'Health information and help reaching care for mothers, children and older persons.', icon: 'HeartPulse', link: '/work/health-community-care' },
      { title: 'Skills training', text: 'Practical training for young people, in trades, farming and small business.', icon: 'Wrench', link: '/work/youth-empowerment' },
      { title: 'Education', text: 'Reading, writing and learning support for youth and adults.', icon: 'BookOpen', link: '/work/education-literacy' },
    ],
    stepsTitle: 'Asking for help is simple',
    steps: [
      { title: 'Tell us what you need', text: 'Fill in the short form below, call us, or visit our office. You can ask someone to help you.', icon: 'MessageSquareText' },
      { title: 'We contact you', text: 'A member of our team will reach you to understand your situation. Your information stays private.', icon: 'PhoneCall' },
      { title: 'We find the right help', text: 'We connect you with our programs or with trusted partners who can help.', icon: 'HandHeart' },
    ],
    eligibilityTitle: 'Who can get help?',
    eligibilityText: '[Eligibility criteria — describe who can receive support, which areas we serve, and any documents people may need. Keep the language simple.]',
    requestTitle: 'Ask for help',
    requestIntro: 'We only need your name, how to reach you, and where you are. Write as much or as little as you like.',
    privacyNote: 'We keep your information private and use it only to help you.',
    otherWaysTitle: 'Other ways to reach us',
  },

  contact: {
    seoTitle: 'Contact us',
    seoDescription: 'Get in touch with WorldSolution — questions, partnerships, media or volunteering. We’d love to hear from you.',
    heroImage: images.landscape,
    heroEyebrow: 'Contact',
    heroTitle: 'Let’s talk.',
    heroSubtitle: 'Questions, partnership ideas, media requests: write to us and a real person will reply.',
    detailsTitle: 'Get in touch',
    followTitle: 'Follow us',
  },

  notFound: {
    heroImage: images.landscape,
    heroEyebrow: '404 · Page not found',
    heroTitle: 'We couldn’t find that page.',
    heroSubtitle: 'The page you’re looking for may have moved. Let’s get you back on the road.',
  },
}

export type Content = typeof defaults
export type ContentKey = keyof Content
