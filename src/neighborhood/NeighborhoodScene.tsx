import { Canvas } from '@react-three/fiber'
import { ISO_CAMERA_POSITION, ISO_CAMERA_ZOOM } from './isometricCamera'

export function NeighborhoodScene() {
  return (
    <Canvas
      orthographic
      camera={{ position: ISO_CAMERA_POSITION, zoom: ISO_CAMERA_ZOOM }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 7]} intensity={1.2} />
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#e8a15c" />
      </mesh>
    </Canvas>
  )
}
