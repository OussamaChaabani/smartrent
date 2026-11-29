import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { MAX_COMPARED, readSelection, toggleSelection, writeSelection } from '../lib/compareSelection'

export function useCompareSelection() {
  const { user } = useAuth()
  const [ids, setIds] = useState(() => readSelection(user.id))
  const [message, setMessage] = useState('')

  const save = (next) => {
    writeSelection(user.id, next)
    setIds(next)
  }

  return {
    ids,
    message,
    includes: (id) => ids.includes(id),
    toggle(id) {
      const next = toggleSelection(ids, id)
      setMessage(next.full ? `La comparaison est limitée à ${MAX_COMPARED} logements. Retirez-en un d’abord.` : '')
      if (!next.full) save(next.ids)
    },
    clear() {
      setMessage('')
      save([])
    },
  }
}
