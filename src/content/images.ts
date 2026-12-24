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

/** Temporary stock photos (Unsplash licence), downloaded and optimised into /public/images so they load
 * from this site instead of images.unsplash.com. Each also has a -share.jpg for link previews. */
const stock = (name: string, alt: string): Img => local(name, alt, 1600, 1067)

// Not published (rights unconfirmed): maize-field and doctor-with-child photos. Add them back here,
// via scripts/optimize-images.mjs, once WorldSolution confirms it owns them.
export const images = {
  youth: local(
    'youth-mechanics',
    'Young trainees in blue overalls lean under the open bonnet of a car, working on the engine with their instructor in a vocational workshop.',
    1080,
    703,
  ),


  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Michael Ali)
  relief: { ...stock('relief', 'A smiling group of women in aprons and headscarves, one holding a toddler, stand together against an orange wall.'), position: 'center 30%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Andrew Itaga)
  water: stock('water', 'Children stand beside a concrete hand-pump well in a village of thatched round houses on a green hillside.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Kayla K)
  waterCarry: { ...stock('water-carry', 'A smiling woman in a colourful wrap carries a blue water bucket on her head.'), position: 'center 18%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Junior Samson)
  fishing: stock('fishing', 'Men mend fishing nets beside a wooden boat on a sandy beach.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Emmanuel Ikwuegbu)
  classroom: stock('classroom', 'A young woman in a yellow T-shirt helps students reading booklets at their desks in a busy classroom.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Unsplash contributor)
  workshop: { ...stock('workshop', 'An experienced tailor guides a young woman as they work with patterned fabric at a sewing machine.'), position: 'center 25%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Francisco Venâncio)
  clinic: stock('clinic', 'A doctor in a white coat with a stethoscope takes notes while speaking with a young patient in a clinic.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Lesly Derksen)
  farm: stock('farm', 'Farmers bend to plant seedlings in bright green paddies below dry hills.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Annie Spratt)
  community: stock('community', 'Women in bright head wraps and print dresses gather at an outdoor community meeting.'),
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Lisa-Marie Theck)
  landscape: stock('landscape', 'A red dirt road winds past banana trees toward a green hillside dotted with houses.'),
} satisfies Record<string, Img>
