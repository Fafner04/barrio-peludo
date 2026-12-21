import type { Vec3 } from '../neighborhood/isometricCamera'
import type { VoxelSpec } from '../neighborhood/voxels'
import { activeColors, TEMPLATE_IDS, type CreatorState, type PatternId, type TemplateId } from './creatorState'

type TemplateVoxel =
  | { p: Vec3; zone: 'fur' }
  | { p: Vec3; zone: 'fixed'; color: string }

type TemplatePattern = {
  colors: number
  secondary: readonly number[]
  tertiary: readonly number[]
}

export type PetTemplate = {
  id: TemplateId
  size: Vec3
  voxels: readonly TemplateVoxel[]
  patterns: Record<PatternId, TemplatePattern>
}

const PALETTE = import.meta.glob<Record<string, string>>('../../assets/voxels/palette.json', {
  eager: true,
  import: 'default',
})['../../assets/voxels/palette.json']

const TEMPLATE_FILES = import.meta.glob<PetTemplate>('../../assets/voxels/pets/*.json', {
  eager: true,
  import: 'default',
})

function loadTemplates(): Record<TemplateId, PetTemplate> {
  const byId = new Map(Object.values(TEMPLATE_FILES).map((template) => [template.id, template]))
  const entries = TEMPLATE_IDS.map((id) => {
    const template = byId.get(id)
    if (!template) throw new Error(`Missing pet template "${id}" in assets/voxels/pets`)
    return [id, template] as const
  })
  return Object.fromEntries(entries) as Record<TemplateId, PetTemplate>
}

const TEMPLATES = loadTemplates()

export function petTemplate(id: TemplateId): PetTemplate {
  return TEMPLATES[id]
}

/**
 * One unit cube per template voxel, centered on the origin horizontally and
 * standing on y = 0. Fur voxels take the color the pattern assigns to them;
 * fixed voxels (eyes, nose...) keep their palette color.
 */
export function petVoxels(template: PetTemplate, state: CreatorState): VoxelSpec[] {
  const pattern = template.patterns[state.pattern]
  const [main, secondary = main, detail = main] = activeColors(state)
  const secondarySet = new Set(pattern.secondary)
  const tertiarySet = new Set(pattern.tertiary)
  const [sizeX, , sizeZ] = template.size

  return template.voxels.map((voxel, index): VoxelSpec => {
    let color: string
    if (voxel.zone === 'fixed') color = PALETTE[voxel.color] ?? main
    else if (tertiarySet.has(index)) color = detail
    else if (secondarySet.has(index)) color = secondary
    else color = main
    const [x, y, z] = voxel.p
    return {
      position: [x - sizeX / 2 + 0.5, y + 0.5, z - sizeZ / 2 + 0.5],
      size: [1, 1, 1],
      color,
    }
  })
}
