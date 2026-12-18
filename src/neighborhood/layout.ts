import type { Vec3 } from './isometricCamera'
import { GRID_SIZE, LOT_SPACING, LOTS, STREET_WIDTH, lotCenter, type Lot } from './lots'

export const STREETS_HALF_EXTENT = (GRID_SIZE * LOT_SPACING) / 2
export const TREE_RING_DISTANCE = STREETS_HALF_EXTENT + STREET_WIDTH
export const ISLAND_HALF_EXTENT = TREE_RING_DISTANCE + 1.4
export const ISLAND_DEPTH = 2.2

const HOUSE_LABEL_HEIGHT = 4.2
const SIGN_LABEL_HEIGHT = 2.4
const TREE_SPACING = 2.6

export function labelAnchor(lot: Lot): Vec3 {
  const [x, , z] = lotCenter(lot)
  return [x, lot.kind === 'occupied' ? HOUSE_LABEL_HEIGHT : SIGN_LABEL_HEIGHT, z]
}

export function streetOffsets(): number[] {
  return Array.from({ length: GRID_SIZE + 1 }, (_, index) => (index - GRID_SIZE / 2) * LOT_SPACING)
}

export function treePositions(): Vec3[] {
  const count = Math.floor((2 * TREE_RING_DISTANCE) / TREE_SPACING)
  const step = (2 * TREE_RING_DISTANCE) / count
  const along = Array.from({ length: count }, (_, index) => -TREE_RING_DISTANCE + index * step)
  return along.flatMap((offset): Vec3[] => [
    [offset, 0, -TREE_RING_DISTANCE],
    [TREE_RING_DISTANCE, 0, offset],
    [-offset, 0, TREE_RING_DISTANCE],
    [-TREE_RING_DISTANCE, 0, -offset],
  ])
}

export function neighborhoodOutline(): Vec3[] {
  const half = ISLAND_HALF_EXTENT
  const corners: Vec3[] = [
    [half, 0, half],
    [half, 0, -half],
    [-half, 0, half],
    [-half, 0, -half],
  ]
  const bottom = corners.map(([x, , z]): Vec3 => [x, -ISLAND_DEPTH, z])
  return [...corners, ...bottom, ...LOTS.map(labelAnchor)]
}
