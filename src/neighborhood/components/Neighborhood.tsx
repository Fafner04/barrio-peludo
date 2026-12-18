import { memo } from 'react'
import { neighborhoodVoxels } from '../voxels'
import { VoxelInstances } from './VoxelInstances'

const VOXELS = neighborhoodVoxels()
const SOLID_VOXELS = VOXELS.filter((voxel) => !voxel.glow)
const GLOWING_VOXELS = VOXELS.filter((voxel) => voxel.glow)

export const Neighborhood = memo(function Neighborhood() {
  return (
    <group>
      <VoxelInstances voxels={SOLID_VOXELS} lit />
      <VoxelInstances voxels={GLOWING_VOXELS} lit={false} />
    </group>
  )
})
