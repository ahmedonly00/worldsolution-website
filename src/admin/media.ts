import { getSupabase } from '@/lib/supabase'

const BUCKET = 'site-media'
const MAX_SIDE = 2000

export type UploadedImage = { src: string; alt: string; width: number; height: number }

/** Shrinks photos to at most 2000px and WebP before upload; GIFs are uploaded as they are (to keep animation). */
async function prepare(file: File): Promise<{ blob: Blob; ext: string; width: number; height: number }> {
  if (file.type === 'image/gif') {
    const { width, height } = await dimensions(URL.createObjectURL(file))
    return { blob: file, ext: 'gif', width, height }
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.82))
  if (!blob) throw new Error('This browser could not process the photo. Try a JPG or PNG.')
  return { blob, ext: 'webp', width, height }
}

const dimensions = (url: string) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth || 1600, height: img.naturalHeight || 1067 })
    img.onerror = () => reject(new Error('Could not read the image.'))
    img.src = url
  })

async function put(path: string, body: Blob, contentType: string) {
  const sb = await getSupabase()
  const { error } = await sb.storage.from(BUCKET).upload(path, body, { contentType, cacheControl: '31536000', upsert: false })
  if (error) throw new Error(error.message)
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

export async function uploadImage(file: File, alt: string): Promise<UploadedImage> {
  // SVG can carry scripts, so it's not accepted; logos work fine as PNG or WebP.
  if (!/^image\/(jpeg|png|webp|avif|gif|heic|heif)$/.test(file.type)) throw new Error('Please choose a JPG, PNG, WebP or GIF image.')
  const { blob, ext, width, height } = await prepare(file)
  const src = await put(`images/${crypto.randomUUID()}.${ext}`, blob, `image/${ext}`)
  return { src, alt, width, height }
}

export async function uploadFile(file: File): Promise<string> {
  if (file.type !== 'application/pdf') throw new Error('Please choose a PDF file.')
  if (file.size > 20 * 1024 * 1024) throw new Error('The file is larger than 20 MB.')
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').slice(-80)
  return put(`files/${crypto.randomUUID()}-${safe}`, file, 'application/pdf')
}

/** "1.2 MB" for a document's size label. */
export const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
