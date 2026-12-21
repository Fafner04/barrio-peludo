/** Pixels with alpha below this are treated as transparent and ignored. */
const ALPHA_THRESHOLD = 128
/** Bits dropped per channel when grouping similar colors (16 levels per channel). */
const BUCKET_SHIFT = 4
/** A third color is only proposed when it covers at least this share of the visible pixels. */
const MIN_THIRD_SHARE = 0.05

type Bucket = { count: number; red: number; green: number; blue: number }

/**
 * Groups RGBA pixels into similar colors and returns the dominant ones as #rrggbb,
 * most present first. Returns the top two groups, plus a third when it is
 * significant. An image with fewer visible color groups returns fewer colors.
 */
export function groupDominantColors(pixels: ArrayLike<number>, maxColors = 3): string[] {
  const buckets = new Map<number, Bucket>()
  let visible = 0

  for (let index = 0; index + 3 < pixels.length; index += 4) {
    if (pixels[index + 3] < ALPHA_THRESHOLD) continue
    const red = pixels[index]
    const green = pixels[index + 1]
    const blue = pixels[index + 2]
    const key =
      ((red >> BUCKET_SHIFT) << (2 * (8 - BUCKET_SHIFT))) |
      ((green >> BUCKET_SHIFT) << (8 - BUCKET_SHIFT)) |
      (blue >> BUCKET_SHIFT)
    const bucket = buckets.get(key) ?? { count: 0, red: 0, green: 0, blue: 0 }
    bucket.count++
    bucket.red += red
    bucket.green += green
    bucket.blue += blue
    buckets.set(key, bucket)
    visible++
  }

  const ranked = [...buckets.values()].sort((a, b) => b.count - a.count)
  return ranked
    .filter((bucket, rank) => rank < 2 || bucket.count / visible >= MIN_THIRD_SHARE)
    .slice(0, maxColors)
    .map((bucket) => toHex(bucket.red / bucket.count, bucket.green / bucket.count, bucket.blue / bucket.count))
}

function toHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
}
