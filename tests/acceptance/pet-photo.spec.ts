import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

// Issue #11: pet photo processing in the browser (src/photo/index.ts).
// The module runs inside the real browser because canvas and WebP depend on it.

const MODULE_PATH = '/src/photo/index.ts'
const READ_ERROR = 'No pudimos leer esa foto'

type FixtureFile = { name: string; type: string; bytes: number[] }

type ProcessedPhoto = {
  type: string
  width: number
  height: number
  bytes: number[]
  corners: number[][]
}

type Outcome<T> = { ok: true; value: T } | { ok: false; message: string }

function fixture(name: string, type: string): FixtureFile {
  const path = fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url))
  return { name, type, bytes: Array.from(readFileSync(path)) }
}

async function openApp(page: Page): Promise<void> {
  await page.goto('/')
}

async function processPhoto(page: Page, file: FixtureFile): Promise<Outcome<ProcessedPhoto>> {
  return page.evaluate(
    async ({ modulePath, file }) => {
      type PhotoModule = { processPetPhoto: (input: Blob) => Promise<Blob> }
      const photo = (await import(/* @vite-ignore */ modulePath)) as PhotoModule
      const input = new File([new Uint8Array(file.bytes)], file.name, { type: file.type })
      try {
        const blob = await photo.processPetPhoto(input)
        const bitmap = await createImageBitmap(blob)
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
        const context = canvas.getContext('2d')
        if (!context) throw new Error('No 2d context to inspect the result')
        context.drawImage(bitmap, 0, 0)
        const inset = 4
        const points = [
          [inset, inset],
          [bitmap.width - 1 - inset, inset],
          [inset, bitmap.height - 1 - inset],
          [bitmap.width - 1 - inset, bitmap.height - 1 - inset],
        ]
        const corners = points.map(([x, y]) => Array.from(context.getImageData(x, y, 1, 1).data))
        return {
          ok: true as const,
          value: {
            type: blob.type,
            width: bitmap.width,
            height: bitmap.height,
            bytes: Array.from(new Uint8Array(await blob.arrayBuffer())),
            corners,
          },
        }
      } catch (error) {
        return { ok: false as const, message: error instanceof Error ? error.message : String(error) }
      }
    },
    { modulePath: MODULE_PATH, file },
  )
}

async function dominantColorsOf(page: Page, file: FixtureFile): Promise<Outcome<string[]>> {
  return page.evaluate(
    async ({ modulePath, file }) => {
      type PhotoModule = { dominantColors: (input: Blob) => Promise<string[]> }
      const photo = (await import(/* @vite-ignore */ modulePath)) as PhotoModule
      const input = new File([new Uint8Array(file.bytes)], file.name, { type: file.type })
      try {
        return { ok: true as const, value: await photo.dominantColors(input) }
      } catch (error) {
        return { ok: false as const, message: error instanceof Error ? error.message : String(error) }
      }
    },
    { modulePath: MODULE_PATH, file },
  )
}

function containsAscii(bytes: number[], text: string): boolean {
  const needle = Array.from(text, (char) => char.charCodeAt(0))
  for (let start = 0; start <= bytes.length - needle.length; start++) {
    if (needle.every((code, offset) => bytes[start + offset] === code)) return true
  }
  return false
}

function riffChunkIds(bytes: number[]): string[] {
  const ids: string[] = []
  let offset = 12
  while (offset + 8 <= bytes.length) {
    ids.push(String.fromCharCode(...bytes.slice(offset, offset + 4)))
    const size = bytes[offset + 4] | (bytes[offset + 5] << 8) | (bytes[offset + 6] << 16) | (bytes[offset + 7] << 24)
    offset += 8 + size + (size % 2)
  }
  return ids
}

function channels(hex: string): [number, number, number] {
  expect(hex).toMatch(/^#[0-9a-f]{6}$/)
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [number, number, number]
}

function isCloseTo(hex: string, target: [number, number, number]): boolean {
  const [red, , blue] = channels(hex)
  return Math.abs(red - target[0]) < 20 && Math.abs(blue - target[2]) < 20
}

test.describe('pet photo processing', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page)
  })

  test('criterion 1: a 1200x800 JPEG with GPS EXIF becomes a 512x512 WebP without EXIF or GPS', async ({ page }) => {
    const photo = fixture('pet-gps-1200x800.jpg', 'image/jpeg')
    expect(containsAscii(photo.bytes, 'Exif'), 'fixture must carry EXIF').toBe(true)
    expect(containsAscii(photo.bytes, 'GPS'), 'fixture must carry GPS data').toBe(true)

    const outcome = await processPhoto(page, photo)
    if (!outcome.ok) throw new Error(`processPetPhoto rejected: ${outcome.message}`)
    const result = outcome.value

    expect(result.type).toBe('image/webp')
    expect(String.fromCharCode(...result.bytes.slice(0, 4))).toBe('RIFF')
    expect(String.fromCharCode(...result.bytes.slice(8, 12))).toBe('WEBP')
    expect({ width: result.width, height: result.height }).toEqual({ width: 512, height: 512 })

    const chunks = riffChunkIds(result.bytes)
    expect(chunks).not.toContain('EXIF')
    expect(chunks).not.toContain('XMP ')
    expect(containsAscii(result.bytes, 'EXIF')).toBe(false)
    expect(containsAscii(result.bytes, 'Exif')).toBe(false)
    expect(containsAscii(result.bytes, 'GPS')).toBe(false)
  })

  test('criterion 1: the square is cropped from the center of the photo', async ({ page }) => {
    // The fixture has green 200px bands on both sides and an orange center square.
    const outcome = await processPhoto(page, fixture('pet-gps-1200x800.jpg', 'image/jpeg'))
    if (!outcome.ok) throw new Error(`processPetPhoto rejected: ${outcome.message}`)

    for (const [red, green] of outcome.value.corners) {
      expect(red, 'corner should be orange, not the green side band').toBeGreaterThan(180)
      expect(green).toBeLessThan(190)
    }
  })

  test('criterion 2: a 300x200 image becomes a 200x200 square and is not enlarged', async ({ page }) => {
    // The fixture has magenta 50px bands on both sides and a cyan center square.
    const outcome = await processPhoto(page, fixture('pet-300x200.png', 'image/png'))
    if (!outcome.ok) throw new Error(`processPetPhoto rejected: ${outcome.message}`)
    const result = outcome.value

    expect(result.type).toBe('image/webp')
    expect({ width: result.width, height: result.height }).toEqual({ width: 200, height: 200 })
    for (const [red, green, blue] of result.corners) {
      expect(red, 'corner should be cyan, not the magenta side band').toBeLessThan(60)
      expect(green).toBeGreaterThan(200)
      expect(blue).toBeGreaterThan(200)
    }
  })

  test('criterion 3: a half red, half blue PNG gives red and blue as dominant colors', async ({ page }) => {
    const outcome = await dominantColorsOf(page, fixture('red-blue-halves.png', 'image/png'))
    if (!outcome.ok) throw new Error(`dominantColors rejected: ${outcome.message}`)
    const colors = outcome.value

    expect(colors).toHaveLength(2)
    for (const color of colors) expect(color).toMatch(/^#[0-9a-f]{6}$/)
    expect(colors.some((color) => isCloseTo(color, [255, 0, 0])), `red missing in ${colors.join(', ')}`).toBe(true)
    expect(colors.some((color) => isCloseTo(color, [0, 0, 255])), `blue missing in ${colors.join(', ')}`).toBe(true)
  })

  test('criterion 4: a text file renamed to .jpg is rejected by processPetPhoto', async ({ page }) => {
    const outcome = await processPhoto(page, fixture('not-a-photo.jpg', 'image/jpeg'))
    expect(outcome).toEqual({ ok: false, message: READ_ERROR })
  })

  test('criterion 4: a text file renamed to .jpg is rejected by dominantColors', async ({ page }) => {
    const outcome = await dominantColorsOf(page, fixture('not-a-photo.jpg', 'image/jpeg'))
    expect(outcome).toEqual({ ok: false, message: READ_ERROR })
  })
})
