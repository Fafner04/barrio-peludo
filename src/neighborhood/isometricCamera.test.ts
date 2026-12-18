import { describe, expect, it } from 'vitest'
import { ISO_CAMERA_POSITION, gridToWorld } from './isometricCamera'

describe('ISO_CAMERA_POSITION', () => {
  it('sits at the same distance on every axis, which is what makes the view isometric', () => {
    const [x, y, z] = ISO_CAMERA_POSITION
    expect(x).toBeGreaterThan(0)
    expect(y).toBe(x)
    expect(z).toBe(x)
  })
})

describe('gridToWorld', () => {
  it('maps the origin cell to the world origin', () => {
    expect(gridToWorld(0, 0)).toEqual([0, 0, 0])
  })

  it('maps columns to the X axis and rows to the Z axis, scaled by tile size', () => {
    expect(gridToWorld(3, 5, 2)).toEqual([6, 0, 10])
  })

  it('defaults to a tile size of 1', () => {
    expect(gridToWorld(7, 7)).toEqual([7, 0, 7])
  })
})
