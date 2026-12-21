export const MAX_PHOTO_SIZE = 512

export type SquareCrop = {
  /** Left edge of the square in the source image. */
  sx: number
  /** Top edge of the square in the source image. */
  sy: number
  /** Side of the square taken from the source image. */
  size: number
  /** Side of the exported square: never larger than the source square. */
  outputSize: number
}

/** Centered square crop of a width x height image, scaled down to at most maxSize. */
export function centerSquareCrop(width: number, height: number, maxSize = MAX_PHOTO_SIZE): SquareCrop {
  if (width <= 0 || height <= 0) throw new Error('Image dimensions must be positive')
  const size = Math.min(width, height)
  return {
    sx: Math.floor((width - size) / 2),
    sy: Math.floor((height - size) / 2),
    size,
    outputSize: Math.min(size, maxSize),
  }
}
