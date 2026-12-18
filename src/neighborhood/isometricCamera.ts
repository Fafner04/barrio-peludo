export type Vec3 = [x: number, y: number, z: number]

/** Equal offset on all three axes, looking at the origin: the classic isometric angle. */
export const ISO_CAMERA_POSITION: Vec3 = [10, 10, 10]

/** Orthographic zoom (pixels per world unit). */
export const ISO_CAMERA_ZOOM = 80

/** Converts a grid cell (column, row) on the ground plane to world coordinates. */
export function gridToWorld(col: number, row: number, tileSize = 1): Vec3 {
  return [col * tileSize, 0, row * tileSize]
}
