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
import { t } from '../i18n'
import { useAsync } from '../hooks/useAsync'
import { detailsText } from '../lib/apiDetails'
import { ApiError } from '../lib/apiError'
import { formatDistance, formatPrice } from '../lib/format'
import { summarizeProfile } from '../lib/profile'
import { findPlace, placeFields, placeGroups, toForm, toPayload } from '../lib/profileForm'
import { getPlaces } from '../services/places'
import { getProfile, saveProfile } from '../services/profile'
import './Profil.css'

// Initiales affichées dans la pastille du profil
const initialsOf = (name) => String(name).replace(/@.*/, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

// Lieu enregistré mais absent de la liste : il reste proposé tel quel
const KEPT_PLACE = 'actuel'

async function loadProfileScreen() {
  const [profile, { places }] = await Promise.all([getProfile(), getPlaces()])
  return { profile, places }
}

function AccountCard() {
  const { user, signOut } = useAuth()
  return (
    <div className="ui-card profile__account">
      <h2>{t('profilePage.account')}</h2>
      <div className="ui-field">
        <span className="ui-label">{t('profilePage.email')}</span>
        <span className="profile__email">{user?.email}</span>
      </div>
      <button type="button" className="ui-btn ui-btn--secondary" onClick={() => signOut()}>{t('nav.logout')}</button>
    </div>
  )
}

function PlaceField({ places, form, onChoose }) {
  const selected = findPlace(places, form)?.id ?? (form.workplace_name ? KEPT_PLACE : '')
  return (
    <div className="ui-field profile__field--wide">
      <label className="ui-label" htmlFor="p-lieu">{t('profilePage.place')}</label>
      <select id="p-lieu" className="ui-input" value={selected} onChange={(e) => onChoose(e.target.value)} aria-describedby="p-lieu-aide">
        <option value="">{t('profilePage.noPlace')}</option>
        {selected === KEPT_PLACE && <option value={KEPT_PLACE}>{form.workplace_name}</option>}
        {placeGroups(places).map(({ region, options }) => (
          <optgroup key={region} label={region}><SelectOptions options={options} /></optgroup>
        ))}
      </select>
      <span id="p-lieu-aide" className="ui-hint">{t('profilePage.placeHelp')}</span>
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
        error: known ? failure.message : t('errors.saveFailed'),
        details: known ? detailsText(failure.details) : [],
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
          <h2 className="ui-card__title">{t('profilePage.personal')}</h2>
          <div className="profile__fields">
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-nom">{t('profilePage.fullName')}</label>
              <input id="p-nom" className="ui-input" type="text" autoComplete="name" maxLength={100} {...field('full_name')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-statut">{t('profilePage.status')}</label>
              <select id="p-statut" className="ui-input" {...field('status')}><SelectOptions options={USER_STATUSES} /></select>
            </div>
          </div>
        </section>

        <section className="ui-card">
          <h2 className="ui-card__title">{t('profilePage.budgetLocation')}</h2>
          <RangeField id="p-budget" label={t('profilePage.budget')} {...BUDGET_RANGE} value={form.budget_max} onChange={set('budget_max')} display={formatPrice(form.budget_max)} />
          <div className="profile__fields">
            <PlaceField places={places} form={form} onChoose={(id) => id !== KEPT_PLACE && update(placeFields(places, id))} />
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-region">{t('profilePage.region')}</label>
              <select id="p-region" className="ui-input" {...field('region')}><SelectOptions options={SEARCH_REGIONS} /></select>
            </div>
          </div>
          <RangeField id="p-distance" label={t('profilePage.distance')} {...DISTANCE_RANGE} value={form.distance_max_km} onChange={set('distance_max_km')} display={formatDistance(form.distance_max_km)} />
        </section>

        <section className="ui-card">
          <h2 className="ui-card__title">{t('profilePage.ideal')}</h2>
          <div className="profile__fields">
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-surface">{t('profilePage.surface')}</label>
              <input id="p-surface" className="ui-input" type="number" min="0" {...field('surface_min')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-pieces">{t('profilePage.rooms')}</label>
              <select id="p-pieces" className="ui-input" {...field('rooms')}><SelectOptions options={PREFERRED_ROOMS} /></select>
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-meuble">{t('profilePage.furnished')}</label>
              <select id="p-meuble" className="ui-input" {...field('furnished')}><SelectOptions options={FURNISHED_PREFERENCES} /></select>
            </div>
          </div>
          <CheckboxPills
            legend={t('profilePage.equipment')}
            items={EQUIPMENTS.map((e) => ({ key: e.preference, label: e.label, checked: form[e.preference] }))}
            onToggle={(column) => set(column)(!form[column])}
          />
        </section>

        <section className="ui-card">
          <div>
            <h2 className="ui-card__title">{t('profilePage.priorities')}</h2>
            <p className="profile__hint">{t('profilePage.prioritiesHint')}</p>
          </div>
          <div className="profile__weights">
            {SCORE_WEIGHTS.map(({ column, label }) => (
              <RangeField key={column} id={`p-${column}`} label={label} min={0} max={10} value={form[column]} onChange={set(column)} display={t('profilePage.outOf10', { value: form[column] })} />
            ))}
          </div>
        </section>
      </div>

      <aside className="profile__aside">
        <div className="ui-card profile__summary">
          <h2>{t('profilePage.summary')}</h2>
          <div className="profile__summary-lines">
            {summarizeProfile(form).map(({ label, value }) => <span key={label}>{t('profilePage.summaryLine', { label })}<strong>{value}</strong></span>)}
          </div>
          {status.error && (
            <div role="alert" className="ui-alert ui-alert--error">
              {status.error}
              {status.details.map((line) => <div key={line}>{line}</div>)}
            </div>
          )}
          {status.saved && <p role="status" className="ui-alert ui-alert--success">{t('profilePage.saved')}</p>}
          <div className="profile__summary-actions">
            <button type="button" className="ui-btn ui-btn--primary" disabled={status.saving} onClick={() => save({ thenSearch: true })}>
              {status.saving ? t('profilePage.saving') : t('profilePage.saveAndSearch')}
            </button>
            <button type="submit" className="ui-btn ui-btn--secondary" disabled={status.saving}>{t('profilePage.save')}</button>
          </div>
          <span className="ui-note">{t('profilePage.note')}</span>
        </div>
        <AccountCard />
      </aside>
    </form>
  )
}

export default function Profil() {
  const { displayName } = useAuth()
  const state = useAsync(loadProfileScreen)

  return (
    <PageLayout active="profile" className="pg-profil" mainClassName="profile">
      <header className="profile__header">
        <span className="profile__avatar" aria-hidden="true">{initialsOf(displayName)}</span>
        <div>
          <h1 className="ui-title profile__title">{t('profilePage.title')}</h1>
          <p className="ui-text profile__subtitle">{t('profilePage.subtitle')}</p>
        </div>
      </header>
      <AsyncContent state={state}>
        {({ profile, places }) => <ProfileForm initial={profile} places={places} />}
      </AsyncContent>
    </PageLayout>
  )
}
