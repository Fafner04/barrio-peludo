import { groupDominantColors } from './colors'
import { centerSquareCrop } from './crop'

export { groupDominantColors } from './colors'
export { centerSquareCrop, MAX_PHOTO_SIZE } from './crop'

export const READ_ERROR_MESSAGE = 'No pudimos leer esa foto'

/** Longest side used to sample colors: enough detail, cheap to scan. */
const COLOR_SAMPLE_SIZE = 128
const WEBP_QUALITY = 0.9

async function readImage(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file)
  } catch {
    throw new Error(READ_ERROR_MESSAGE)
  }
}

function context2d(canvas: OffscreenCanvas): OffscreenCanvasRenderingContext2D {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is not available')
  return context
}

/**
 * Turns a JPEG, PNG or WebP photo into a centered square WebP of at most 512x512.
 * Re-encoding through a canvas drops EXIF (GPS included) and any other metadata.
 */
export async function processPetPhoto(file: Blob): Promise<Blob> {
  const image = await readImage(file)
  try {
    const crop = centerSquareCrop(image.width, image.height)
    const canvas = new OffscreenCanvas(crop.outputSize, crop.outputSize)
    const context = context2d(canvas)
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, crop.sx, crop.sy, crop.size, crop.size, 0, 0, crop.outputSize, crop.outputSize)
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: WEBP_QUALITY })
    if (blob.type !== 'image/webp') throw new Error('This browser cannot encode WebP images')
    return blob
  } finally {
    image.close()
  }
}

/** Returns 2 to 3 dominant colors of the photo as #rrggbb, most present first, ignoring transparent pixels. */
export async function dominantColors(file: Blob): Promise<string[]> {
  const image = await readImage(file)
  try {
    const scale = Math.min(1, COLOR_SAMPLE_SIZE / Math.max(image.width, image.height))
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))
    const canvas = new OffscreenCanvas(width, height)
    const context = context2d(canvas)
    // Nearest-neighbor sampling avoids inventing blended colors at edges.
    context.imageSmoothingEnabled = false
    context.drawImage(image, 0, 0, width, height)
    return groupDominantColors(context.getImageData(0, 0, width, height).data)
  } finally {
    image.close()
  }
}
