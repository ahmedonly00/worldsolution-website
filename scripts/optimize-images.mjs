import sharp from 'sharp'
const [src, out] = [process.argv[2], process.argv[3]]
// crops (left, top, width, height) remove white borders / screenshot UI
const jobs = [
  ['image-1.jpeg', 'youth-mechanics', { left: 0, top: 46, width: 1080, height: 703 }],
  // image-2 (maize) and image-3 (doctor) excluded until rights are confirmed.
  // image-4 (classroom) intentionally excluded: it carries Alamy watermarks and is not licensed.
]
for (const [f, name, crop] of jobs) {
  let img = sharp(`${src}/${f}`)
  if (crop) img = img.extract(crop)
  for (const w of [800, 1600]) {
    const info = await img.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${out}/${name}-${w}.webp`)
    console.log(name, w, info.width, info.height)
  }
}
