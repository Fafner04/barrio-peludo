import { Canvas } from '@react-three/fiber'
import { useRef, useState, type PointerEvent } from 'react'
import { CameraRig } from './components/CameraRig'
import { Hud } from './components/Hud'
import { LotLabels } from './components/LotLabels'
import { Neighborhood } from './components/Neighborhood'
import { ISO_CAMERA_POSITION, ISO_CAMERA_ZOOM } from './isometricCamera'
import { neighborhoodOutline } from './layout'
import { useElementSize } from './useElementSize'
import {
  boundsOf,
  clampPan,
  fitZoom,
  panByDrag,
  scaleBounds,
  zoomIn,
  zoomOut,
  type Pan,
  type ScreenPoint,
} from './view'

const OUTLINE_BOUNDS = boundsOf(neighborhoodOutline())
const PAN_BOUNDS = scaleBounds(OUTLINE_BOUNDS, 0.6)
const INITIAL_PAN: Pan = {
  x: (OUTLINE_BOUNDS.minX + OUTLINE_BOUNDS.maxX) / 2,
  y: (OUTLINE_BOUNDS.minY + OUTLINE_BOUNDS.maxY) / 2,
}
const VIEWPORT_FILL = 0.85

export function NeighborhoodScene() {
  const [surfaceRef, viewport] = useElementSize<HTMLDivElement>()
  const [zoomFactor, setZoomFactor] = useState(1)
  const [pan, setPan] = useState<Pan>(INITIAL_PAN)
  const lastPointer = useRef<ScreenPoint | null>(null)

  const baseZoom = viewport.width > 0 ? fitZoom(OUTLINE_BOUNDS, viewport, VIEWPORT_FILL) : ISO_CAMERA_ZOOM
  const view = { zoom: baseZoom * zoomFactor, pan }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    lastPointer.current = { x: event.clientX, y: event.clientY }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = lastPointer.current
    if (!previous) return
    const drag = { x: event.clientX - previous.x, y: event.clientY - previous.y }
    lastPointer.current = { x: event.clientX, y: event.clientY }
    setPan((current) => {
      const next = clampPan(panByDrag(current, drag, view.zoom), PAN_BOUNDS)
      return next.x === current.x && next.y === current.y ? current : next
    })
  }

  function handlePointerEnd() {
    lastPointer.current = null
  }

  return (
    <main className="neighborhood">
      <div
        ref={surfaceRef}
        className="neighborhood__surface"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <Canvas frameloop="demand" orthographic camera={{ position: ISO_CAMERA_POSITION, zoom: ISO_CAMERA_ZOOM }}>
          <CameraRig view={view} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[8, 14, 5]} intensity={1.3} />
          <Neighborhood />
        </Canvas>
        {viewport.width > 0 && <LotLabels view={view} viewport={viewport} />}
      </div>
      <Hud
        onZoomIn={() => setZoomFactor(zoomIn)}
        onZoomOut={() => setZoomFactor(zoomOut)}
      />
    </main>
  )
}
