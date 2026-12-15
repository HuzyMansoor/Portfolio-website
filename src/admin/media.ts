// Client-side media prep: image compression, type detection, limits, video posters.

export const MB = 1024 * 1024
export const VIDEO_LIMIT = 50 * MB // Supabase Free plan upload ceiling (also set on the bucket)
export const MODEL_WARN = 25 * MB

export type Kind = 'image' | 'video' | 'model' | 'unsupported'

export function kindOf(file: File): Kind {
  const name = file.name.toLowerCase()
  if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/.test(name)) return 'image'
  if (file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/.test(name)) return 'video'
  if (name.endsWith('.glb') || name.endsWith('.stl')) return 'model'
  return 'unsupported'
}

export const fmtSize = (bytes: number) => (bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

async function decode(file: Blob): Promise<CanvasImageSource & { width: number; height: number }> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    // Older Safari: fall back to an <img> element.
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return Object.assign(img, { width: img.naturalWidth, height: img.naturalHeight })
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

/**
 * Resize to max 2000px on the long side and re-encode as WebP (JPEG where the browser
 * can't encode WebP, e.g. some Safari versions). GIFs and SVGs are left untouched.
 */
export async function compressImage(file: File, maxSide = 2000): Promise<{ blob: Blob; ext: string }> {
  if (file.type === 'image/gif') return { blob: file, ext: 'gif' }
  if (file.type === 'image/svg+xml') return { blob: file, ext: 'svg' }
  let src
  try {
    src = await decode(file)
  } catch {
    throw new Error(
      `Can't read "${file.name}" in this browser. If it's a HEIC photo, set iPhone Settings › Camera › Formats to "Most Compatible", or export it as JPEG.`,
    )
  }
  const scale = Math.min(1, maxSide / Math.max(src.width, src.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(src.width * scale)
  canvas.height = Math.round(src.height * scale)
  canvas.getContext('2d')!.drawImage(src, 0, 0, canvas.width, canvas.height)
  if ('close' in src && typeof src.close === 'function') src.close()

  const webp = await canvasToBlob(canvas, 'image/webp', 0.82)
  if (webp && webp.type === 'image/webp') return { blob: webp, ext: 'webp' }
  const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.85)
  if (!jpeg) throw new Error(`Couldn't compress "${file.name}".`)
  return { blob: jpeg, ext: 'jpg' }
}

/** Grabs a frame from a video file as a poster image (WebP/JPEG). Null if the browser can't decode it. */
export async function videoPoster(file: File): Promise<Blob | null> {
  const url = URL.createObjectURL(file)
  try {
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.src = url
    await new Promise<void>((res, rej) => {
      v.onloadeddata = () => res()
      v.onerror = () => rej(new Error('decode'))
      setTimeout(() => rej(new Error('timeout')), 8000)
    })
    v.currentTime = Math.min(0.5, (v.duration || 1) / 2)
    await new Promise<void>((res) => { v.onseeked = () => res(); setTimeout(res, 3000) })
    if (!v.videoWidth) return null
    const scale = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(v.videoWidth * scale)
    c.height = Math.round(v.videoHeight * scale)
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
    return (await canvasToBlob(c, 'image/webp', 0.8)) ?? (await canvasToBlob(c, 'image/jpeg', 0.85))
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const extOf = (file: File) => (file.name.split('.').pop() ?? 'bin').toLowerCase()

/** Content type to send for a file (browsers often report .glb as empty). */
export function contentType(file: File): string {
  const ext = extOf(file)
  if (ext === 'glb') return 'model/gltf-binary'
  if (ext === 'mov') return 'video/quicktime'
  return file.type || 'application/octet-stream'
}
