import { useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { ISO_CAMERA_POSITION } from '../isometricCamera'
import { fromViewPlane, type ViewState } from '../view'

type CameraRigProps = {
  view: ViewState
}

export function CameraRig({ view }: CameraRigProps) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    invalidate()
  }, [invalidate, view.zoom, view.pan])

  useFrame(({ camera }) => {
    const [x, y, z] = fromViewPlane(view.pan)
    camera.position.set(ISO_CAMERA_POSITION[0] + x, ISO_CAMERA_POSITION[1] + y, ISO_CAMERA_POSITION[2] + z)
    camera.lookAt(x, y, z)
    camera.zoom = view.zoom
    camera.updateProjectionMatrix()
  })
  return null
}
