import sharp from 'sharp'
import { existsSync } from 'node:fs'
const [src, out] = [process.argv[2], process.argv[3]]
// crops (left, top, width, height) remove white borders / screenshot UI; polish = gentle levels, colour and clarity
// Run once per source folder: images/pages-images, images/New Images (photos shared by WorldSolution's president) and the owner's Downloads folder (story photo).
const wa = (t) => `WhatsApp Image 2026-12-24 at ${t}.jpeg`
const jobs = [
  ['image-1.jpeg', 'youth-mechanics', { left: 0, top: 46, width: 1080, height: 703 }],
  [wa('18.11.11 (1)'), 'edu-girls-class', null, true],
  [wa('18.11.11'), 'edu-teacher-board', null, true],
  [wa('18.09.27'), 'edu-teacher-writing', null, true],
  [wa('18.00.03'), 'agri-earthworks', { left: 0, top: 30, width: 1080, height: 720 }, true],
  [wa('18.00.02 (1)'), 'agri-poultry', null, true],
  [wa('18.08.02'), 'agri-livestock', null, true], // no longer in defaults, but admin-saved content still links to it
  // Raghe's picks for main photos (Dec 2026); enlarged once with lanczos, which looks smoother than the browser stretching a small file.
  ['agriculture page.jpeg', 'agri-calf-hero', { left: 0, top: 190, width: 810, height: 770 }, true, 1200],
  ['Humanitarian page.jpeg', 'relief-distribution', null, true, 1600],
  // The site owner asked to hide the "UAE AID" print and flags on the aid boxes but keep the boxes: each label is painted plain.
  ['mission.jpeg', 'mission-women-aid', null, true, 1600, [
    { points: '126,391 190,389 196,428 165,441 136,449 130,447', from: '#a4a9b2', to: '#9a9fa8' },
    { points: '220,448 259,465 268,545 262,547 226,520 221,480', from: '#7a7f88', to: '#5e6168' },
    { points: '872,301 895,300 895,333 889,336 876,324 873,312', from: '#8e98a8', to: '#6c7280' },
  ]],
  // Home story photo, shared by the site owner (Downloads/new-story-image.jpeg); already colour-graded, so not polished again.
  ['new-story-image.jpeg', 'story-market-woman', null, false, 1600],
  [wa('18.46.42'), 'health-doctor-child', null, true, 900], // only 447 px: enlarged once here so browsers don't stretch it further
  // Not used: a selfie (18.00.02), and a low-resolution photo that looks like a news-agency image (19.44.12).
  // image-2 (maize) and image-3 (doctor) excluded until rights are confirmed.
  // image-4 (classroom) intentionally excluded: it carries Alamy watermarks and is not licensed.
  // Photos of identifiable people from the old site are excluded at WorldSolution's request.
]
for (const [f, name, crop, polish, enlargeTo, covers] of jobs) {
  if (!existsSync(`${src}/${f}`)) { console.log('skip (not in source folder):', f); continue }
  let img = sharp(`${src}/${f}`)
  if (covers) {
    // Paint over printed labels (polygons in source-pixel coordinates), with light grain and softened edges so it doesn't look pasted on.
    const { width, height } = await img.metadata()
    const shapes = covers.map((c, i) => {
      const ys = c.points.split(' ').map((p) => +p.split(',')[1])
      return `<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${Math.min(...ys)}" x2="0" y2="${Math.max(...ys)}"><stop offset="0" stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient><polygon points="${c.points}" fill="url(#g${i})" filter="url(#soft)"/>`
    })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><filter id="soft"><feTurbulence type="fractalNoise" baseFrequency="0.8" seed="3"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.12 0"/><feComposite in2="SourceGraphic" operator="in" result="grain"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge><feGaussianBlur stdDeviation="0.8"/></filter>${shapes.join('')}</svg>`
    img = sharp(await img.composite([{ input: Buffer.from(svg) }]).png().toBuffer()) // lossless, so the photo isn't JPEG-compressed twice
  }
  if (crop) img = img.extract(crop)
  if (polish) img = img.normalise({ lower: 0.5, upper: 99.5 }).modulate({ brightness: 1.03, saturation: 1.1 }).linear(1.05, -6).sharpen({ sigma: 0.5 })
  for (const w of [800, 1600]) {
    const info = await img.clone().resize(enlargeTo ? { width: Math.min(w, enlargeTo), kernel: 'lanczos3' } : { width: w, withoutEnlargement: true }).webp(polish ? { quality: w === 800 ? 66 : 62, effort: 6 } : { quality: 78 }).toFile(`${out}/${name}-${w}.webp`)
    console.log(name, w, info.width, info.height)
  }
  // Link-preview image: WhatsApp shows no WebP previews, so a 1200x630 (1.91:1) JPG.
  await img.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}/${name}-share.jpg`)
}
