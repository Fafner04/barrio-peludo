import { labelAnchor } from '../layout'
import { LOTS } from '../lots'
import { projectToScreen, type ViewState, type Viewport } from '../view'

type LotLabelsProps = {
  view: ViewState
  viewport: Viewport
}

export function LotLabels({ view, viewport }: LotLabelsProps) {
  return (
    <div className="lot-labels">
      {LOTS.map((lot) => {
        const { x, y } = projectToScreen(labelAnchor(lot), view, viewport)
        const isFree = lot.kind === 'free'
        return (
          <span
            key={lot.id}
            className={isFree ? 'lot-label lot-label--free' : 'lot-label'}
            style={{ left: x, top: y }}
          >
            {isFree ? 'Lote libre' : lot.petName}
          </span>
        )
      })}
    </div>
  )
}
