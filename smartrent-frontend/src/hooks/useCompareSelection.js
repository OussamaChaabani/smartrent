import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { t } from '../i18n'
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
      setMessage(next.full ? t('compareSelection.full', { count: MAX_COMPARED }) : '')
      if (!next.full) save(next.ids)
    },
    // Remplace la sélection (au plus MAX_COMPARED logements)
    select(next) {
      setMessage('')
      save(next.slice(0, MAX_COMPARED))
    },
    clear() {
      setMessage('')
      save([])
    },
  }
}
