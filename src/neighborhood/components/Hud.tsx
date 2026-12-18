type HudProps = {
  onZoomIn: () => void
  onZoomOut: () => void
}

export function Hud({ onZoomIn, onZoomOut }: HudProps) {
  return (
    <div className="hud">
      <header className="hud__title">
        <h1>Barrio Peludo</h1>
        <p>Arrastra para pasear</p>
      </header>
      <div className="hud__zoom">
        <button type="button" aria-label="Acercar" onClick={onZoomIn}>
          +
        </button>
        <button type="button" aria-label="Alejar" onClick={onZoomOut}>
          −
        </button>
      </div>
    </div>
  )
}
