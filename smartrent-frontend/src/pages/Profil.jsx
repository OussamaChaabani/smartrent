import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckboxPills, RangeField, SelectOptions } from '../components/form'
import PageLayout from '../components/PageLayout'
import { AsyncContent } from '../components/states'
import {
  BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES, PREFERRED_ROOMS,
  SCORE_WEIGHTS, SEARCH_REGIONS, USER_STATUSES,
} from '../constants/options'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { ApiError } from '../lib/apiError'
import { formatDistance, formatPrice } from '../lib/format'
import { summarizeProfile } from '../lib/profile'
import { findPlace, placeFields, placeGroups, toForm, toPayload } from '../lib/profileForm'
import { getPlaces } from '../services/places'
import { getProfile, saveProfile } from '../services/profile'
import './Profil.css'

// Lieu enregistré mais absent de la liste : il reste proposé tel quel
const KEPT_PLACE = 'actuel'

async function loadProfileScreen() {
  const [profile, { places }] = await Promise.all([getProfile(), getPlaces()])
  return { profile, places }
}

function PlaceField({ places, form, onChoose }) {
  const selected = findPlace(places, form)?.id ?? (form.workplace_name ? KEPT_PLACE : '')
  return (
    <div className="ui-field profile__field--wide">
      <label className="ui-label" htmlFor="p-lieu">Lieu d’étude ou de travail</label>
      <select id="p-lieu" className="ui-input" value={selected} onChange={(e) => onChoose(e.target.value)} aria-describedby="p-lieu-aide">
        <option value="">Aucun lieu choisi</option>
        {selected === KEPT_PLACE && <option value={KEPT_PLACE}>{form.workplace_name}</option>}
        {placeGroups(places).map(({ region, options }) => (
          <optgroup key={region} label={region}><SelectOptions options={options} /></optgroup>
        ))}
      </select>
      <span id="p-lieu-aide" className="ui-hint">Sert à calculer la distance et le coût du transport.</span>
    </div>
  )
}

function ProfileForm({ initial, places }) {
  const { setProfile: setAccountProfile } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => toForm(initial))
  const [status, setStatus] = useState({ saving: false, error: '', details: [], saved: false })

  const update = (changes) => {
    setForm((current) => ({ ...current, ...changes }))
    setStatus((current) => ({ ...current, saved: false }))
  }
  const set = (column) => (value) => update({ [column]: value })
  const field = (column) => ({ value: form[column], onChange: (e) => set(column)(e.target.value) })

  const save = async ({ thenSearch = false } = {}) => {
    const { payload, error } = toPayload(form)
    if (error) return setStatus({ saving: false, error, details: [], saved: false })

    setStatus({ saving: true, error: '', details: [], saved: false })
    try {
      const profile = await saveProfile(payload)
      // Met à jour le nom affiché dans la barre de navigation
      setAccountProfile(profile)
      if (thenSearch) return navigate('/recherche')
      setForm(toForm(profile))
      setStatus({ saving: false, error: '', details: [], saved: true })
    } catch (failure) {
      const known = failure instanceof ApiError
      setStatus({
        saving: false,
        error: known ? failure.message : 'L’enregistrement a échoué.',
        details: (known && failure.details) || [],
        saved: false,
      })
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    save()
  }

  return (
    <form className="profile__columns" onSubmit={onSubmit} noValidate>
      <div className="profile__sections">
        <section className="ui-card">
          <h2 className="ui-card__title">Informations personnelles</h2>
          <div className="profile__fields">
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-nom">Nom complet</label>
              <input id="p-nom" className="ui-input" type="text" autoComplete="name" maxLength={100} {...field('full_name')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-statut">Statut</label>
              <select id="p-statut" className="ui-input" {...field('status')}><SelectOptions options={USER_STATUSES} /></select>
            </div>
          </div>
        </section>

        <section className="ui-card">
          <h2 className="ui-card__title">Budget et localisation</h2>
          <RangeField id="p-budget" label="Budget mensuel maximum" {...BUDGET_RANGE} value={form.budget_max} onChange={set('budget_max')} display={formatPrice(form.budget_max)} />
          <div className="profile__fields">
            <PlaceField places={places} form={form} onChoose={(id) => id !== KEPT_PLACE && update(placeFields(places, id))} />
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-region">Région souhaitée</label>
              <select id="p-region" className="ui-input" {...field('region')}><SelectOptions options={SEARCH_REGIONS} /></select>
            </div>
          </div>
          <RangeField id="p-distance" label="Distance maximale acceptable" {...DISTANCE_RANGE} value={form.distance_max_km} onChange={set('distance_max_km')} display={formatDistance(form.distance_max_km)} />
        </section>

        <section className="ui-card">
          <h2 className="ui-card__title">Le logement idéal</h2>
          <div className="profile__fields">
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-surface">Superficie minimale (m²)</label>
              <input id="p-surface" className="ui-input" type="number" min="0" {...field('surface_min')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-pieces">Nombre de pièces</label>
              <select id="p-pieces" className="ui-input" {...field('rooms')}><SelectOptions options={PREFERRED_ROOMS} /></select>
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-meuble">Ameublement</label>
              <select id="p-meuble" className="ui-input" {...field('furnished')}><SelectOptions options={FURNISHED_PREFERENCES} /></select>
            </div>
          </div>
          <CheckboxPills
            legend="Équipements souhaités"
            items={EQUIPMENTS.map((e) => ({ key: e.preference, label: e.label, checked: form[e.preference] }))}
            onToggle={(column) => set(column)(!form[column])}
          />
        </section>

        <section className="ui-card">
          <div>
            <h2 className="ui-card__title">Ce qui compte le plus pour vous</h2>
            <p className="profile__hint">Ces priorités ajustent le poids de chaque critère dans le score de compatibilité.</p>
          </div>
          <div className="profile__weights">
            {SCORE_WEIGHTS.map(({ column, label }) => (
              <RangeField key={column} id={`p-${column}`} label={label} min={0} max={10} value={form[column]} onChange={set(column)} display={`${form[column]} / 10`} />
            ))}
          </div>
        </section>
      </div>

      <aside className="profile__aside">
        <div className="ui-card profile__summary">
          <h2>Résumé</h2>
          <div className="profile__summary-lines">
            {summarizeProfile(form).map(({ label, value }) => <span key={label}>{label} : <strong>{value}</strong></span>)}
          </div>
          {status.error && (
            <div role="alert" className="ui-alert ui-alert--error">
              {status.error}
              {status.details.map((d) => <div key={`${d.field}-${d.message}`}>{d.field} : {d.message}</div>)}
            </div>
          )}
          {status.saved && <p role="status" className="ui-alert ui-alert--success">Profil enregistré.</p>}
          <div className="profile__summary-actions">
            <button type="button" className="ui-btn ui-btn--primary" disabled={status.saving} onClick={() => save({ thenSearch: true })}>
              {status.saving ? 'Enregistrement…' : 'Enregistrer et voir mes logements'}
            </button>
            <button type="submit" className="ui-btn ui-btn--secondary" disabled={status.saving}>Enregistrer</button>
          </div>
          <span className="ui-note">Vous pourrez modifier ce profil à tout moment.</span>
        </div>
      </aside>
    </form>
  )
}

export default function Profil() {
  const state = useAsync(loadProfileScreen)

  return (
    <PageLayout className="pg-profil" mainClassName="profile">
      <h1 className="ui-title profile__title">Mon profil de recherche</h1>
      <p className="ui-text profile__subtitle">Plus il est précis, plus vos recommandations sont pertinentes.</p>
      <AsyncContent state={state}>
        {({ profile, places }) => <ProfileForm initial={profile} places={places} />}
      </AsyncContent>
    </PageLayout>
  )
}
