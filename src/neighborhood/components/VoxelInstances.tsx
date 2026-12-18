import { useLayoutEffect, useRef } from 'react'
import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three'
import type { VoxelSpec } from '../voxels'

type VoxelInstancesProps = {
  voxels: readonly VoxelSpec[]
  lit: boolean
}

export function VoxelInstances({ voxels, lit }: VoxelInstancesProps) {
  const meshRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const matrix = new Matrix4()
    const rotation = new Quaternion()
    voxels.forEach((voxel, index) => {
      matrix.compose(new Vector3(...voxel.position), rotation, new Vector3(...voxel.size))
      mesh.setMatrixAt(index, matrix)
      mesh.setColorAt(index, new Color(voxel.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [voxels])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, voxels.length]}>
      <boxGeometry args={[1, 1, 1]} />
      {lit ? <meshStandardMaterial flatShading /> : <meshBasicMaterial />}
    </instancedMesh>
  )
}
