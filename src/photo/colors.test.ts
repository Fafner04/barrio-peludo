import { describe, expect, it } from 'vitest'
import { groupDominantColors } from './colors'

type Rgba = [number, number, number, number]

function pixels(...runs: Array<[Rgba, number]>): Uint8ClampedArray {
  const data: number[] = []
  for (const [color, count] of runs) for (let i = 0; i < count; i++) data.push(...color)
  return new Uint8ClampedArray(data)
}

const RED: Rgba = [255, 0, 0, 255]
const BLUE: Rgba = [0, 0, 255, 255]
const GREEN: Rgba = [0, 255, 0, 255]
const WHITE: Rgba = [255, 255, 255, 255]

describe('groupDominantColors', () => {
  it('returns the colors as #rrggbb ordered from most to least present', () => {
    expect(groupDominantColors(pixels([BLUE, 30], [RED, 60], [GREEN, 10]))).toEqual(['#ff0000', '#0000ff', '#00ff00'])
  })

  it('returns two colors for a half red, half blue image', () => {
    expect(groupDominantColors(pixels([RED, 50], [BLUE, 50]))).toEqual(['#ff0000', '#0000ff'])
  })

  it('returns at most three colors', () => {
    const colors = groupDominantColors(pixels([RED, 40], [BLUE, 30], [GREEN, 20], [WHITE, 10]))
    expect(colors).toEqual(['#ff0000', '#0000ff', '#00ff00'])
  })

  it('drops a third color that covers too little of the image', () => {
    expect(groupDominantColors(pixels([RED, 60], [BLUE, 38], [GREEN, 2]))).toEqual(['#ff0000', '#0000ff'])
  })

  it('groups similar shades and returns their average', () => {
    const colors = groupDominantColors(pixels([[250, 0, 0, 255], 30], [[240, 0, 0, 255], 30], [BLUE, 40]))
    expect(colors).toEqual(['#f50000', '#0000ff'])
  })

  it('ignores transparent pixels', () => {
    const colors = groupDominantColors(pixels([[0, 255, 0, 0], 500], [RED, 50], [BLUE, 40]))
    expect(colors).toEqual(['#ff0000', '#0000ff'])
  })

  it('returns no colors when every pixel is transparent', () => {
    expect(groupDominantColors(pixels([[255, 0, 0, 0], 10]))).toEqual([])
  })
})
