export type Vec3 = [x: number, y: number, z: number]

export const ISO_CAMERA_POSITION: Vec3 = [10, 10, 10]

export const ISO_CAMERA_ZOOM = 80

export function gridToWorld(col: number, row: number, tileSize = 1): Vec3 {
  return [col * tileSize, 0, row * tileSize]
}
