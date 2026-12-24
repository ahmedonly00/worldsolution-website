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
/** An empty photo slot: kept as the list template so the admin can add photos; pages skip it. */
const noPhoto: Img = { src: '', alt: '', width: 1600, height: 1067 }

export const defaults = {
  site: {
    name: 'WorldSolution',
    taglineShort: 'Pioneer • Empower • Transform',
    taglineLong: 'Responding to Needs. Building Solutions. Transforming Communities.',
    mission: 'To transform lives and strengthen communities through humanitarian assistance, sustainable development and community empowerment.',
    vision: 'A world where every community has the opportunity, resources and capacity to thrive independently and sustainably.',
    email: 'General enquiries: info@worldsolution.org / President: abdiraghe@worldsolution.org',
    phone: 'Somalia office: +252 61 223 7572 / United States: +1 317 793 8730',
    whatsapp: '+1 317 793 8730',
    address: 'Office: Marka, Somalia',
    hours: 'Mon–Fri, 9:00 am – 5:00 pm',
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
    presetAmounts: [25, 50, 100, 250] as (number | null)[],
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
    partners: [partner()],
    impactNote: '',
  },

  home: {
    seoTitle: 'WorldSolution — Humanitarian Relief & Sustainable Development',
    seoDescription:
      'WorldSolution helps vulnerable families, youth, women, refugees and displaced people with emergency relief, skills, farming, fisheries, health and education.',
    heroImage: images.youth,
    heroEyebrow: 'Marka, Somalia · Since 2017',
    heroTitle: 'Help in a crisis,',
    heroTitleHighlight: 'and long after it',
    heroSubtitle: 'From our base in Marka, we bring food, water and shelter when emergencies hit, then stay to offer trade training, farming and fishing support, health care and schooling.',
    programsTitle: 'Our programs',
    programsIntro: 'We start with emergency help, then stay on with training, farming support, health care and schooling until families can manage on their own.',
    approachesTitle: 'Emergency help and long-term work, together',
    approachesIntro:
      'Relief keeps people safe today. Development gives them a way to support themselves. We do both, so families aren’t left without help once the emergency is over.',
    approachesConnector: 'One leads to the other',
    impactTitle: 'What we’ve done since 2017',
    impact: [
      { label: 'Communities served', value: 20 as number | null, suffix: '' },
      { label: 'Volunteers engaged', value: 60 as number | null, suffix: '' },
      { label: 'People reached', value: 3000 as number | null, suffix: '+' },
    ],
    missionTitle: 'Our mission',
    missionImage: images.community,
    storyImage: images.waterCarry,
    // WorldSolution's own commitment (from its profile), not a participant's words: swap in a real story, with consent, once there is one.
    storyQuote: 'We believe meaningful development happens when communities are not only supported during difficult times but also empowered to shape their own futures.',
    storyAttribution: 'WorldSolution',
    storyIsSample: false,
    giftsTitle: 'What your gift can do',
    ctaTitle: 'Help a family in Marka get back on its feet',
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
      whatWeDoTitle: 'Help that arrives on time, and with respect',
      activities: [
        { title: 'Emergency food & water', text: 'Life-sustaining food and safe water when families need it most.', icon: 'Droplets' },
        { title: 'Shelter & household supplies', text: 'Safe shelter and the essentials that make a house a home again.', icon: 'Home' },
        { title: 'Emergency health & medical support', text: 'Urgent care and medical supplies in times of crisis.', icon: 'Stethoscope' },
        { title: 'Refugees & displaced communities', text: 'Support for people forced from their homes as they rebuild.', icon: 'Tent' },
        { title: 'Vulnerable families & children', text: 'Protection and practical help for those most at risk.', icon: 'HandHeart' },
      ],
      whyTitle: 'Why relief comes first',
      whyItMatters:
        'Every person deserves dignity, opportunity and the resources to build a better future. When emergencies strike, timely help protects lives — and when it is delivered with respect, it becomes the first step toward recovery rather than dependence.',
      belief: 'Relief and development should complement one another: we respond to today’s needs while building pathways to long-term recovery.',
      impact: impact('Families supported', 'Relief packages distributed', 'Displaced people assisted', 'Communities reached'),
      gallery: [noPhoto],
    },
    {
      slug: 'youth-empowerment',
      color: 'navy',
      symbol: 'Wrench',
      name: 'Youth Empowerment',
      shortName: 'Youth Empowerment',
      cardLine: 'Equipping youth with skills for a changing world.',
      subtitle: 'Equipping Youth with Skills for a Changing World.',
      image: images.youth,
      vision: 'Pioneering a new generation of empowered, skilled and innovative young people.',
      mission: 'To equip youth with practical skills, knowledge and opportunities that prepare them for a changing world.',
      whatWeDoTitle: 'Skills that lead to real work',
      activities: [
        { title: 'Vocational & technical training', text: 'Hands-on trades that lead to real work.', icon: 'Wrench' },
        { title: 'Practical skills development', text: 'Skills young people can use from day one.', icon: 'Lightbulb' },
        { title: 'Mentorship', text: 'Guidance from people who have walked the path.', icon: 'Users' },
        { title: 'Entrepreneurship & self-reliance', text: 'Support to start and grow small enterprises.', icon: 'Store' },
        { title: 'Pathways to employment', text: 'Connections from training into decent jobs.', icon: 'Briefcase' },
      ],
      whyTitle: 'Why we invest in young people',
      whyItMatters:
        'Through skills development, vocational training and empowerment initiatives, we help young people unlock their potential and create opportunities for self-reliance — for themselves, their families and their communities.',
      belief: 'Unlocking young people’s potential transforms lives toward a better, more sustainable future.',
      impact: impact('Youth trained', 'Trainees in work or business', 'Mentors engaged', 'Trades offered'),
      gallery: [noPhoto],
    },
    {
      slug: 'agriculture-fisheries',
      color: 'green',
      symbol: 'Sprout',
      name: 'Sustainable Agriculture, Fisheries & Poverty Reduction',
      shortName: 'Agriculture & Fisheries',
      cardLine: 'Smart farming and sustainable fisheries as pathways out of poverty.',
      subtitle: 'Empowering Youth and Vulnerable Families Through Smart Farming and Sustainable Fisheries.',
      image: images.fishing,
      vision:
        'Empowered, self-reliant communities where young people and disadvantaged families overcome poverty through sustainable agriculture and fisheries.',
      mission:
        'To equip youth and low-income families with practical skills and modern knowledge in smart farming, sustainable agriculture, aquaculture and fisheries management — using innovative, environmentally responsible practices.',
      whatWeDoTitle: 'Farming and fishing that feed families',
      activities: [
        { title: 'Smart & sustainable farming', text: 'Climate-aware methods that grow more with less.', icon: 'Sprout' },
        { title: 'Aquaculture & fisheries management', text: 'Responsible fish farming and well-managed fisheries.', icon: 'Fish' },
        { title: 'Hands-on training & mentorship', text: 'Learning in the field, alongside experienced growers.', icon: 'Users' },
        { title: 'Agricultural & fisheries innovation', text: 'Practical tools and techniques that raise productivity.', icon: 'Tractor' },
        { title: 'Small business & income generation', text: 'Turning harvests into enterprises and income.', icon: 'Store' },
        { title: 'Food security & household resilience', text: 'Steady food supply that helps families weather shocks.', icon: 'Apple' },
      ],
      whyTitle: 'Why farming and fishing matter',
      whyItMatters:
        'By investing in sustainable farming and fisheries, communities can increase productivity, develop small businesses, create employment and build long-term economic independence — transforming natural resources into opportunities for prosperity.',
      belief: 'Agriculture and fisheries are more than food — they are pathways to economic empowerment, jobs and sustainable livelihoods.',
      impact: impact('Farmers trained', 'Households food-secure', 'Fish farms supported', 'Small businesses started'),
      gallery: [images.agriLivestock, images.agriEarthworks, images.agriPoultry],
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
      whatWeDoTitle: 'Care that starts in the community',
      activities: [
        { title: 'Marka Clinic', text: 'Essential medicine and care for families in Marka.', icon: 'Stethoscope' },
        { title: 'Training health workers', text: 'Nurse and community health worker training at Marka Technical School, plus seminars for local health workers.', icon: 'GraduationCap' },
        { title: 'Community health workshops', text: 'Workshops on disease prevention and preparedness that help families stay well.', icon: 'Megaphone' },
        { title: 'Maternal & child health', text: 'Care and support for mothers and their little ones.', icon: 'Baby' },
        { title: 'Healthy ageing', text: 'Dignity, care and connection for older persons.', icon: 'PersonStanding' },
        { title: 'Disease prevention & early intervention', text: 'Spotting risks early, before they become crises.', icon: 'ShieldCheck' },
        { title: 'Community outreach', text: 'Bringing health services closer to home.', icon: 'HeartPulse' },
        { title: 'Partnerships for access to care', text: 'Working with providers so no one is left out.', icon: 'Handshake' },
      ],
      whyTitle: 'Why community health matters',
      whyItMatters:
        'Informed communities are better equipped to prevent disease, embrace healthy lifestyles, identify health risks early and make informed decisions about their well-being. Community-driven health initiatives save lives and strengthen families.',
      belief: 'Prevention is better than cure — informed communities stay healthier.',
      impact: impact('People reached with health education', 'Mothers & children supported', 'Older persons cared for', 'Outreach sessions held'),
      gallery: [images.healthDoctorChild],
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
      whatWeDoTitle: 'Learning that opens other doors',
      activities: [
        { title: 'Foundational literacy', text: 'Reading, writing and communicating with confidence.', icon: 'BookOpen' },
        { title: 'Community-based learning', text: 'Learning spaces rooted in the community.', icon: 'UsersRound' },
        { title: 'Educational support', text: 'Materials and help that keep learners going.', icon: 'Package' },
        { title: 'Mentorship', text: 'Encouragement from people who believe in learners.', icon: 'Compass' },
        { title: 'Skills development', text: 'Practical skills that open doors.', icon: 'BookOpenCheck' },
        { title: 'Pathways to further learning', text: 'Bridges to further education and vocational training.', icon: 'GraduationCap' },
        { title: 'Global Friendship Exchange', text: 'Connecting classrooms across the globe to build cross-cultural understanding and lifelong friendships.', icon: 'Globe' },
      ],
      whyTitle: 'Why literacy matters',
      whyItMatters:
        'Literacy is essential for accessing further education, acquiring vocational skills, securing employment and making informed life decisions. Strengthening it helps break cycles of poverty, promote equality and build confident, self-reliant communities.',
      belief: 'Education is the foundation of empowerment, social development and lasting transformation.',
      impact: impact('Learners enrolled', 'Learning groups running', 'Mentors engaged', 'Learners progressing'),
      gallery: [images.eduTeacherBoard, images.eduTeacherWriting],
    },
  ],

  programPage: {
    visionLabel: 'Our vision',
    focusLabel: 'Our focus',
    missionLabel: 'Our mission',
    beliefLabel: 'We believe',
    impactTitle: '{program} in numbers',
    galleryTitle: 'Photos from our programs',
    othersTitle: 'Other programs',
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
      'WorldSolution was founded in 2017 by a group of professionals who shared a vision of humanitarian development and community empowerment. Headquartered in Marka, Somalia, we have grown from a local initiative into an independent, registered non-profit with national and international reach.',
      'Our founders brought years of experience with international institutions and non-profit organizations. That shaped how we work today: lasting change comes from genuine partnerships and grassroots participation.',
    ],
    approachTitle: 'How we work',
    approachIntro:
      'We believe humanitarian relief and sustainable development should complement one another. We respond to immediate needs while creating pathways toward long-term recovery, resilience and independence.',
    steps: [
      { title: 'Respond', text: 'Food, water, shelter and health care when a crisis hits, delivered with respect.', icon: 'LifeBuoy' },
      { title: 'Recover', text: 'Restoring stability: rebuilding households, health and access to essential services.', icon: 'Sprout' },
      { title: 'Thrive', text: 'Skills, livelihoods and education that let communities shape their own futures.', icon: 'TrendingUp' },
    ],
    commitmentImage: images.farm,
    commitmentTitle: 'We don’t leave when the emergency ends',
    commitmentText:
      'We are committed to moving beyond temporary assistance toward lasting transformation. Meaningful development happens when communities are not only supported during difficult times, but also empowered to shape their own futures.',
    teamTitle: 'Our board',
    team: [
      person('Abdi Raghe', 'President'),
      person('Mwiza Raghe', 'Vice President'),
      person('Abdulkarem D. Jamal', 'Area Director'),
      person('Abdikeys Farah', 'Country Representative'),
      person('Ahmed Ali Yusuf', 'Project Manager'),
    ],
    accountabilityTitle: 'Reports and policies',
    accountabilityIntro: 'We promote transparency, responsibility and measurable impact. Our reports and policies are available to everyone.',
    documents: [
      { title: 'Annual Report', size: '', fileUrl: '', icon: 'FileText' },
      { title: 'Audited Financials', size: '', fileUrl: '', icon: 'FileText' },
      { title: 'Safeguarding Policy', size: '', fileUrl: '', icon: 'ShieldCheck' },
    ],
    ctaTitle: 'Work with us',
    ctaText: 'Give, volunteer or partner with us.',
  },

  getInvolved: {
    seoTitle: 'Get involved — donate, volunteer or partner',
    seoDescription: 'Give monthly or once, volunteer your skills, or partner with WorldSolution to help communities move from crisis to independence.',
    heroImage: images.relief,
    heroEyebrow: 'Get involved',
    heroTitle: 'Give, volunteer or partner with us',
    heroSubtitle: 'However you help, it goes toward getting families through a crisis and back on their feet.',
    donateTitle: 'Pledge a gift',
    donateText: 'Monthly gifts let us plan ahead. We can respond quickly in an emergency and keep training, farming, health and school programs running in between. Online card payment isn’t available yet: pledge your gift here and we’ll email you to arrange payment.',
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
    heroTitle: 'We are here to help',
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
    eligibilityText: '',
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
    heroTitle: 'Let’s talk',
    heroSubtitle: 'Questions, partnership ideas, media requests: write to us and a real person will reply.',
    detailsTitle: 'Get in touch',
    followTitle: 'Follow us',
  },

  privacy: {
    seoTitle: 'Privacy policy',
    seoDescription: 'What information WorldSolution collects through this website, why, who can see it and how to ask us to delete it.',
    heroTitle: 'Privacy policy',
    updated: 'Last updated: December 2026',
    intro: 'This page explains what information we collect through worldsolution.org, why we collect it and what you can ask us to do with it. If anything is unclear, email info@worldsolution.org.',
    sections: [
      {
        title: 'What you send us',
        text: 'When you fill in a form on this site we save what you type into it:\n• Pledge a gift: your name, email, the amount, how often and which program.\n• Volunteer: your name, email, phone (optional), skills, availability and message.\n• Partner with us: your organization, contact person, email, partnership type and message.\n• Ask for help: your name, how to reach you, where you are, the help you need and your message.\n• Contact: your name, email, subject and message.\n• Newsletter: your email address.\nWe do not take card or bank details on this website.',
      },
      {
        title: 'Why we use it',
        text: 'Only to reply to you and do what you asked: arrange your gift, follow up on your volunteer or partnership offer, help you, answer your message or send you occasional updates. We never sell your information or share it for advertising.',
      },
      {
        title: 'Requests for help',
        text: 'If you ask us for help, your request is seen only by the WorldSolution staff who handle it. We may need to share details with a trusted partner organization to get you the right support, and we will ask you first.',
      },
      {
        title: 'Website statistics',
        text: 'We count visits so we know which pages are useful. We do not use cookies for this and do not store your IP address or browser details. We record the page, a random visit number (your browser forgets it when you close the tab), and on your first page the site that linked you here, any campaign tag in the link, your device type (phone, tablet or computer) and your time zone. When you send a form, we also note which form it was. If your browser sends a “Do Not Track” or “Global Privacy Control” signal, we record no statistics for your visit.',
      },
      {
        title: 'Other services on this site',
        text: 'The map on the Contact page is provided by Google Maps. When it loads, your browser connects to Google, which has its own privacy policy. Form answers and statistics are stored in our database, hosted by Supabase.',
      },
      {
        title: 'Your choices',
        text: 'You can ask us to show you, correct or delete the information you sent us at any time by emailing info@worldsolution.org. You can leave the newsletter at any time by emailing us the same way.',
      },
    ],
  },

  notFound: {
    heroImage: images.landscape,
    heroEyebrow: '404 · Page not found',
    heroTitle: 'We couldn’t find that page',
    heroSubtitle: 'The page you’re looking for may have moved. Let’s get you back on the road.',
  },
}

export type Content = typeof defaults
export type ContentKey = keyof Content
