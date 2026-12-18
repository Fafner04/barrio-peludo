import type { Vec3 } from './isometricCamera'
import {
  ISLAND_DEPTH,
  ISLAND_HALF_EXTENT,
  STREETS_HALF_EXTENT,
  streetOffsets,
  treePositions,
} from './layout'
import { LOT_SIZE, LOTS, STREET_WIDTH, lotCenter } from './lots'

export type VoxelSpec = {
  position: Vec3
  size: Vec3
  color: string
  glow?: boolean
}

const GRASS_DEPTH = 0.4
const STREET_HEIGHT = 0.08
const PAD_HEIGHT = 0.1
const WALL_SIZE = 2.6
const WALL_HEIGHT = 1.8
const ROOF_STEPS = [3.1, 2.3, 1.5, 0.7]
const ROOF_STEP_HEIGHT = 0.4
const FACE_OFFSET = WALL_SIZE / 2 + 0.03
const WINDOW_COLOR = '#ffd966'
const WOOD_DARK = '#7a5230'

function offset(origin: Vec3, voxels: VoxelSpec[]): VoxelSpec[] {
  return voxels.map((voxel) => ({
    ...voxel,
    position: [
      voxel.position[0] + origin[0],
      voxel.position[1] + origin[1],
      voxel.position[2] + origin[2],
    ],
  }))
}

function lotPad(color: string): VoxelSpec {
  return { position: [0, PAD_HEIGHT / 2, 0], size: [LOT_SIZE, PAD_HEIGHT, LOT_SIZE], color }
}

export function islandVoxels(): VoxelSpec[] {
  const size = 2 * ISLAND_HALF_EXTENT
  const streetLength = 2 * STREETS_HALF_EXTENT + STREET_WIDTH
  const streets = streetOffsets().flatMap((line): VoxelSpec[] => [
    {
      position: [line, STREET_HEIGHT / 2, 0],
      size: [STREET_WIDTH, STREET_HEIGHT, streetLength],
      color: '#9a9ea3',
    },
    {
      position: [0, STREET_HEIGHT / 2, line],
      size: [streetLength, STREET_HEIGHT, STREET_WIDTH],
      color: '#9a9ea3',
    },
  ])
  return [
    { position: [0, -GRASS_DEPTH / 2, 0], size: [size, GRASS_DEPTH, size], color: '#6fbf4a' },
    {
      position: [0, -(GRASS_DEPTH + ISLAND_DEPTH) / 2, 0],
      size: [size - 0.2, ISLAND_DEPTH - GRASS_DEPTH, size - 0.2],
      color: '#8a5a35',
    },
    ...streets,
  ]
}

export function houseVoxels(roofColor: string): VoxelSpec[] {
  const roof = ROOF_STEPS.map(
    (width, step): VoxelSpec => ({
      position: [0, WALL_HEIGHT + ROOF_STEP_HEIGHT * (step + 0.5), 0],
      size: [width, ROOF_STEP_HEIGHT, width],
      color: roofColor,
    }),
  )
  const windowAt = (position: Vec3, size: Vec3): VoxelSpec => ({
    position,
    size,
    color: WINDOW_COLOR,
    glow: true,
  })
  return [
    lotPad('#86cf5f'),
    {
      position: [0, WALL_HEIGHT / 2, 0],
      size: [WALL_SIZE, WALL_HEIGHT, WALL_SIZE],
      color: '#f3e4c9',
    },
    ...roof,
    { position: [0.7, WALL_HEIGHT + 1.2, -0.6], size: [0.4, 0.9, 0.4], color: '#7d6a5b' },
    { position: [0, 0.5, FACE_OFFSET], size: [0.6, 1, 0.06], color: '#6b4226' },
    windowAt([-0.8, 1.1, FACE_OFFSET], [0.5, 0.5, 0.06]),
    windowAt([0.8, 1.1, FACE_OFFSET], [0.5, 0.5, 0.06]),
    windowAt([FACE_OFFSET, 1.1, -0.5], [0.06, 0.5, 0.5]),
    windowAt([FACE_OFFSET, 1.1, 0.5], [0.06, 0.5, 0.5]),
  ]
}

export function freeLotSignVoxels(): VoxelSpec[] {
  return [
    lotPad('#a7d67f'),
    { position: [0, 0.7, 0], size: [0.16, 1.3, 0.16], color: WOOD_DARK },
    { position: [0, 1.35, 0.1], size: [1.3, 0.65, 0.12], color: '#c48a4e' },
  ]
}

export function treeVoxels(): VoxelSpec[] {
  return [
    { position: [0, 0.4, 0], size: [0.3, 0.8, 0.3], color: WOOD_DARK },
    { position: [0, 1.3, 0], size: [1.2, 1, 1.2], color: '#3f8f3a' },
    { position: [0, 2.05, 0], size: [0.7, 0.5, 0.7], color: '#4fa848' },
  ]
}

export function neighborhoodVoxels(): VoxelSpec[] {
  const lots = LOTS.flatMap((lot) =>
    offset(
      lotCenter(lot),
      lot.kind === 'occupied' ? houseVoxels(lot.roofColor) : freeLotSignVoxels(),
    ),
  )
  const trees = treePositions().flatMap((position) => offset(position, treeVoxels()))
  return [...islandVoxels(), ...lots, ...trees]
}
