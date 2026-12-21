import { describe, expect, it } from 'vitest'
import { centerSquareCrop } from './crop'

describe('centerSquareCrop', () => {
  it('takes the centered square of a landscape image and scales it down to 512', () => {
    expect(centerSquareCrop(1200, 800)).toEqual({ sx: 200, sy: 0, size: 800, outputSize: 512 })
  })

  it('takes the centered square of a portrait image', () => {
    expect(centerSquareCrop(600, 1000)).toEqual({ sx: 0, sy: 200, size: 600, outputSize: 512 })
  })

  it('does not enlarge a square smaller than the maximum', () => {
    expect(centerSquareCrop(300, 200)).toEqual({ sx: 50, sy: 0, size: 200, outputSize: 200 })
  })

  it('keeps a square image as is when it fits', () => {
    expect(centerSquareCrop(512, 512)).toEqual({ sx: 0, sy: 0, size: 512, outputSize: 512 })
  })

  it('rounds the offset down when the difference is odd', () => {
    expect(centerSquareCrop(301, 200)).toEqual({ sx: 50, sy: 0, size: 200, outputSize: 200 })
  })

  it('accepts a custom maximum size', () => {
    expect(centerSquareCrop(1000, 1000, 256).outputSize).toBe(256)
  })

  it('rejects empty dimensions', () => {
    expect(() => centerSquareCrop(0, 100)).toThrow()
  })
})
