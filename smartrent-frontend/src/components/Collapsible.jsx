import { useId, useState } from 'react'
import './Collapsible.css'

// Contenu toujours visible sur grand écran, replié derrière un bouton sous 960 px
export default function Collapsible({ showLabel, hideLabel, className = '', children }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={`collapsible ${className}`.trim()}>
      <button type="button" className="ui-btn ui-btn--secondary collapsible__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? hideLabel : showLabel}
      </button>
      <div id={id} className={open ? 'collapsible__panel collapsible__panel--open' : 'collapsible__panel'}>
        {children}
      </div>
    </div>
  )
}
