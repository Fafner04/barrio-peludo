import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo } from 'react'
import { VoxelInstances } from '../neighborhood/components/VoxelInstances'
import { ISO_CAMERA_POSITION } from '../neighborhood/isometricCamera'
import { activeColors, type CreatorState } from './creatorState'
import { petTemplate, petVoxels } from './templates'

/** World units that must fit in the shorter side of the preview. */
const FRAME_EXTENT = 24
const LOOK_AT_HEIGHT = 7

function PreviewCamera() {
  useFrame(({ camera, size }) => {
    const [x, y, z] = ISO_CAMERA_POSITION
    camera.position.set(x * 3, y * 3 + LOOK_AT_HEIGHT, z * 3)
    camera.lookAt(0, LOOK_AT_HEIGHT, 0)
    camera.zoom = Math.min(size.width, size.height) / FRAME_EXTENT
    camera.updateProjectionMatrix()
  })
  return null
}

/** Redraws the on-demand canvas after the voxel instances update. */
function RedrawOn({ value }: { value: unknown }) {
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, value])
  return null
}

type PetPreviewProps = {
  state: CreatorState
}

export function PetPreview({ state }: PetPreviewProps) {
  const voxels = useMemo(() => petVoxels(petTemplate(state.template), state), [state])
  const colors = activeColors(state)

  return (
    <div
      className="pet-preview"
      role="img"
      aria-label="Vista previa de la mascota"
      data-template={state.template}
      data-pattern={state.pattern}
      data-colors={colors.join(',')}
    >
      <Canvas frameloop="demand" orthographic camera={{ position: ISO_CAMERA_POSITION }}>
        <PreviewCamera />
        <ambientLight intensity={0.8} />
        <directionalLight position={[8, 14, 5]} intensity={1.3} />
        <VoxelInstances key={state.template} voxels={voxels} lit />
        <RedrawOn value={voxels} />
      </Canvas>
    </div>
  )
}
