export const TEMPLATE_IDS = ['dog', 'cat', 'rabbit', 'hamster'] as const
export type TemplateId = (typeof TEMPLATE_IDS)[number]

export const PATTERN_IDS = ['solid', 'spots', 'socks', 'tricolor'] as const
export type PatternId = (typeof PATTERN_IDS)[number]

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  dog: 'Perro',
  cat: 'Gato',
  rabbit: 'Conejo',
  hamster: 'Hámster',
}

export const PATTERN_LABELS: Record<PatternId, string> = {
  solid: 'Liso',
  spots: 'Manchas',
  socks: 'Calcetines',
  tricolor: 'Tricolor',
}

export const COLOR_LABELS = ['Color principal', 'Color secundario', 'Color de detalle'] as const

const PATTERN_COLOR_COUNT: Record<PatternId, number> = {
  solid: 1,
  spots: 2,
  socks: 2,
  tricolor: 3,
}

export const MAX_NAME_LENGTH = 20
export const NAME_ERROR = 'Usa de 1 a 20 letras o números'

const NAME_PATTERN = /^[\p{L}\p{N} ]+$/u
const HEX_COLOR = /^#[0-9a-f]{6}$/i

export type Colors = readonly [main: string, secondary: string, detail: string]

export type CreatorState = {
  name: string
  template: TemplateId
  pattern: PatternId
  /** Always three slots, so switching to a pattern with fewer colors keeps the others. */
  colors: Colors
}

export type CreatorValues = {
  name: string
  template: TemplateId
  pattern: PatternId
  /** Colors in selector order; missing slots keep the current color. */
  colors: readonly string[]
}

export const INITIAL_CREATOR_STATE: CreatorState = {
  name: '',
  template: 'dog',
  pattern: 'solid',
  colors: ['#8a5a34', '#f4f1ea', '#2a2626'],
}

export function colorCountFor(pattern: PatternId): number {
  return PATTERN_COLOR_COUNT[pattern]
}

/** Colors the current pattern uses, in selector order. */
export function activeColors(state: CreatorState): string[] {
  return state.colors.slice(0, colorCountFor(state.pattern))
}

export function isValidPetName(name: string): boolean {
  const normalized = name.normalize('NFC')
  const length = [...normalized].length
  return (
    length >= 1 &&
    length <= MAX_NAME_LENGTH &&
    normalized.trim().length > 0 &&
    NAME_PATTERN.test(normalized)
  )
}

export function isTemplateId(value: string): value is TemplateId {
  return (TEMPLATE_IDS as readonly string[]).includes(value)
}

export function isPatternId(value: string): value is PatternId {
  return (PATTERN_IDS as readonly string[]).includes(value)
}

function normalizeColor(color: string): string {
  if (!HEX_COLOR.test(color)) throw new Error(`Invalid color "${color}", expected #rrggbb`)
  return color.toLowerCase()
}

/** Sets name, template, pattern and colors at once, e.g. from a photo analysis. */
export function setCreatorValues(state: CreatorState, values: CreatorValues): CreatorState {
  if (!isTemplateId(values.template)) throw new Error(`Unknown template "${values.template}"`)
  if (!isPatternId(values.pattern)) throw new Error(`Unknown pattern "${values.pattern}"`)
  if (values.colors.length > state.colors.length) {
    throw new Error(`At most ${state.colors.length} colors, got ${values.colors.length}`)
  }
  const pick = (index: number) =>
    index < values.colors.length ? normalizeColor(values.colors[index]) : state.colors[index]
  const colors: Colors = [pick(0), pick(1), pick(2)]
  return { name: values.name, template: values.template, pattern: values.pattern, colors }
}

export type CreatorAction =
  | { type: 'setName'; name: string }
  | { type: 'setTemplate'; template: TemplateId }
  | { type: 'setPattern'; pattern: PatternId }
  | { type: 'setColor'; index: number; color: string }
  | { type: 'setAll'; values: CreatorValues }

export function creatorReducer(state: CreatorState, action: CreatorAction): CreatorState {
  switch (action.type) {
    case 'setName':
      return { ...state, name: action.name }
    case 'setTemplate':
      return { ...state, template: action.template }
    case 'setPattern':
      return { ...state, pattern: action.pattern }
    case 'setColor': {
      if (action.index < 0 || action.index >= state.colors.length) return state
      const color = normalizeColor(action.color)
      const pick = (index: number) => (index === action.index ? color : state.colors[index])
      return { ...state, colors: [pick(0), pick(1), pick(2)] }
    }
    case 'setAll':
      return setCreatorValues(state, action.values)
  }
}
