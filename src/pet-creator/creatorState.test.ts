import { describe, expect, it } from 'vitest'
import {
  activeColors,
  colorCountFor,
  creatorReducer,
  INITIAL_CREATOR_STATE,
  isValidPetName,
  setCreatorValues,
} from './creatorState'

describe('colorCountFor', () => {
  it('asks 1 color for solid, 2 for spots and socks and 3 for tricolor', () => {
    expect(colorCountFor('solid')).toBe(1)
    expect(colorCountFor('spots')).toBe(2)
    expect(colorCountFor('socks')).toBe(2)
    expect(colorCountFor('tricolor')).toBe(3)
  })
})

describe('initial state', () => {
  it('starts as a solid dog with one hex color', () => {
    expect(INITIAL_CREATOR_STATE.template).toBe('dog')
    expect(INITIAL_CREATOR_STATE.pattern).toBe('solid')
    expect(activeColors(INITIAL_CREATOR_STATE)).toEqual([expect.stringMatching(/^#[0-9a-f]{6}$/)])
  })
})

describe('setCreatorValues', () => {
  it('sets name, template, pattern and colors at once', () => {
    const next = setCreatorValues(INITIAL_CREATOR_STATE, {
      name: 'Luna',
      template: 'cat',
      pattern: 'tricolor',
      colors: ['#AABBCC', '#112233', '#445566'],
    })
    expect(next).toEqual({
      name: 'Luna',
      template: 'cat',
      pattern: 'tricolor',
      colors: ['#aabbcc', '#112233', '#445566'],
    })
    expect(activeColors(next)).toEqual(['#aabbcc', '#112233', '#445566'])
  })

  it('keeps the current colors for slots it does not receive', () => {
    const next = setCreatorValues(INITIAL_CREATOR_STATE, {
      name: 'Toby',
      template: 'rabbit',
      pattern: 'spots',
      colors: ['#010203'],
    })
    expect(next.colors).toEqual(['#010203', ...INITIAL_CREATOR_STATE.colors.slice(1)])
  })

  it('does not mutate the previous state', () => {
    const before = structuredClone(INITIAL_CREATOR_STATE)
    setCreatorValues(INITIAL_CREATOR_STATE, {
      name: 'Toby',
      template: 'hamster',
      pattern: 'socks',
      colors: ['#010203', '#040506'],
    })
    expect(INITIAL_CREATOR_STATE).toEqual(before)
  })

  it('rejects unknown templates, unknown patterns, bad colors and too many colors', () => {
    const base = { name: 'Toby', template: 'dog', pattern: 'solid', colors: ['#010203'] } as const
    expect(() =>
      setCreatorValues(INITIAL_CREATOR_STATE, { ...base, template: 'fish' as never }),
    ).toThrow()
    expect(() =>
      setCreatorValues(INITIAL_CREATOR_STATE, { ...base, pattern: 'stripes' as never }),
    ).toThrow()
    expect(() => setCreatorValues(INITIAL_CREATOR_STATE, { ...base, colors: ['red'] })).toThrow()
    expect(() =>
      setCreatorValues(INITIAL_CREATOR_STATE, {
        ...base,
        colors: ['#000000', '#000000', '#000000', '#000000'],
      }),
    ).toThrow()
  })
})

describe('creatorReducer', () => {
  it('keeps the main color when switching to a pattern with fewer colors and back', () => {
    let state = creatorReducer(INITIAL_CREATOR_STATE, { type: 'setColor', index: 0, color: '#123456' })
    state = creatorReducer(state, { type: 'setPattern', pattern: 'tricolor' })
    expect(activeColors(state)).toHaveLength(3)
    state = creatorReducer(state, { type: 'setColor', index: 2, color: '#0F0E0D' })
    state = creatorReducer(state, { type: 'setPattern', pattern: 'solid' })
    expect(activeColors(state)).toEqual(['#123456'])
    state = creatorReducer(state, { type: 'setPattern', pattern: 'tricolor' })
    expect(activeColors(state)[2]).toBe('#0f0e0d')
  })

  it('applies setAll with setCreatorValues', () => {
    const values = { name: 'Kiwi', template: 'cat', pattern: 'socks', colors: ['#000000', '#ffffff'] } as const
    expect(creatorReducer(INITIAL_CREATOR_STATE, { type: 'setAll', values })).toEqual(
      setCreatorValues(INITIAL_CREATOR_STATE, values),
    )
  })
})

describe('isValidPetName', () => {
  it.each(['L', 'Toby', 'Ñoño Pérez 2', 'Árbol ÉÍÓÚ ü 123', 'a'.repeat(20)])('accepts "%s"', (name) => {
    expect(isValidPetName(name)).toBe(true)
  })

  it('accepts accented letters typed as combining characters', () => {
    expect(isValidPetName('Pérez')).toBe(true)
  })

  it.each(['', '   ', 'a'.repeat(21), 'Luna!', 'Toby_<3', 'Kiwi\n'])('rejects %j', (name) => {
    expect(isValidPetName(name)).toBe(false)
  })
})
