import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckboxPills, RangeField, SelectOptions } from '../components/form'
import PageLayout from '../components/PageLayout'
import { AsyncContent } from '../components/states'
import {
  BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES, PREFERRED_ROOMS,
  SCORE_WEIGHTS, SEARCH_REGIONS, USER_STATUSES,
} from '../constants/options'
import { useAsync } from '../hooks/useAsync'
import { formatDistance, formatPrice } from '../lib/format'
import { summarizeProfile } from '../lib/profile'
import { getProfile } from '../services/profile'
import './Profil.css'

// Le formulaire n'est pas encore enregistré (phase 4)
function ProfileForm({ initial }) {
  const [profile, setProfile] = useState(initial)
  const set = (column) => (value) => setProfile((current) => ({ ...current, [column]: value }))
  const field = (column) => ({ value: profile[column], onChange: (e) => set(column)(e.target.value) })

  return (
    <div className="profile__columns">
      <div className="profile__sections">
        <section className="ui-card">
          <h2 className="ui-card__title">Informations personnelles</h2>
          <div className="profile__fields">
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-nom">Nom complet</label>
              <input id="p-nom" className="ui-input" type="text" autoComplete="name" {...field('full_name')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-statut">Statut</label>
              <select id="p-statut" className="ui-input" {...field('status')}><SelectOptions options={USER_STATUSES} /></select>
            </div>
          </div>
        </section>

        <section className="ui-card">
          <h2 className="ui-card__title">Budget et localisation</h2>
          <RangeField id="p-budget" label="Budget mensuel maximum" {...BUDGET_RANGE} value={profile.budget_max} onChange={set('budget_max')} display={formatPrice(profile.budget_max)} />
          <div className="profile__fields">
            <div className="ui-field profile__field--wide">
              <label className="ui-label" htmlFor="p-lieu">Lieu d’étude ou de travail</label>
              <input id="p-lieu" className="ui-input" type="text" {...field('workplace_name')} />
            </div>
            <div className="ui-field">
              <label className="ui-label" htmlFor="p-region">Région souhaitée</label>
              <select id="p-region" className="ui-input" {...field('region')}><SelectOptions options={SEARCH_REGIONS} /></select>
            </div>
          </div>
          <RangeField id="p-distance" label="Distance maximale acceptable" {...DISTANCE_RANGE} value={profile.distance_max_km} onChange={set('distance_max_km')} display={formatDistance(profile.distance_max_km)} />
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
            items={EQUIPMENTS.map((e) => ({ key: e.preference, label: e.label, checked: profile[e.preference] }))}
            onToggle={(column) => set(column)(!profile[column])}
          />
        </section>

        <section className="ui-card">
          <div>
            <h2 className="ui-card__title">Ce qui compte le plus pour vous</h2>
            <p className="profile__hint">Ces priorités ajustent le poids de chaque critère dans le score de compatibilité.</p>
          </div>
          <div className="profile__weights">
            {SCORE_WEIGHTS.map(({ column, label }) => (
              <RangeField key={column} id={`p-${column}`} label={label} min={0} max={10} value={profile[column]} onChange={set(column)} display={`${profile[column]} / 10`} />
            ))}
          </div>
        </section>
      </div>

      <aside className="profile__aside">
        <div className="ui-card profile__summary">
          <h2>Résumé</h2>
          <div className="profile__summary-lines">
            {summarizeProfile(profile).map(({ label, value }) => <span key={label}>{label} : <strong>{value}</strong></span>)}
          </div>
          <Link to="/recherche" className="ui-btn ui-btn--primary">Enregistrer et voir mes logements</Link>
          <span className="ui-note">Vous pourrez modifier ce profil à tout moment.</span>
        </div>
      </aside>
    </div>
  )
}

export default function Profil() {
  const state = useAsync(getProfile)

  return (
    <PageLayout className="pg-profil" mainClassName="profile">
      <h1 className="ui-title profile__title">Mon profil de recherche</h1>
      <p className="ui-text profile__subtitle">Plus il est précis, plus vos recommandations sont pertinentes.</p>
      <AsyncContent state={state}>
        {(profile) => <ProfileForm initial={profile} />}
      </AsyncContent>
    </PageLayout>
  )
}
