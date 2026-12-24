import sharp from 'sharp'
import { existsSync } from 'node:fs'
const [src, out] = [process.argv[2], process.argv[3]]
// crops (left, top, width, height) remove white borders / screenshot UI; polish = gentle levels, colour and clarity
// Run once per source folder: images/pages-images and images/New Images (photos shared by WorldSolution's president).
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
  ['mission.jpeg', 'mission-distribution', null, true, 1600],
  [wa('18.46.42'), 'health-doctor-child', null, true, 900], // only 447 px: enlarged once here so browsers don't stretch it further
  // Not used: a selfie (18.00.02), and a low-resolution photo that looks like a news-agency image (19.44.12).
  // image-2 (maize) and image-3 (doctor) excluded until rights are confirmed.
  // image-4 (classroom) intentionally excluded: it carries Alamy watermarks and is not licensed.
  // Photos of identifiable people from the old site are excluded at WorldSolution's request.
]
for (const [f, name, crop, polish, enlargeTo] of jobs) {
  if (!existsSync(`${src}/${f}`)) { console.log('skip (not in source folder):', f); continue }
  let img = sharp(`${src}/${f}`)
  if (crop) img = img.extract(crop)
  if (polish) img = img.normalise({ lower: 0.5, upper: 99.5 }).modulate({ brightness: 1.03, saturation: 1.1 }).linear(1.05, -6).sharpen({ sigma: 0.5 })
  for (const w of [800, 1600]) {
    const info = await img.clone().resize(enlargeTo ? { width: Math.min(w, enlargeTo), kernel: 'lanczos3' } : { width: w, withoutEnlargement: true }).webp(polish ? { quality: w === 800 ? 66 : 62, effort: 6 } : { quality: 78 }).toFile(`${out}/${name}-${w}.webp`)
    console.log(name, w, info.width, info.height)
  }
  // Link-preview image: WhatsApp shows no WebP previews, so a 1200x630 (1.91:1) JPG.
  await img.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}/${name}-share.jpg`)
}
