import { useState } from 'react'
import { createPortal } from 'react-dom'
import { PetCreatorPanel } from './PetCreatorPanel'

/** HUD button that opens the pet creator panel above the neighborhood. */
export function PetCreatorLauncher() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="hud__action" onClick={() => setOpen(true)}>
        Muda a tu mascota
      </button>
      {open && createPortal(<PetCreatorPanel onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}
