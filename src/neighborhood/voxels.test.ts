import { describe, expect, it } from 'vitest'
import { ISLAND_HALF_EXTENT } from './layout'
import { LOTS } from './lots'
import { houseVoxels, neighborhoodVoxels } from './voxels'

describe('houseVoxels', () => {
  it('builds a house with a roof in the given color and glowing windows', () => {
    const house = houseVoxels('#123456')
    expect(house.filter((voxel) => voxel.color === '#123456').length).toBeGreaterThan(1)
    expect(house.filter((voxel) => voxel.glow).length).toBeGreaterThan(0)
  })
})

describe('neighborhoodVoxels', () => {
  const voxels = neighborhoodVoxels()

  it('includes the roof color of every occupied lot', () => {
    for (const lot of LOTS) {
      if (lot.kind !== 'occupied') continue
      expect(voxels.some((voxel) => voxel.color === lot.roofColor)).toBe(true)
    }
  })

  it('keeps every voxel on top of the island', () => {
    for (const { position, size } of voxels) {
      expect(Math.abs(position[0]) + size[0] / 2).toBeLessThanOrEqual(ISLAND_HALF_EXTENT + 1e-9)
      expect(Math.abs(position[2]) + size[2] / 2).toBeLessThanOrEqual(ISLAND_HALF_EXTENT + 1e-9)
    }
  })
})
