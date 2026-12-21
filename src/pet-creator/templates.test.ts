import { describe, expect, it } from 'vitest'
import { setCreatorValues, INITIAL_CREATOR_STATE, TEMPLATE_IDS } from './creatorState'
import { petTemplate, petVoxels } from './templates'

const MAIN = '#111111'
const SECONDARY = '#222222'
const DETAIL = '#333333'

function stateFor(pattern: 'solid' | 'spots' | 'tricolor') {
  return setCreatorValues(INITIAL_CREATOR_STATE, {
    name: 'Toby',
    template: 'dog',
    pattern,
    colors: [MAIN, SECONDARY, DETAIL],
  })
}

describe('petTemplate', () => {
  it.each(TEMPLATE_IDS)('loads the "%s" template from assets/voxels/pets', (id) => {
    const template = petTemplate(id)
    expect(template.id).toBe(id)
    expect(template.voxels.length).toBeGreaterThan(0)
  })
})

describe('petVoxels', () => {
  const template = petTemplate('dog')
  const furIndexes = template.voxels.flatMap((voxel, index) => (voxel.zone === 'fur' ? [index] : []))
  const fixedIndexes = template.voxels.flatMap((voxel, index) => (voxel.zone === 'fixed' ? [index] : []))

  it('paints every fur voxel with the main color in the solid pattern', () => {
    const voxels = petVoxels(template, stateFor('solid'))
    expect(voxels).toHaveLength(template.voxels.length)
    for (const index of furIndexes) expect(voxels[index].color).toBe(MAIN)
  })

  it('paints the secondary indexes with the secondary color', () => {
    const voxels = petVoxels(template, stateFor('spots'))
    const secondary = new Set(template.patterns.spots.secondary)
    for (const index of furIndexes) {
      expect(voxels[index].color).toBe(secondary.has(index) ? SECONDARY : MAIN)
    }
  })

  it('paints the tertiary indexes with the detail color', () => {
    const voxels = petVoxels(template, stateFor('tricolor'))
    for (const index of template.patterns.tricolor.tertiary) {
      if (template.voxels[index].zone === 'fur') expect(voxels[index].color).toBe(DETAIL)
    }
  })

  it('keeps fixed voxels in their palette color whatever the fur colors are', () => {
    const voxels = petVoxels(template, stateFor('tricolor'))
    for (const index of fixedIndexes) {
      expect(voxels[index].color).toMatch(/^#[0-9a-f]{6}$/)
      expect([MAIN, SECONDARY, DETAIL]).not.toContain(voxels[index].color)
    }
  })

  it('centers the pet horizontally and stands it on y = 0', () => {
    const voxels = petVoxels(template, stateFor('solid'))
    const xs = voxels.map((voxel) => voxel.position[0])
    const ys = voxels.map((voxel) => voxel.position[1])
    expect(Math.min(...ys)).toBe(0.5)
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-8)
    expect(Math.max(...xs)).toBeLessThanOrEqual(8)
  })
})
