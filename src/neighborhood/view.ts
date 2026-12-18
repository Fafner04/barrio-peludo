import type { Vec3 } from './isometricCamera'

export type ScreenPoint = { x: number; y: number }
export type Pan = { x: number; y: number }
export type Viewport = { width: number; height: number }
export type ViewState = { zoom: number; pan: Pan }
export type ViewBounds = { minX: number; maxX: number; minY: number; maxY: number }

export const MIN_ZOOM_FACTOR = 0.6
export const MAX_ZOOM_FACTOR = 3
const ZOOM_STEP = 1.25

const RIGHT: Vec3 = [1 / Math.SQRT2, 0, -1 / Math.SQRT2]
const UP: Vec3 = [-1 / Math.sqrt(6), 2 / Math.sqrt(6), -1 / Math.sqrt(6)]

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function toViewPlane(point: Vec3): Pan {
  return { x: dot(point, RIGHT), y: dot(point, UP) }
}

export function fromViewPlane(pan: Pan): Vec3 {
  return [
    RIGHT[0] * pan.x + UP[0] * pan.y,
    RIGHT[1] * pan.x + UP[1] * pan.y,
    RIGHT[2] * pan.x + UP[2] * pan.y,
  ]
}

export function projectToScreen(point: Vec3, view: ViewState, viewport: Viewport): ScreenPoint {
  const plane = toViewPlane(point)
  return {
    x: viewport.width / 2 + view.zoom * (plane.x - view.pan.x),
    y: viewport.height / 2 - view.zoom * (plane.y - view.pan.y),
  }
}

export function panByDrag(pan: Pan, drag: ScreenPoint, zoom: number): Pan {
  return { x: pan.x - drag.x / zoom, y: pan.y + drag.y / zoom }
}

export function clampPan(pan: Pan, bounds: ViewBounds): Pan {
  return {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, pan.x)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, pan.y)),
  }
}

export function boundsOf(points: readonly Vec3[]): ViewBounds {
  const plane = points.map(toViewPlane)
  return {
    minX: Math.min(...plane.map((point) => point.x)),
    maxX: Math.max(...plane.map((point) => point.x)),
    minY: Math.min(...plane.map((point) => point.y)),
    maxY: Math.max(...plane.map((point) => point.y)),
  }
}

export function scaleBounds(bounds: ViewBounds, factor: number): ViewBounds {
  const centerX = (bounds.minX + bounds.maxX) / 2
  const centerY = (bounds.minY + bounds.maxY) / 2
  return {
    minX: centerX + (bounds.minX - centerX) * factor,
    maxX: centerX + (bounds.maxX - centerX) * factor,
    minY: centerY + (bounds.minY - centerY) * factor,
    maxY: centerY + (bounds.maxY - centerY) * factor,
  }
}

export function fitZoom(bounds: ViewBounds, viewport: Viewport, fill: number): number {
  const width = Math.max(bounds.maxX - bounds.minX, Number.EPSILON)
  const height = Math.max(bounds.maxY - bounds.minY, Number.EPSILON)
  return Math.min((viewport.width * fill) / width, (viewport.height * fill) / height)
}

export function zoomIn(factor: number): number {
  return Math.min(MAX_ZOOM_FACTOR, factor * ZOOM_STEP)
}

export function zoomOut(factor: number): number {
  return Math.max(MIN_ZOOM_FACTOR, factor / ZOOM_STEP)
}
