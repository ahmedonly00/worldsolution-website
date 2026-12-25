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


  classroom: { ...local('edu-girls-class', 'Girls in headscarves write in their exercise books at wooden desks during a literacy class.', 1080, 720), position: 'center 40%' },
  eduTeacherBoard: { ...local('edu-teacher-board', 'A teacher in a purple hijab points to Somali letters on a chalkboard headed “Af-Soomaali” in a classroom with corrugated-iron walls.', 1080, 720), position: '38% center' },
  eduTeacherWriting: local('edu-teacher-writing', 'A teacher in a purple hijab writes on a chalkboard during a Somali-language lesson.', 1080, 720),
  // CC0 public domain: AMISOM Photo / Tobin Jones, Sheikh Zayed hospital, Mogadishu (commons.wikimedia.org, file 20569529636).
  clinic: { ...local('health-nurse', 'A smiling Somali nurse in a hijab, hair net and blue coat at a hospital ward in Mogadishu.', 1600, 1067), position: 'center 35%' },
  healthDoctorChild: local('health-doctor-child', 'A doctor in a white coat listens to a toddler’s chest with a stethoscope while the child’s mother sits beside them on a hospital bed.', 900, 900),
  agriCalf: { ...local('agri-calf-hero', 'Young people gather around a brown calf on the grass, resting their hands on its back.', 1200, 1141), position: 'center 30%' },
  reliefDistribution: { ...local('relief-distribution', 'A man in a blue shirt bends to put a sack of food into a woman’s basket as women in long headscarves wait their turn.', 1600, 901), position: 'center 35%' },
  missionDistribution: { ...local('mission-women-aid', 'Women in colourful headscarves sit on the ground beside sacks and boxes of aid during a distribution in a walled compound.', 1600, 899), position: '30% center' },
  storyMarketWoman: { ...local('story-market-woman', 'A woman in a green patterned headscarf sits at her market stall behind tomatoes, bananas, cabbages and carrots.', 1600, 1027), position: '72% center' },
  agriEarthworks: local('agri-earthworks', 'An excavator moves red earth at a muddy dig site beside green fields.', 1080, 720),
  agriPoultry: { ...local('agri-poultry', 'Brown hens feed on a bundle of fresh greens hung inside a mud-brick coop.', 810, 1080), position: 'center 70%' },
  // TODO: replace with WorldSolution photo (temporary Unsplash photo by Lisa-Marie Theck)
  landscape: stock('landscape', 'A red dirt road winds past banana trees toward a green hillside dotted with houses.'),
} satisfies Record<string, Img>
