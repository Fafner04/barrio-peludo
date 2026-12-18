import { describe, expect, it } from 'vitest'
import { LOTS, lotCenter } from './lots'

describe('LOTS', () => {
  it('lays out nine lots on a 3x3 grid with one lot per cell', () => {
    expect(LOTS).toHaveLength(9)
    const cells = new Set(LOTS.map((lot) => `${lot.col},${lot.row}`))
    expect(cells.size).toBe(9)
    for (const lot of LOTS) {
      expect(lot.col).toBeGreaterThanOrEqual(0)
      expect(lot.col).toBeLessThan(3)
      expect(lot.row).toBeGreaterThanOrEqual(0)
      expect(lot.row).toBeLessThan(3)
    }
  })

  it('has six occupied lots, each with a unique pet name and roof color', () => {
    const occupied = LOTS.filter((lot) => lot.kind === 'occupied')
    expect(occupied).toHaveLength(6)
    expect(occupied.map((lot) => lot.petName).sort()).toEqual(
      ['Canela', 'Copito', 'Luna', 'Michi', 'Rocky', 'Toby'],
    )
    expect(new Set(occupied.map((lot) => lot.roofColor)).size).toBe(6)
  })

  it('has three free lots', () => {
    expect(LOTS.filter((lot) => lot.kind === 'free')).toHaveLength(3)
  })
})

describe('lotCenter', () => {
  it('places the middle cell at the world origin', () => {
    expect(lotCenter({ col: 1, row: 1 })).toEqual([0, 0, 0])
  })

  it('separates neighboring lots by the lot size plus one street', () => {
    const [x0, , z0] = lotCenter({ col: 0, row: 0 })
    const [x1, , z1] = lotCenter({ col: 1, row: 2 })
    expect(x1 - x0).toBeCloseTo(5.5)
    expect(z1 - z0).toBeCloseTo(11)
  })
})
