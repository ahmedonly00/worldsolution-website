export type Img = {
  src: string
  srcSet?: string
  alt: string
  width: number
  height: number
  /** CSS object-position, to keep faces in frame when cropped (default: center). */
  position?: string
}

/** WorldSolution's own photos, optimised by scripts/optimize-images.mjs into /public/images. */
const local = (name: string, alt: string, width: number, height: number): Img => ({
  src: `/images/${name}-1600.webp`,
  srcSet: `/images/${name}-800.webp 800w, /images/${name}-1600.webp ${width}w`,
  alt,
  width,
  height,
})

/** Unsplash images are always cropped to 3:2 so their intrinsic size is known (no layout shift). */
const unsplash = (id: string, alt: string, width = 1600, height = 1067): Img => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&h=1067&q=70`,
  srcSet: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&h=533&q=70 800w, https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&h=1067&q=70 1600w`,
  alt,
  width,
  height,
})

// Not published (rights unconfirmed): maize-field and doctor-with-child photos. Add them back here,
// via scripts/optimize-images.mjs, once WorldSolution confirms it owns them.
export const images = {
  youth: local(
    'youth-mechanics',
    'Young trainees in blue overalls lean under the open bonnet of a car, working on the engine with their instructor in a vocational workshop.',
    1080,
    703,
  ),

  healthWorkshop: local(
    'health-workshop',
    'Four workshop participants, two men and two women in hijabs, stand in front of a training banner inside a corrugated-iron hall.',
    1080,
    720,
  ),
  friendshipExchange: local(
    'friendship-exchange',
    'Black-and-white photo of four smiling volunteers from the Global Friendship Exchange standing together in an office.',
    1440,
    921,
  ),

  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Michael Ali)
  relief: { ...unsplash('photo-1694286080811-e5e416f4fdb1', 'A smiling group of women in aprons and headscarves, one holding a toddler, stand together against an orange wall.'), position: 'center 30%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Andrew Itaga)
  water: unsplash('photo-1760873059715-7c7cfbe2a2c6', 'Children stand beside a concrete hand-pump well in a village of thatched round houses on a green hillside.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Kayla K)
  waterCarry: { ...unsplash('photo-1594058823798-2f15b332a414', 'A smiling woman in a colourful wrap carries a blue water bucket on her head.'), position: 'center 18%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Junior Samson)
  fishing: unsplash('photo-1653894644705-4dcec1db7c17', 'Men mend fishing nets beside a wooden boat on a sandy beach.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Emmanuel Ikwuegbu)
  classroom: unsplash('photo-1632215861513-130b66fe97f4', 'A young woman in a yellow T-shirt helps students reading booklets at their desks in a busy classroom.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Unsplash contributor)
  workshop: { ...unsplash('photo-1790943780822-9918073fe9f1', 'An experienced tailor guides a young woman as they work with patterned fabric at a sewing machine.'), position: 'center 25%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Francisco Venâncio)
  clinic: unsplash('photo-1536064479547-7ee40b74b807', 'A doctor in a white coat with a stethoscope takes notes while speaking with a young patient in a clinic.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Lesly Derksen)
  farm: unsplash('photo-1704646355754-ee810fa808f5', 'Farmers bend to plant seedlings in bright green paddies below dry hills.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Annie Spratt)
  community: unsplash('photo-1509099896299-af46ad97ff57', 'Women in bright head wraps and print dresses gather at an outdoor community meeting.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Lisa-Marie Theck)
  landscape: unsplash('photo-1794397769418-04b1316a921c', 'A red dirt road winds past banana trees toward a green hillside dotted with houses.'),
} satisfies Record<string, Img>
