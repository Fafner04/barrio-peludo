import { describe, expect, it } from 'vitest'
import type { Vec3 } from './isometricCamera'
import {
  MAX_ZOOM_FACTOR,
  MIN_ZOOM_FACTOR,
  boundsOf,
  clampPan,
  fitZoom,
  panByDrag,
  projectToScreen,
  zoomIn,
  zoomOut,
} from './view'

const viewport = { width: 800, height: 600 }

describe('projectToScreen', () => {
  it('draws the world origin at the center of the viewport when not panned', () => {
    expect(projectToScreen([0, 0, 0], { zoom: 10, pan: { x: 0, y: 0 } }, viewport)).toEqual({
      x: 400,
      y: 300,
    })
  })

  it('draws points higher up the Y axis higher on screen', () => {
    const view = { zoom: 10, pan: { x: 0, y: 0 } }
    const ground = projectToScreen([0, 0, 0], view, viewport)
    const above = projectToScreen([0, 3, 0], view, viewport)
    expect(above.y).toBeLessThan(ground.y)
    expect(above.x).toBeCloseTo(ground.x)
  })

  it('scales screen distances with the zoom', () => {
    const point: Vec3 = [4, 0, -4]
    const near = projectToScreen(point, { zoom: 20, pan: { x: 0, y: 0 } }, viewport)
    const far = projectToScreen(point, { zoom: 10, pan: { x: 0, y: 0 } }, viewport)
    expect(near.x - 400).toBeCloseTo(2 * (far.x - 400))
  })
})

describe('panByDrag', () => {
  it('moves projected points in the same direction as the drag', () => {
    const view = { zoom: 10, pan: { x: 0, y: 0 } }
    const before = projectToScreen([2, 0, 3], view, viewport)
    const dragged = { ...view, pan: panByDrag(view.pan, { x: 50, y: -30 }, view.zoom) }
    const after = projectToScreen([2, 0, 3], dragged, viewport)
    expect(after.x - before.x).toBeCloseTo(50)
    expect(after.y - before.y).toBeCloseTo(-30)
  })
})

describe('clampPan', () => {
  const bounds = { minX: -10, maxX: 10, minY: -4, maxY: 6 }

  it('keeps a pan that is already inside the bounds', () => {
    expect(clampPan({ x: 3, y: 2 }, bounds)).toEqual({ x: 3, y: 2 })
  })

  it('pulls a pan outside the bounds back to the edge', () => {
    expect(clampPan({ x: -50, y: 50 }, bounds)).toEqual({ x: -10, y: 6 })
  })
})

describe('boundsOf', () => {
  it('measures the view-plane extent of a set of points', () => {
    const bounds = boundsOf([
      [0, 0, 0],
      [0, 6, 0],
    ])
    expect(bounds.minX).toBeCloseTo(0)
    expect(bounds.maxX).toBeCloseTo(0)
    expect(bounds.maxY - bounds.minY).toBeCloseTo(6 * Math.sqrt(2 / 3))
  })
})

describe('fitZoom', () => {
  it('picks the zoom that fits the bounds in the tighter viewport axis with a margin', () => {
    const bounds = { minX: -10, maxX: 10, minY: -5, maxY: 5 }
    expect(fitZoom(bounds, { width: 400, height: 1000 }, 0.8)).toBeCloseTo(16)
    expect(fitZoom(bounds, { width: 1000, height: 200 }, 0.8)).toBeCloseTo(16)
  })
})

describe('zoomIn and zoomOut', () => {
  it('step the zoom factor up and down', () => {
    expect(zoomIn(1)).toBeGreaterThan(1)
    expect(zoomOut(1)).toBeLessThan(1)
  })

  it('never leave the allowed zoom range', () => {
    let factor = 1
    for (let step = 0; step < 50; step++) factor = zoomOut(factor)
    expect(factor).toBe(MIN_ZOOM_FACTOR)
    for (let step = 0; step < 50; step++) factor = zoomIn(factor)
    expect(factor).toBe(MAX_ZOOM_FACTOR)
  })
})
