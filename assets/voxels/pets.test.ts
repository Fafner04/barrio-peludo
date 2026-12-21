import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type Voxel =
  | { p: [number, number, number]; zone: 'fur' }
  | { p: [number, number, number]; zone: 'fixed'; color: string }

type Pattern = {
  label: string
  colors: number
  secondary: number[]
  tertiary: number[]
  defaults: string[]
}

type PetTemplate = {
  id: string
  label: string
  size: [number, number, number]
  voxels: Voxel[]
  patterns: Record<string, Pattern>
}

const PET_IDS = ['dog', 'cat', 'rabbit', 'hamster']
const PATTERN_COLORS = { solid: 1, spots: 2, socks: 2, tricolor: 3 }
const SIZE = 16
const FUR_PREFIX = 'fur_'
const FUR_COLORS = ['white', 'cream', 'tan', 'ginger', 'brown', 'chocolate', 'gray', 'black']

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as T
}

const palette = readJson<Record<string, string>>('./palette.json')

describe('palette.json', () => {
  it('maps every key to a hex color', () => {
    expect(Object.keys(palette).length).toBeGreaterThan(0)
    for (const color of Object.values(palette)) expect(color).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('offers only realistic fur colors for the coat', () => {
    const fur = Object.keys(palette).filter((key) => key.startsWith(FUR_PREFIX))
    expect(fur.sort()).toEqual(FUR_COLORS.map((name) => FUR_PREFIX + name).sort())
  })
})

describe.each(PET_IDS)('pets/%s.json', (id) => {
  const pet = readJson<PetTemplate>(`./pets/${id}.json`)

  it('has the template structure', () => {
    expect(pet.id).toBe(id)
    expect(pet.label).toEqual(expect.any(String))
    expect(pet.size).toEqual([SIZE, SIZE, SIZE])
    expect(pet.voxels.length).toBeGreaterThan(0)
    expect(Object.keys(pet.patterns).sort()).toEqual(Object.keys(PATTERN_COLORS).sort())
  })

  it('keeps every voxel inside 16x16x16 with no overlaps', () => {
    const seen = new Set<string>()
    for (const { p } of pet.voxels) {
      for (const axis of p) {
        expect(Number.isInteger(axis)).toBe(true)
        expect(axis).toBeGreaterThanOrEqual(0)
        expect(axis).toBeLessThan(SIZE)
      }
      const key = p.join(',')
      expect(seen.has(key), `duplicate voxel at ${key}`).toBe(false)
      seen.add(key)
    }
  })

  it('uses only palette keys for fixed voxels', () => {
    for (const voxel of pet.voxels) {
      expect(['fur', 'fixed']).toContain(voxel.zone)
      if (voxel.zone !== 'fixed') continue
      expect(Object.keys(palette)).toContain(voxel.color)
      expect(voxel.color.startsWith(FUR_PREFIX)).toBe(false)
    }
  })

  it.each(Object.entries(PATTERN_COLORS))('pattern %s points only to fur voxels and fur colors', (name, colors) => {
    const pattern = pet.patterns[name]
    expect(pattern.label).toEqual(expect.any(String))
    expect(pattern.colors).toBe(colors)
    expect(pattern.secondary.length > 0).toBe(colors >= 2)
    expect(pattern.tertiary.length > 0).toBe(colors >= 3)

    const indices = [...pattern.secondary, ...pattern.tertiary]
    expect(new Set(indices).size).toBe(indices.length)
    for (const index of indices) {
      expect(Number.isInteger(index)).toBe(true)
      expect(pet.voxels[index]?.zone).toBe('fur')
    }
    expect(pattern.defaults).toHaveLength(colors)
    for (const key of pattern.defaults) {
      expect(key.startsWith(FUR_PREFIX)).toBe(true)
      expect(Object.keys(palette)).toContain(key)
    }

    const fur = pet.voxels.filter((voxel) => voxel.zone === 'fur').length
    expect(indices.length).toBeLessThan(fur)
  })
})
