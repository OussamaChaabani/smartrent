import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { planHomeSearch } from '../lib/homeSearch'
import { placeGroups } from '../lib/profileForm'
import { getPlaces } from '../services/places'
import { getProfile, saveProfile } from '../services/profile'

const loadChoices = async () => {
  const [profile, { places }] = await Promise.all([getProfile(), getPlaces()])
  return { profile, places }
}

export default function HomeSearch() {
  const { setProfile } = useAuth()
  const navigate = useNavigate()
  const choices = useAsync(loadChoices)
  const [placeId, setPlaceId] = useState('')
  const [budget, setBudget] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const profile = choices.data?.profile
  const places = choices.data?.places ?? []

  const submit = async (e) => {
    e.preventDefault()
    const plan = planHomeSearch({ places, profile, placeId, budget })
    if (plan.error) return setError(plan.error)
    setError('')
    if (Object.keys(plan.changes).length) {
      setSaving(true)
      try {
        setProfile(await saveProfile(plan.changes))
      } catch (failure) {
        setSaving(false)
        return setError(failure.message)
      }
    }
    navigate(plan.to)
  }

  return (
    <form className="home__search" onSubmit={submit} noValidate>
      <div className="ui-field home__place">
        <label className="ui-label" htmlFor="lieu">Lieu d’étude ou de travail</label>
        <select id="lieu" className="ui-input" value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
          <option value="">{profile?.workplace_name ? `Mon lieu : ${profile.workplace_name}` : 'Choisir un lieu'}</option>
          {placeGroups(places).map((group) => (
            <optgroup key={group.region} label={group.region}>
              {group.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="ui-field home__budget">
        <label className="ui-label" htmlFor="budget">Budget max (DT)</label>
        <input id="budget" className="ui-input" type="number" min="1" placeholder="Ex. 600" value={budget} onChange={(e) => setBudget(e.target.value)} />
      </div>
      <button type="submit" className="ui-btn ui-btn--primary home__submit" disabled={saving}>Rechercher</button>
      <p className="ui-hint home__search-note">Le lieu et le budget choisis sont enregistrés dans votre profil.</p>
      {choices.error && <p className="ui-alert ui-alert--error home__search-note" role="alert">{choices.error.message}</p>}
      {error && <p className="ui-alert ui-alert--error home__search-note" role="alert">{error}</p>}
    </form>
  )
}
