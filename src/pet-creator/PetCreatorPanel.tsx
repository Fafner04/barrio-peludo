import { useId, useReducer, useState } from 'react'
import {
  activeColors,
  COLOR_LABELS,
  creatorReducer,
  INITIAL_CREATOR_STATE,
  isValidPetName,
  NAME_ERROR,
  PATTERN_IDS,
  PATTERN_LABELS,
  TEMPLATE_IDS,
  TEMPLATE_LABELS,
  type CreatorState,
} from './creatorState'
import { PetPreview } from './PetPreview'

type PetCreatorPanelProps = {
  /** Values to start from, e.g. the ones read from a pet photo. */
  initialState?: CreatorState
  onClose: () => void
}

export function PetCreatorPanel({ initialState = INITIAL_CREATOR_STATE, onClose }: PetCreatorPanelProps) {
  const [state, dispatch] = useReducer(creatorReducer, initialState)
  const [nameTouched, setNameTouched] = useState(false)
  const id = useId()
  const titleId = `${id}-title`
  const nameErrorId = `${id}-name-error`
  const showNameError = nameTouched && !isValidPetName(state.name)

  return (
    <section className="pet-creator" role="dialog" aria-labelledby={titleId}>
      <h2 id={titleId} className="pet-creator__title">
        Muda a tu mascota al barrio
      </h2>
      <div className="pet-creator__body">
        <PetPreview state={state} />

        <label className="pet-creator__field">
          <span>Nombre de la mascota</span>
          <input
            type="text"
            autoComplete="off"
            value={state.name}
            aria-invalid={showNameError}
            aria-describedby={showNameError ? nameErrorId : undefined}
            onChange={(event) => dispatch({ type: 'setName', name: event.target.value })}
            onBlur={() => setNameTouched(true)}
          />
        </label>
        {showNameError && (
          <p id={nameErrorId} className="pet-creator__error" role="alert">
            {NAME_ERROR}
          </p>
        )}

        <fieldset className="pet-creator__choices">
          <legend>Plantilla</legend>
          {TEMPLATE_IDS.map((template) => (
            <label key={template} className="pet-creator__choice">
              <input
                type="radio"
                name={`${id}-template`}
                value={template}
                checked={state.template === template}
                onChange={() => dispatch({ type: 'setTemplate', template })}
              />
              {TEMPLATE_LABELS[template]}
            </label>
          ))}
        </fieldset>

        <fieldset className="pet-creator__choices">
          <legend>Patrón</legend>
          {PATTERN_IDS.map((pattern) => (
            <label key={pattern} className="pet-creator__choice">
              <input
                type="radio"
                name={`${id}-pattern`}
                value={pattern}
                checked={state.pattern === pattern}
                onChange={() => dispatch({ type: 'setPattern', pattern })}
              />
              {PATTERN_LABELS[pattern]}
            </label>
          ))}
        </fieldset>

        <fieldset className="pet-creator__colors">
          <legend>Colores</legend>
          {activeColors(state).map((color, index) => (
            <label key={COLOR_LABELS[index]} className="pet-creator__color">
              <input
                type="color"
                value={color}
                onChange={(event) => dispatch({ type: 'setColor', index, color: event.target.value })}
              />
              {COLOR_LABELS[index]}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="pet-creator__actions">
        <button type="button" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </section>
  )
}
