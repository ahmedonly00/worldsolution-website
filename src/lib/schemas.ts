import { z } from 'zod'

const name = z.string().trim().min(2, 'Please enter your name.').max(120)
const email = z.string().trim().email('Please enter a valid email address.').max(200)
const message = (min = 10) => z.string().trim().min(min, `Please write at least ${min} characters.`).max(4000)
const optionalPhone = z
  .string()
  .trim()
  .max(40)
  .refine((v) => v === '' || /^[+\d][\d\s().-]{5,}$/.test(v), 'Please enter a valid phone number.')

export const donationSchema = z
  .object({
    frequency: z.enum(['monthly', 'one-time']),
    preset: z.number().int().min(0).nullable(),
    custom: z.string().trim(),
    designation: z.string().min(1),
    name,
    email,
  })
  .refine((v) => v.preset !== null || (/^\d+(\.\d{1,2})?$/.test(v.custom) && Number(v.custom) >= 1), {
    path: ['custom'],
    message: 'Choose an amount or enter a custom amount of at least 1.',
  })

export const volunteerSchema = z.object({
  name,
  email,
  phone: optionalPhone,
  skills: z.array(z.string()).min(1, 'Choose at least one skill.'),
  availability: z.string().min(1, 'Please tell us your availability.'),
  message: z.string().trim().max(4000),
})

export const partnerSchema = z.object({
  organization: z.string().trim().min(2, 'Please enter your organization.').max(200),
  contactPerson: name,
  email,
  type: z.enum(['Funding', 'Technical', 'In-kind', 'Implementation'], { message: 'Choose a partnership type.' }),
  message: message(),
})

export const supportSchema = z.object({
  name,
  contact: z.string().trim().min(5, 'Please give a phone number or email so we can reach you.').max(200),
  location: z.string().trim().min(2, 'Please tell us where you are.').max(200),
  need: z.string().min(1, 'Please choose the kind of help you need.'),
  message: message(5),
})

export const contactSchema = z.object({
  name,
  email,
  subject: z.string().trim().min(2, 'Please add a subject.').max(200),
  message: message(),
})

export type DonationValues = z.infer<typeof donationSchema>
export type VolunteerValues = z.infer<typeof volunteerSchema>
export type PartnerValues = z.infer<typeof partnerSchema>
export type SupportValues = z.infer<typeof supportSchema>
export type ContactValues = z.infer<typeof contactSchema>
