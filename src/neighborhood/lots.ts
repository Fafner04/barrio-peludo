import type { Vec3 } from './isometricCamera'

export const GRID_SIZE = 3
export const LOT_SIZE = 4
export const STREET_WIDTH = 1.5
export const LOT_SPACING = LOT_SIZE + STREET_WIDTH

type GridCell = { col: number; row: number }

export type OccupiedLot = GridCell & {
  id: string
  kind: 'occupied'
  petName: string
  roofColor: string
}

export type FreeLot = GridCell & {
  id: string
  kind: 'free'
}

export type Lot = OccupiedLot | FreeLot

export const LOTS: readonly Lot[] = [
  { id: 'lot-0-0', col: 0, row: 0, kind: 'occupied', petName: 'Luna', roofColor: '#d9534f' },
  { id: 'lot-1-0', col: 1, row: 0, kind: 'free' },
  { id: 'lot-2-0', col: 2, row: 0, kind: 'occupied', petName: 'Copito', roofColor: '#5b8def' },
  { id: 'lot-0-1', col: 0, row: 1, kind: 'occupied', petName: 'Toby', roofColor: '#f0ad4e' },
  { id: 'lot-1-1', col: 1, row: 1, kind: 'occupied', petName: 'Rocky', roofColor: '#8e6cc9' },
  { id: 'lot-2-1', col: 2, row: 1, kind: 'free' },
  { id: 'lot-0-2', col: 0, row: 2, kind: 'free' },
  { id: 'lot-1-2', col: 1, row: 2, kind: 'occupied', petName: 'Michi', roofColor: '#3fae8c' },
  { id: 'lot-2-2', col: 2, row: 2, kind: 'occupied', petName: 'Canela', roofColor: '#c7703a' },
]

export function lotCenter({ col, row }: GridCell): Vec3 {
  const middle = (GRID_SIZE - 1) / 2
  return [(col - middle) * LOT_SPACING, 0, (row - middle) * LOT_SPACING]
}
